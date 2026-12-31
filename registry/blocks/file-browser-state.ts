import { useEffect, useMemo, useRef, useState } from "react";

export type FileContent =
  | { type: "text"; title?: string; text: string[] }
  | { type: "table"; rows: string[][] };

export interface BrowserFile {
  id: string;
  name: string;
  isFolder?: boolean;
  /** The id of the folder it is in. Leave it out for the first level. */
  folder?: string;
  /** In bytes. Folders have none. */
  size?: number;
  /** A day or a time, such as "2026-03-14". */
  changed: string;
  /** The address of a picture, for the small one and the preview. */
  picture?: string;
  /** Where the whole file opens. */
  href?: string;
  /** Words or a table for the preview. */
  content?: FileContent;
}

/** One change to save. For "change", the files have their new name or folder. When a folder is deleted, all that is in it goes, too. */
export interface FileChange {
  type: "add" | "change" | "delete" | "restore";
  files: BrowserFile[];
}

/** Sends one file. `item` has the id, the name and the folder it has here. Answer with what your server knows better, such as its address. */
export type UploadFile = (file: File, item: BrowserFile, options: { signal: AbortSignal; onProgress: (part: number) => void }) => Promise<Partial<Omit<BrowserFile, "id">> | void>;

/** The last thing that happened, and how to take it back. */
export interface Note {
  text: string;
  isProblem?: boolean;
  /** The change that takes it back, and the items it is about. */
  undo?: { change: FileChange; ids: string[] };
}

/** A file that is on its way, or that did not arrive. */
export interface Sending {
  file: File;
  part: number;
  failed?: boolean;
}

export const count = (number: number, word: string) => `${number.toLocaleString("en-US")} ${word}${number === 1 ? "" : "s"}`;
const nameOf = (files: BrowserFile[]) => (files.length === 1 ? files[0].name : count(files.length, "item"));

export function splitName({ name, isFolder }: Pick<BrowserFile, "name" | "isFolder">) {
  const dot = isFolder ? 0 : name.lastIndexOf(".");
  return dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""];
}

const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => byte.toString(16).padStart(2, "0")).join("");
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** "Menu.pdf" becomes "Menu 2.pdf" when the folder already has one. */
function freeName(file: Pick<BrowserFile, "name" | "isFolder">, taken: string[]) {
  const [stem, ending] = splitName(file);
  let { name } = file;
  for (let number = 2; taken.some((one) => same(one, name)); number++) name = `${stem} ${number}${ending}`;
  return name;
}

/** The ids, and everything inside of them. */
export function withInside(files: BrowserFile[], ids: string[]) {
  const all = new Set(ids);
  // A folder can come after what is in it, so this goes on until nothing new turns up.
  for (let size = 0; size < all.size; ) {
    size = all.size;
    for (const { id, folder } of files) if (folder && all.has(folder)) all.add(id);
  }
  return files.filter(({ id }) => all.has(id));
}

/** The files after a change. */
function applyChange(old: BrowserFile[], { type, files: changed }: FileChange) {
  const ids = new Map(changed.map((file) => [file.id, file]));
  if (type === "change") return old.map((file) => (ids.has(file.id) ? { ...file, name: ids.get(file.id)!.name, folder: ids.get(file.id)!.folder } : file));
  const rest = old.filter(({ id }) => !ids.has(id));
  return type === "delete" ? rest : [...rest, ...changed];
}

export function useFiles(source: BrowserFile[], onSave: (change: FileChange) => Promise<unknown>, onUpload: UploadFile) {
  /** What the server has, and new files on their way there. */
  const [kept, setKept] = useState(source);
  /** Changes that show already, but are not saved yet. One that fails goes out of this list, and is gone from the page, too. */
  const [waiting, setWaiting] = useState<FileChange[]>([]);
  const files = useMemo(() => waiting.reduce(applyChange, kept), [waiting, kept]);
  const [note, setNote] = useState<Note>();
  const [sending, setSending] = useState<Record<string, Sending>>({});
  const saves = useRef<Promise<unknown>>(Promise.resolve());
  const [lastSource, setLastSource] = useState(source);
  // A new array with the same files in it is no news.
  if (lastSource !== source && JSON.stringify(lastSource) !== JSON.stringify(source)) {
    setLastSource(source);
    setKept([...source, ...kept.filter(({ id }) => sending[id] && !source.some((file) => file.id === id))]);
  }
  const stops = useRef(new Map<string, AbortController>());
  const pictures = useRef<string[]>([]);

  useEffect(() => {
    const running = stops.current;
    const addresses = pictures.current;
    return () => {
      running.forEach((stop) => stop.abort());
      addresses.forEach(URL.revokeObjectURL);
    };
  }, []);

  /** Shows a change at once and saves it. When that fails, it goes away again. `back` is for Undo. */
  function save(change: FileChange, text: string, back?: Note["undo"]) {
    setWaiting((old) => [...old, change]);
    setNote({ text, undo: back });
    // One after another, so an older change never arrives after a newer one.
    saves.current = saves.current.then(async () => {
      let isSaved = true;
      try {
        await onSave(change);
      } catch {
        isSaved = false;
      }
      setWaiting((old) => old.filter((one) => one !== change));
      if (isSaved) setKept((old) => applyChange(old, change));
      else setNote({ text: "That was not saved. Check your connection and try again.", isProblem: true });
    });
  }

  const find = (ids: string[]) => files.filter(({ id }) => ids.includes(id));
  const inside = (folder?: string) => files.filter((file) => file.folder === folder);

  /** A folder cannot go into itself, and nothing moves to where it is. */
  function canMove(ids: string[], folder?: string) {
    return !withInside(files, ids).some(({ id }) => id === folder) && find(ids).some((file) => file.folder !== folder) && !ids.some((id) => sending[id]);
  }

  function send(item: BrowserFile, file: File) {
    const { id } = item;
    const stop = new AbortController();
    stops.current.set(id, stop);
    setSending((old) => ({ ...old, [id]: { file, part: 0 } }));
    const onProgress = (part: number) => setSending((old) => (old[id] && !stop.signal.aborted ? { ...old, [id]: { file, part } } : old));
    Promise.resolve()
      .then(() => onUpload(file, item, { signal: stop.signal, onProgress }))
      .then((saved) => {
        if (stop.signal.aborted) return;
        if (saved) setKept((old) => old.map((one) => (one.id === id ? { ...one, ...saved } : one)));
        setSending((old) => Object.fromEntries(Object.entries(old).filter(([one]) => one !== id)));
        // Something people can take back is more important.
        setNote((old) => (old?.undo ? old : { text: `${item.name} added` }));
      })
      .catch(() => {
        if (stop.signal.aborted) return;
        setSending((old) => ({ ...old, [id]: { file, part: 0, failed: true } }));
      })
      .finally(() => {
        if (stops.current.get(id) === stop) stops.current.delete(id);
      });
  }

  return {
    files,
    note,
    setNote,
    sending,
    find,
    inside,
    canMove,
    pathTo(folder?: string) {
      const path: BrowserFile[] = [];
      for (let at = files.find(({ id }) => id === folder); at && !path.includes(at); at = files.find(({ id }) => id === path[0].folder)) path.unshift(at);
      return path;
    },
    sizeOf: (ids: string[]) => withInside(files, ids).reduce((sum, { size = 0 }) => sum + size, 0),
    move(ids: string[], folder: string | undefined, where: string) {
      const before = find(ids).filter((file) => file.folder !== folder);
      const taken = inside(folder).map(({ name }) => name);
      const after = before.map((file) => {
        const name = freeName(file, taken);
        taken.push(name);
        return { ...file, name, folder };
      });
      save({ type: "change", files: after }, `${nameOf(after)} moved to ${where}`, { change: { type: "change", files: before }, ids: before.map(({ id }) => id) });
    },
    /** Says what is wrong with a new name, or nothing. */
    wrongName(id: string, name: string) {
      const file = files.find((one) => one.id === id);
      if (!name.trim()) return "It needs a name.";
      if (/[/\\]/.test(name)) return "A name cannot have / or \\ in it.";
      if (inside(file?.folder).some((one) => one.id !== id && same(one.name, name))) return "This name is already taken here.";
    },
    rename(id: string, name: string) {
      const [file] = find([id]);
      if (file.name === name.trim()) return;
      save({ type: "change", files: [{ ...file, name: name.trim() }] }, `Now called ${name.trim()}`, { change: { type: "change", files: [file] }, ids: [id] });
    },
    remove(ids: string[]) {
      for (const id of ids) stops.current.get(id)?.abort();
      const gone = find(ids);
      const all = withInside(files, ids);
      // Files that never arrived are not on the server.
      const saved = all.filter(({ id }) => !sending[id]);
      setSending((old) => Object.fromEntries(Object.entries(old).filter(([id]) => !ids.includes(id))));
      setKept((old) => applyChange(old, { type: "delete", files: all.filter(({ id }) => sending[id]) }));
      if (!saved.length) return setNote({ text: `${nameOf(gone)} ${gone.length === 1 ? "was" : "were"} not added` });
      save({ type: "delete", files: saved }, `${nameOf(gone)} deleted`, { change: { type: "restore", files: saved }, ids });
    },
    undo() {
      if (!note?.undo) return;
      const { change, ids } = note.undo;
      save(change, change.type !== "restore" ? "Undone" : ids.length === 1 ? `${change.files.find(({ id }) => id === ids[0])?.name} is back` : `${count(ids.length, "item")} are back`);
      return ids;
    },
    addFolder(folder: string | undefined, changed: string) {
      const file = { id: newId(), name: freeName({ name: "New folder", isFolder: true }, inside(folder).map(({ name }) => name)), isFolder: true, folder, changed };
      save({ type: "add", files: [file] }, "Folder added", { change: { type: "delete", files: [file] }, ids: [file.id] });
      return file.id;
    },
    upload(list: File[], folder: string | undefined, changed: string) {
      const taken = inside(folder).map(({ name }) => name);
      const added = list.map((file) => {
        const name = freeName(file, taken);
        taken.push(name);
        const picture = /^image\/(png|jpeg|gif|webp|avif|svg)/.test(file.type) ? URL.createObjectURL(file) : undefined;
        if (picture) pictures.current.push(picture);
        return { id: newId(), name, folder, size: file.size, changed, picture };
      });
      setKept((old) => [...old, ...added]);
      setNote({ text: `Adding ${nameOf(added)}` });
      added.forEach((item, index) => send(item, list[index]));
      return added.map(({ id }) => id);
    },
    retry(ids: string[]) {
      for (const id of ids) {
        const file = files.find((one) => one.id === id);
        if (sending[id]?.failed && file) send(file, sending[id].file);
      }
    },
  };
}
