"use client";

import { useEffect, useRef, useState } from "react";
import { type Desk, firstName, type TalkMessage } from "@/components/presets/support-talk";
import { toast } from "@/components/presets/toast";

export interface Entry extends TalkMessage {
  /** Customers never see a note. */
  kind: "message" | "call" | "note";
  /** How long a call was. */
  minutes?: number;
  /** What was said in a call. */
  lines?: { from: string; text: string }[];
  isSending?: boolean;
}

/** Something in the draft that can be wrong. */
export interface Fact {
  id: string;
  /** Exactly as it is in the draft. When people change these words, the fact is theirs and needs no check. */
  text: string;
  /** Where the assistant has it from. */
  source: string;
  /** The entry or the order it comes from, to point at it. */
  at?: string;
  /** The assistant could not find proof. */
  isUnsure?: boolean;
}
export interface Draft {
  text: string;
  facts: Fact[];
}

export type Mode = "email" | "chat" | "note";
export type ConversationEvent = { type: "writing"; isWriting: boolean } | { type: "entry"; entry: Entry };

export interface Customer {
  name: string;
  city: string;
  /** Such as "Customer since 2024". */
  since: string;
  email: string;
  phone: string;
}

export interface Order {
  id: string;
  date: string;
  /** Where it is now, in a few words. */
  state: string;
  isReturned?: boolean;
  items: { name: string; price: string }[];
  total: string;
}

export interface Talk {
  /** Who answers. Empty when nobody took it yet. */
  owner?: string;
  state: "open" | "answered" | "snoozed" | "closed";
  until?: string;
}

export interface ConversationServer {
  /** Sends an answer to the customer, or saves a note. Throw an error when it did not work. */
  onSend: (entry: Entry) => Promise<unknown>;
  /** Saves who has it and whether it is open, snoozed or closed. Throw an error when it did not work. */
  onSave: (talk: Talk) => Promise<unknown>;
  /** Asks your AI for a draft. Without it, there is no button for it. */
  onDraft?: (channel: "email" | "chat") => Promise<Draft>;
  /** Connects to your server for new messages. Returns a function that ends it. */
  onListen?: (tell: (event: ConversationEvent) => void) => () => void;
}

/** Since when the customer waits: their first message after the last answer. */
export function waitsSince(entries: Entry[]) {
  const answered = entries.findLastIndex(({ isTeam, kind }) => isTeam && kind !== "note");
  return entries.slice(answered + 1).find(({ isTeam }) => !isTeam)?.at;
}

interface Start {
  entries: Entry[];
  draft?: Draft | null;
  talk: Talk;
  /** The name of the customer. */
  customer: string;
}

export function useConversation({ entries: first, draft: firstDraft, talk: firstTalk, customer }: Start, server: ConversationServer, { me, now }: Pick<Desk, "me" | "now">) {
  const [entries, setEntries] = useState(first);
  const [talk, setTalk] = useState(firstTalk);
  const [isWriting, setIsWriting] = useState(false);
  const [mode, setMode] = useState<Mode>("email");
  // A note has its own text, so what is only for the team can never go to the customer by a wrong press.
  const [texts, setTexts] = useState({ answer: firstDraft?.text ?? "", note: "" });
  const [facts, setFacts] = useState(firstDraft?.facts ?? []);
  const [checked, setChecked] = useState<string[]>([]);
  const [drafting, setDrafting] = useState<"idle" | "busy" | "ready" | "failed">("idle");
  /** The customer wrote while there was text in the box. */
  const [news, setNews] = useState<string>();
  const ready = useRef<Draft>(undefined);
  const draftCall = useRef(0);
  const latest = useRef({ server, texts, talk });
  const receive = useRef<(event: ConversationEvent) => void>(undefined);
  const saves = useRef<Promise<unknown>>(Promise.resolve());

  const slot = mode === "note" ? "note" : "answer";
  const text = texts[slot];
  const write = (next: string) => setTexts((all) => ({ ...all, [slot]: next }));
  const openFacts = mode === "note" ? [] : facts.filter((fact) => fact.text && texts.answer.includes(fact.text) && !checked.includes(fact.id));

  useEffect(() => {
    latest.current = { server, texts, talk };
    receive.current = (event) => {
      if (event.type === "writing") return setIsWriting(event.isWriting);
      setIsWriting(false);
      setEntries((all) => (all.some(({ id }) => id === event.entry.id) ? all : [...all, event.entry]));
      if (latest.current.texts.answer.trim()) setNews(event.entry.id);
      // A closed talk opens again when the customer writes.
      setTalk((now) => ({ ...now, state: "open", until: undefined }));
    };
  });
  useEffect(() => latest.current.server.onListen?.((event) => receive.current?.(event)), []);

  function putIn(draft: Draft) {
    setTexts((all) => ({ ...all, answer: all.answer.trim() ? `${all.answer.trimEnd()}\n\n${draft.text}` : draft.text }));
    setFacts(draft.facts);
    setChecked([]);
    setDrafting("idle");
  }

  async function askForDraft() {
    const { onDraft } = latest.current.server;
    if (!onDraft) return;
    const call = ++draftCall.current;
    setDrafting("busy");
    try {
      const draft = await onDraft(mode === "chat" ? "chat" : "email");
      if (call !== draftCall.current) return;
      // People started to write themselves. Their text is never touched.
      if (latest.current.texts.answer.trim()) {
        ready.current = draft;
        setDrafting("ready");
      } else putIn(draft);
    } catch {
      if (call === draftCall.current) setDrafting("failed");
    }
  }

  async function send() {
    const entry: Entry = { id: `own-${Date.now()}`, kind: mode === "note" ? "note" : "message", from: me, isTeam: true, channel: mode === "chat" ? "chat" : "email", at: now, text: text.trim(), isSending: true };
    const before = { facts, checked, state: talk.state };
    setEntries((all) => [...all, entry]);
    write("");
    setNews(undefined);
    if (mode !== "note") {
      draftCall.current++;
      setDrafting("idle");
      setTalk((now) => ({ ...now, state: "answered", owner: now.owner ?? me, until: undefined }));
    }
    try {
      await latest.current.server.onSend(entry);
      setEntries((all) => all.map((one) => (one.id === entry.id ? { ...one, isSending: false } : one)));
    } catch {
      setEntries((all) => all.filter((one) => one.id !== entry.id));
      // In front of what people wrote meanwhile.
      setTexts((all) => ({ ...all, [slot]: all[slot] ? `${entry.text}\n\n${all[slot]}` : entry.text }));
      if (mode !== "note") {
        setFacts(before.facts);
        setChecked(before.checked);
        setTalk((now) => (now.state === "answered" ? { ...now, state: before.state } : now));
      }
      toast(mode === "note" ? "The note is not saved" : `Your answer to ${firstName(customer)} did not go out`, { type: "error", description: "The text is back in the box. Check your connection." });
    }
  }

  function changeTalk(part: Partial<Talk>, words: string) {
    const before = talk;
    const next = { ...talk, ...part };
    setTalk(next);
    /** One after the other, so the newest state is the last one to arrive. */
    const save = (state: Talk) => {
      saves.current = saves.current.then(() => latest.current.server.onSave(state)).catch(() => {
        toast("This change is not saved", { type: "error", description: "It stays on this page. Check your connection.", action: { label: "Try again", onClick: () => save(latest.current.talk) } });
      });
    };
    save(next);
    toast(words, {
      action: {
        label: "Undo",
        onClick: () => {
          setTalk(before);
          save(before);
        },
      },
    });
  }

  return {
    entries,
    talk,
    changeTalk,
    isWriting,
    mode,
    setMode,
    text,
    write,
    send,
    openFacts,
    check: (id: string) => setChecked((all) => [...all, id]),
    drafting,
    /** Only there when somebody can write one. */
    askForDraft: server.onDraft && askForDraft,
    stopDraft() {
      draftCall.current++;
      setDrafting("idle");
    },
    useReadyDraft() {
      if (ready.current) putIn(ready.current);
    },
    news,
    clearNews: () => setNews(undefined),
  };
}

export type ConversationState = ReturnType<typeof useConversation>;
