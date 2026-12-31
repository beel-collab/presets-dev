import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import type { FileInfo } from "@/components/presets/file-chip";

/** The same shape as in the help center screen, so both can use one list. */
export interface SupportArticle {
  id: string;
  /** The question, as people ask it. */
  title: string;
  /** The whole answer in one to three sentences. The search shows it. */
  answer: string;
  /** Other words people use for this. They are only for the search. */
  keywords?: string;
  sections: { title: string; /** Markdown. */ text: string }[];
}

/** What people did before they wrote. They see it above the text box and can take it away. */
export interface SupportAbout {
  search?: string;
  article?: { id: string; title: string };
}

export interface SupportMessage {
  id: string;
  from: "person" | "team";
  /** Who answered. */
  name?: string;
  /** The picture of who answered. */
  src?: string;
  /** Plain text from people, markdown from the team. */
  text: string;
  at: string | number;
  files?: FileInfo[];
  about?: SupportAbout;
}

export interface SupportTalk {
  id: string;
  /** Oldest first. */
  messages: SupportMessage[];
  /** How many answers people have not seen. */
  unread?: number;
}

export interface NewSupportMessage {
  /** Save the message with this id. When people send it again, the id is the same. */
  id: string;
  /** The conversation. For the first message it is new, so start one with this id. */
  talk: string;
  text: string;
  files: File[];
  about: SupportAbout;
  email: string;
}

export interface ShownMessage extends SupportMessage {
  state?: "sending" | "sent" | "failed";
}

export interface ShownTalk extends SupportTalk {
  messages: ShownMessage[];
}

/** The first sentence people wrote. It fits where the whole message would be cut off. */
export const titleOf = ([first]: SupportMessage[]) => first.text.match(/^[^]*?[.?!](?=\s|$)/)?.[0] ?? first.text;

interface Waiting extends ShownMessage {
  original: NewSupportMessage;
}

interface Saved {
  /** The id of the conversation that people start next. */
  next: string;
  texts: Record<string, string>;
  about: SupportAbout;
  /** What people typed when you do not know their email. */
  email?: string;
  /** The last answer that was shown next to the closed button. It is shown once. */
  told?: string;
}

// The text people write outlives the widget, a link to another page and a reload. It is gone when the tab closes.
const place = "support-widget";
const nothing: Saved = { next: "new", texts: {}, about: {} };
const listeners = new Set<() => void>();
let saved: Saved | undefined;

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

function read() {
  if (saved) return saved;
  try {
    saved = { ...nothing, next: newId(), ...JSON.parse(sessionStorage.getItem(place) ?? "{}") };
  } catch {
    saved = { ...nothing, next: newId() };
  }
  return saved!;
}

function save(change: Partial<Saved>) {
  saved = { ...read(), ...change };
  try {
    sessionStorage.setItem(place, JSON.stringify(saved));
  } catch {
    // Some browsers block it. The text then lives as long as the page.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const lastAnswerId = (talk: SupportTalk) => talk.messages.findLast(({ from }) => from === "team")?.id ?? "none";
const time = (value: string | number) => new Date(value).getTime();

export interface SupportConnection {
  talks: SupportTalk[];
  onSend: (message: NewSupportMessage) => Promise<unknown>;
  onSeen?: (talk: string) => void;
  /** The conversation that is on the screen now. */
  reading?: string;
}

/** Puts the conversations from your server together with what people just sent, wrote and saw here. */
export function useSupport({ talks: given, onSend, onSeen, reading }: SupportConnection) {
  const own = useSyncExternalStore(subscribe, read, () => nothing);
  const [waiting, setWaiting] = useState<Waiting[]>([]);
  /** The last answer people saw, for each conversation. */
  const [seen, setSeen] = useState<Record<string, string>>({});
  const pictures = useRef<string[]>([]);
  useEffect(() => () => pictures.current.forEach((url) => URL.revokeObjectURL(url)), []);

  const known = new Set(given.flatMap(({ messages }) => messages.map(({ id }) => id)));
  const open = waiting.filter(({ id }) => !known.has(id));
  const ids = new Set([...given.map(({ id }) => id), ...open.map(({ original }) => original.talk)]);
  const talks: ShownTalk[] = [...ids]
    .map((id) => {
      const talk = given.find((one) => one.id === id);
      const messages = [
        // The server may not send the picture back, so the one from here stays.
        ...(talk?.messages ?? []).map((message) => ({ ...message, files: message.files ?? waiting.find((one) => one.id === message.id)?.files })),
        ...open.filter(({ original }) => original.talk === id),
      ].sort((a, b) => time(a.at) - time(b.at));
      const isSeen = talk && seen[id] === lastAnswerId(talk);
      return { id, messages, unread: isSeen ? 0 : (talk?.unread ?? 0) };
    })
    .filter(({ messages }) => messages.length > 0)
    .sort((a, b) => time(b.messages.at(-1)!.at) - time(a.messages.at(-1)!.at));

  const current = talks.find(({ id }) => id === reading);
  if (current?.unread) setSeen({ ...seen, [current.id]: lastAnswerId(current) });
  const readNow = reading && given.some(({ id, unread }) => id === reading && unread) ? `${reading} ${seen[reading] ?? ""}` : undefined;
  const tellSeen = useEffectEvent(() => reading && onSeen?.(reading));
  useEffect(() => {
    if (readNow) tellSeen();
  }, [readNow]);

  async function deliver(message: NewSupportMessage) {
    const mark = (state: Waiting["state"]) => setWaiting((old) => old.map((one) => (one.id === message.id ? { ...one, state } : one)));
    mark("sending");
    try {
      await onSend(message);
      mark("sent");
    } catch {
      mark("failed");
    }
  }

  return {
    /** False on the server and in the first paint, which do not know what people wrote before. */
    isReady: own !== nothing,
    talks,
    /** The id of the conversation that is not started yet. */
    next: own.next,
    about: own.about,
    told: own.told,
    email: own.email ?? "",
    setEmail: (email: string) => save({ email }),
    textOf: (talk: string) => own.texts[talk] ?? "",
    write: (talk: string, text: string) => save({ texts: { ...read().texts, [talk]: text } }),
    carry: (about: SupportAbout) => save({ about: { ...read().about, ...about } }),
    tell: (id: string) => save({ told: id }),
    send(talk: string, text: string, files: File[], email: string) {
      const isFirst = talk === read().next;
      const message: NewSupportMessage = { id: newId(), talk, text, files, email, about: isFirst ? read().about : {} };
      const shown = files.map((file) => {
        const preview = URL.createObjectURL(file);
        pictures.current.push(preview);
        return { name: file.name, size: file.size, preview };
      });
      setWaiting((old) => [...old, { id: message.id, from: "person", text, at: Date.now(), about: message.about, files: shown.length ? shown : undefined, state: "sending", original: message }]);
      const { [talk]: sent, ...texts } = read().texts;
      void sent;
      save(isFirst ? { next: newId(), about: {}, texts } : { texts });
      void deliver(message);
    },
    sendAgain(id: string) {
      const message = waiting.find((one) => one.id === id)?.original;
      if (message) void deliver(message);
    },
  };
}

export type Support = ReturnType<typeof useSupport>;
