import { type DragEvent, useEffect, useRef, useState } from "react";

export interface FileRules {
  /** The kinds people can add, such as "image/*,.pdf". */
  accept?: string;
  /** How many at most. Starts at 10. */
  max?: number;
  /** The largest file, in bytes. Starts at 10 MB. */
  maxSize?: number;
}

export interface PromptFile {
  id: number;
  file: File;
  /** A picture of the file that only works on this page. */
  preview?: string;
}

/** Follows the rules of the accept attribute, which browsers do not check for dropped or pasted files. */
function isAccepted(file: File, accept?: string) {
  if (!accept) return true;
  return accept.split(",").some((rule) => {
    const wanted = rule.trim().toLowerCase();
    if (wanted.startsWith(".")) return file.name.toLowerCase().endsWith(wanted);
    if (wanted.endsWith("/*")) return file.type.startsWith(wanted.slice(0, -1));
    return file.type === wanted;
  });
}

const forget = (files: PromptFile[]) => files.forEach(({ preview }) => preview && URL.revokeObjectURL(preview));

const isPicture = (file: File) => file.type.startsWith("image/");

export function usePromptFiles(rules?: FileRules, defaultFiles: File[] = []) {
  const { accept, max = 10, maxSize = 10_000_000 } = rules ?? {};
  const [files, setFiles] = useState<PromptFile[]>(() => defaultFiles.map((file, index) => ({ id: index - defaultFiles.length, file })));
  const [problem, setProblem] = useState("");
  const [dragging, setDragging] = useState(false);
  const nextId = useRef(0);
  const latest = useRef(files);
  useEffect(() => {
    latest.current = files;
  }, [files]);
  useEffect(() => {
    // The server cannot make these addresses, so pictures that are there from the start get theirs here.
    if (latest.current.some(({ file }) => isPicture(file)))
      setFiles((now) => now.map((item) => (item.preview || !isPicture(item.file) ? item : { ...item, preview: URL.createObjectURL(item.file) })));
    return () => forget(latest.current);
  }, []);

  const isOn = rules !== undefined;
  useEffect(() => {
    if (!isOn) return;
    const hasFiles = (event: globalThis.DragEvent) => event.dataTransfer?.types.includes("Files");
    // The box shows where to drop as soon as a file is over the page.
    const enter = (event: globalThis.DragEvent) => hasFiles(event) && setDragging(true);
    const leave = (event: globalThis.DragEvent) => !event.relatedTarget && setDragging(false);
    // A file dropped next to the box would open in this tab, and the text people wrote would be gone.
    const hold = (event: globalThis.DragEvent) => hasFiles(event) && event.preventDefault();
    const drop = (event: globalThis.DragEvent) => {
      hold(event);
      setDragging(false);
    };
    window.addEventListener("dragenter", enter);
    window.addEventListener("dragleave", leave);
    window.addEventListener("dragover", hold);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("dragover", hold);
      window.removeEventListener("drop", drop);
    };
  }, [isOn]);

  function add(list: Iterable<File>) {
    const problems: string[] = [];
    const added: PromptFile[] = [];
    for (const file of list) {
      const isDouble = [...files, ...added].some(
        (other) => other.file.name === file.name && other.file.size === file.size && other.file.lastModified === file.lastModified,
      );
      if (isDouble) continue;
      if (!isAccepted(file, accept)) problems.push(`${file.name} is not a kind of file you can add here.`);
      else if (file.size > maxSize) problems.push(`${file.name} is larger than ${Math.round(maxSize / 1_000_000)} MB.`);
      else if (files.length + added.length >= max) {
        problems.push(`You can add ${max} files at most.`);
        break;
      } else {
        const preview = isPicture(file) ? URL.createObjectURL(file) : undefined;
        added.push({ id: nextId.current++, file, preview });
      }
    }
    setFiles([...files, ...added]);
    setProblem(problems.length > 1 ? `${problems[0]} ${problems.length - 1} more could not be added.` : (problems[0] ?? ""));
  }

  return {
    files,
    problem,
    dragging,
    add,
    remove(id: number) {
      forget(files.filter((item) => item.id === id));
      setFiles(files.filter((item) => item.id !== id));
      setProblem("");
    },
    /** Empties the list and returns what was in it. */
    take() {
      setFiles([]);
      setProblem("");
      return files;
    },
    putBack(sent: PromptFile[]) {
      setFiles((now) => [...sent, ...now]);
    },
    /** Call it when files are really gone, so their pictures leave the memory. */
    letGo: forget,
    dropProps: isOn
      ? {
          onDrop(event: DragEvent) {
            if (!event.dataTransfer.files.length) return;
            event.preventDefault();
            add(event.dataTransfer.files);
          },
        }
      : {},
  };
}
