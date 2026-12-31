import { type ReactNode, useRef, useState } from "react";

export type LabelColor = "red" | "orange" | "green" | "teal" | "blue" | "purple" | "pink";

export interface MailAccount {
  id: string;
  /** Short, one word. */
  name: string;
  email: string;
  color: LabelColor;
}
export interface MailFolder {
  id: string;
  title: string;
  /** An SVG path on a 24 by 24 grid. Without it, there is a folder. */
  icon?: string;
  /** What the number says: messages nobody has read, or all of them. Without it, there is no number. */
  counts?: "unread" | "all";
  /** Nothing can be dropped here, such as in the drafts. */
  isFixed?: boolean;
  /** Folders inside of this one. */
  inside?: MailFolder[];
}
export interface MailLabel {
  id: string;
  title: string;
  color: LabelColor;
}
export interface MailMessage {
  id: string;
  account: string;
  folder: string;
  labels: string[];
  isRead: boolean;
  from: string;
  /** A logo, for mail from an app. Without it, there are the letters of the name. */
  logo?: ReactNode;
  subject: string;
  text: string;
  /** Already written for people, such as "10:42" or "Mar 2". */
  when: string;
}

/** Where a message can go: "folder:suppliers" moves it, "label:urgent" gives it one more label. */
export type MailPlace = `folder:${string}` | `label:${string}`;
/** Messages in the hand, and the place they are over. */
export interface HeldMail {
  ids: string[];
  over?: MailPlace;
}

const idOf = (place: MailPlace) => place.slice(place.indexOf(":") + 1);
export const allFolders = (folders: MailFolder[]): MailFolder[] => folders.flatMap((folder) => [folder, ...allFolders(folder.inside ?? [])]);

/** The messages after some of them went to a place. It also tells how the numbers will be, before people let go. */
export function placeMail(messages: MailMessage[], ids: string[], place?: MailPlace) {
  if (!place) return messages;
  const id = idOf(place);
  return messages.map((message) =>
    !ids.includes(message.id) ? message : place.startsWith("folder:") ? { ...message, folder: id } : message.labels.includes(id) ? message : { ...message, labels: [...message.labels, id] },
  );
}

/** The numbers of the sidebar, by place and by "account:ID". Folders and labels count only the chosen account. */
export function countMail(messages: MailMessage[], folders: MailFolder[], account: string) {
  const counts: Record<string, number> = {};
  const add = (key: string) => (counts[key] = (counts[key] ?? 0) + 1);
  const kinds = new Map(allFolders(folders).map(({ id, counts: kind }) => [id, kind]));
  for (const message of messages) {
    if (message.folder === "inbox" && !message.isRead) {
      add(`account:${message.account}`);
      add("account:all");
    }
    if (account !== "all" && message.account !== account) continue;
    const kind = kinds.get(message.folder);
    if (kind === "all" || (kind === "unread" && !message.isRead)) add(`folder:${message.folder}`);
    // What is in the bin does not count any more.
    if (!message.isRead && message.folder !== "bin") for (const label of message.labels) add(`label:${label}`);
  }
  return counts;
}

/**
 * Keeps the messages, changes them at once and saves each change. `source` is read once.
 * When saving did not work, the messages go back to what is saved, and onFail gets them.
 */
export function useMail(source: MailMessage[], onSave: (changed: MailMessage[]) => Promise<unknown>, onFail: (messages: MailMessage[]) => void) {
  const [messages, setMessages] = useState(source);
  const now = useRef(source);
  const saved = useRef(new Map(source.map((message) => [message.id, message])));
  /** The number of the last change of each message. */
  const last = useRef(new Map<string, number>());
  const count = useRef(0);
  const saves = useRef<Promise<unknown>>(Promise.resolve());

  function show(some: MailMessage[]) {
    const byId = new Map(some.map((message) => [message.id, message]));
    now.current = now.current.map((message) => byId.get(message.id) ?? message);
    setMessages(now.current);
  }

  function put(changed: MailMessage[]) {
    const number = ++count.current;
    for (const { id } of changed) last.current.set(id, number);
    show(changed);
    // One after another, so an older save can never win over a newer one.
    saves.current = saves.current.then(async () => {
      try {
        await onSave(changed);
        for (const message of changed) saved.current.set(message.id, message);
      } catch {
        // What people changed again since then has its own save.
        show(changed.flatMap(({ id }) => (last.current.get(id) === number ? (saved.current.get(id) ?? []) : [])));
        onFail(changed);
      }
    });
  }

  /** Changes some messages. Gives back a way to undo it. */
  function change(ids: string[], next: (message: MailMessage) => MailMessage) {
    const old = now.current.filter(({ id }) => ids.includes(id));
    const changed = old.map(next);
    put(changed);
    return () => {
      // Only what this change did goes back. A message that was read in the meantime stays read.
      const back = now.current.flatMap((message) => {
        const at = old.findIndex(({ id }) => id === message.id);
        if (at < 0) return [];
        const [before, after] = [old[at], changed[at]];
        return {
          ...message,
          folder: before.folder === after.folder ? message.folder : before.folder,
          labels: before.labels === after.labels ? message.labels : before.labels,
          isRead: before.isRead === after.isRead ? message.isRead : before.isRead,
        };
      });
      put(back);
    };
  }

  return {
    messages,
    place: (ids: string[], place: MailPlace) => change(ids, (message) => placeMail([message], ids, place)[0]),
    setRead: (ids: string[], isRead: boolean) => change(ids, (message) => ({ ...message, isRead })),
    dropLabel: (ids: string[], label: string) => change(ids, (message) => ({ ...message, labels: message.labels.filter((id) => id !== label) })),
  };
}
