import { useCallback, useEffect, useRef, useState } from "react";
import type { ChatThreadMessage } from "@/components/presets/chat-thread";
import type { FileInfo } from "@/components/presets/file-chip";
import type { Source } from "@/components/presets/sources";
import type { ToolCallData } from "@/components/presets/tool-call";

export interface ChatMessage extends ChatThreadMessage {
  /** The id of the message before it. Messages with the same parent are versions of each other. */
  parent?: string;
  files?: FileInfo[];
  /** The tools the AI used for this answer. */
  calls?: ToolCallData[];
  /** Where the answer comes from. The first belongs to [1] in the text. */
  sources?: Source[];
}

export interface Chat {
  id: string;
  title: string;
  /** When something was last said, in milliseconds. */
  date: number;
  messages: ChatMessage[];
  /** The version to show, for each parent that has several. Without it the newest shows. */
  shown?: Record<string, string>;
  /** An answer arrived while people looked at another chat. */
  unread?: boolean;
  /** Deleted, but undo is still possible. */
  removed?: boolean;
}

/** One piece of an answer, in the order your server sends them. */
export type AnswerPart =
  /** The next few letters. */
  | { type: "text"; text: string }
  /** A tool started, or changed. Send it again with the same id when it is done. */
  | { type: "call"; call: ToolCallData }
  | { type: "source"; source: Source }
  /** A better title for a new chat. */
  | { type: "title"; title: string };

export type StreamAnswer = (question: {
  /** The conversation up to the question. */
  messages: ChatMessage[];
  /** Tells you when people press stop. */
  signal: AbortSignal;
}) => AsyncIterable<AnswerPart>;

/** The messages people see: from the first one down, always the version they chose. */
export function threadOf({ messages, shown = {} }: Pick<Chat, "messages" | "shown">) {
  const thread: ChatMessage[] = [];
  for (let parent: string | undefined; ; parent = thread.at(-1)?.id) {
    const versions = messages.filter((message) => message.parent === parent);
    if (!versions.length) return thread;
    thread.push(versions.find(({ id }) => id === shown[parent ?? ""]) ?? versions[versions.length - 1]);
  }
}

export const isBusy = ({ status }: ChatMessage) => status === "thinking" || status === "streaming";

let count = 0;
export const newId = () => `${Date.now().toString(36)}-${count++}`;

interface Options {
  first: Chat[];
  stream: StreamAnswer;
  onSave: (chat: Chat) => Promise<unknown>;
  onDelete: (id: string) => Promise<unknown>;
}

/** An answer that was still arriving when the page was closed never goes on. */
const withoutBusy = (chat: Chat): Chat =>
  chat.messages.some(isBusy) ? { ...chat, messages: chat.messages.map((message) => (isBusy(message) ? { ...message, status: "stopped" } : message)) } : chat;

/** All chats, and the answers that are on their way. An answer goes on when people open another chat. */
export function useChats({ first, stream, onSave, onDelete }: Options) {
  const [chats, setChats] = useState(() => first.map(withoutBusy));
  const [openId, setOpenId] = useState(() => first[0]?.id ?? newId());
  /** What the server did not take, by chat. */
  const [failed, setFailed] = useState<Record<string, "save" | "delete">>({});
  /** The last call for each chat. The next one waits for it, so an older chat never arrives after a newer one. */
  const queue = useRef(new Map<string, Promise<void>>());
  const running = useRef(new Map<string, AbortController>());
  /** The open chat that was just deleted. Undo opens it again. */
  const leftBehind = useRef<string>(undefined);
  const latest = useRef({ chats, openId, onSave, onDelete });
  useEffect(() => {
    latest.current = { chats, openId, onSave, onDelete };
  });
  useEffect(() => {
    const answers = running.current;
    return () => answers.forEach((answer) => answer.abort());
  }, []);

  const change = useCallback((id: string, to: (chat: Chat) => Partial<Chat>) => {
    setChats((all) => all.map((chat) => (chat.id === id ? { ...chat, ...to(chat) } : chat)));
  }, []);

  function call(id: string, kind: "save" | "delete", run: () => Promise<unknown> | undefined, onFail?: () => void) {
    const next = (queue.current.get(id) ?? Promise.resolve()).then(async () => {
      try {
        await run();
        setFailed((all) => (all[id] ? Object.fromEntries(Object.entries(all).filter(([key]) => key !== id)) : all));
      } catch {
        setFailed((all) => ({ ...all, [id]: kind }));
        onFail?.();
      }
    });
    queue.current.set(id, next);
  }

  /** Saves once the screen has the new state. A deleted chat is only saved when undo brings it back. */
  function save(id: string) {
    setTimeout(() =>
      call(id, "save", () => {
        const chat = latest.current.chats.find((one) => one.id === id);
        return chat && !chat.removed ? latest.current.onSave(chat) : undefined;
      }),
    );
  }

  async function answer(chatId: string, history: ChatMessage[], id: string) {
    const stop = new AbortController();
    running.current.set(id, stop);
    const edit = (to: (message: ChatMessage) => Partial<ChatMessage>) =>
      change(chatId, ({ messages }) => ({ messages: messages.map((message) => (message.id === id ? { ...message, ...to(message) } : message)) }));

    let over = false;
    function finish(status: "done" | "stopped" | "failed") {
      if (over) return;
      over = true;
      running.current.delete(id);
      // A tool that was still running did not finish.
      const end = status === "failed" ? ("failed" as const) : ("skipped" as const);
      edit(({ calls }) => ({ status, calls: calls?.map((call) => (call.status === "running" ? { ...call, status: end } : call)) }));
      if (latest.current.openId !== chatId) change(chatId, () => ({ unread: true }));
      save(chatId);
    }
    stop.signal.addEventListener("abort", () => finish("stopped"));

    try {
      for await (const part of stream({ messages: history, signal: stop.signal })) {
        if (over) return;
        if (part.type === "text") edit(({ text }) => ({ text: text + part.text, status: "streaming" }));
        else if (part.type === "source") edit(({ sources = [] }) => ({ sources: [...sources, part.source] }));
        else if (part.type === "title") change(chatId, () => ({ title: part.title }));
        else
          edit(({ calls = [] }) => ({
            calls: calls.some((call) => call.id === part.call.id)
              ? calls.map((call) => (call.id === part.call.id ? { ...call, ...part.call } : call))
              : [...calls, part.call],
          }));
      }
      finish("done");
    } catch {
      finish("failed");
    }
  }

  /** Adds messages below a parent, shows them, and starts the answer. */
  function add(question: Omit<ChatMessage, "id" | "from"> | undefined, parent?: string, openId = latest.current.openId) {
    // Files may have been on their way in the meantime, so this reads the newest chats.
    const chat = latest.current.chats.find(({ id }) => id === openId);
    // An answer that failed is not worth keeping as a version.
    const messages = (chat?.messages ?? []).filter((message) => question || message.parent !== parent || message.status !== "failed");
    const date = Date.now();
    const asked: ChatMessage[] = question ? [{ ...question, id: newId(), from: "person", parent, date }] : [];
    const under = asked[0]?.id ?? parent;
    const reply: ChatMessage = { id: newId(), from: "ai", text: "", status: "thinking", parent: under };
    const next = [...messages, ...asked, reply];
    // A new message is always the newest version, so only an older choice has to go.
    const shown = { ...chat?.shown };
    delete shown[parent ?? ""];
    const title = chat?.title ?? titleFrom(question?.text || question?.files?.[0]?.name || "New chat");
    const changed: Chat = { ...chat, id: openId, title, date, messages: next, shown };
    setChats((all) => [changed, ...all.filter(({ id }) => id !== openId)]);
    save(openId);
    answer(openId, threadOf(changed).slice(0, -1), reply.id);
  }

  function forget(id: string) {
    const chat = latest.current.chats.find((one) => one.id === id);
    setChats((all) => all.filter((chat) => chat.id !== id));
    // It is still on the server, so it comes back.
    call(id, "delete", () => latest.current.onDelete(id), () => chat && setChats((all) => [...all, { ...chat, removed: false }]));
  }

  return {
    chats,
    openId,
    failed,
    tryAgain: () => Object.keys(failed).forEach((id) => (failed[id] === "delete" ? forget(id) : save(id))),
    open(id: string) {
      setOpenId(id);
      change(id, () => ({ unread: false }));
    },
    ask(text: string, files?: FileInfo[]) {
      const chat = latest.current.chats.find(({ id }) => id === openId);
      add({ text, files }, chat && threadOf(chat).at(-1)?.id, openId);
    },
    edit: (message: ChatMessage, text: string) => add({ text, files: message.files }, message.parent),
    retry: (message: ChatMessage) => add(undefined, message.parent),
    show(message: ChatMessage, id: string) {
      change(openId, ({ shown }) => ({ shown: { ...shown, [message.parent ?? ""]: id } }));
      save(openId);
    },
    stop: (message: ChatMessage) => running.current.get(message.id)?.abort(),
    rename(id: string, title: string) {
      change(id, () => ({ title }));
      save(id);
    },
    remove(id: string) {
      chats.find((chat) => chat.id === id)?.messages.forEach((message) => running.current.get(message.id)?.abort());
      change(id, () => ({ removed: true }));
      if (id !== openId) return;
      leftBehind.current = id;
      setOpenId(newId());
    },
    restore(id: string) {
      change(id, () => ({ removed: false, unread: false }));
      save(id);
      if (leftBehind.current === id && !chats.some((chat) => chat.id === openId)) setOpenId(id);
    },
    /** Undo is over. */
    forget,
  };
}

function titleFrom(text: string) {
  const line = text.trim().split("\n", 1)[0];
  return line.length > 60 ? `${line.slice(0, line.lastIndexOf(" ", 60) > 20 ? line.lastIndexOf(" ", 60) : 60)}…` : line;
}
