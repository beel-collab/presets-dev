"use client";

import { useEffect, useRef, useState } from "react";
import { type Channel, type Desk, minutesSince, type TalkMessage } from "@/components/presets/support-talk";
import { toast } from "@/components/presets/toast";

export interface Question {
  id: string;
  customer: string;
  subject: string;
  channel: Channel;
  /** Oldest first. */
  messages: TalkMessage[];
  /** Who answers it. Empty when nobody took it yet. */
  owner?: string;
  state: "open" | "answered" | "snoozed" | "closed";
  /** Open: since when the customer waits. Otherwise: when it got this state. */
  since: string;
  /** When a snoozed question comes back. */
  until?: string;
  /** Another person who writes an answer right now. */
  writer?: string;
}

/** What other people do, sent by your server. */
export type InboxEvent =
  | { type: "writing"; id: string; person?: string }
  | { type: "answered"; id: string; message: TalkMessage }
  | { type: "new"; question: Question };

export type View = "open" | "mine" | "free" | "answered" | "snoozed" | "closed" | `person:${string}`;
export const views: { id: View; name: string }[] = [
  { id: "open", name: "Needs an answer" },
  { id: "mine", name: "Yours" },
  { id: "free", name: "Not taken" },
  { id: "answered", name: "Waiting for them" },
  { id: "snoozed", name: "Snoozed" },
  { id: "closed", name: "Closed" },
];

export const personOf = (view: View) => (view.startsWith("person:") ? view.slice(7) : undefined);
export const nameOf = (view: View) => personOf(view) ?? views.find(({ id }) => id === view)!.name;

export function belongs({ state, owner }: Question, view: View, me: string) {
  if (view === "answered" || view === "snoozed" || view === "closed") return state === view;
  const wanted = view === "mine" ? me : personOf(view);
  return state === "open" && (view === "open" || (view === "free" ? !owner : owner === wanted));
}

export const isLate = ({ state, since }: Question, now: string, hours: number) => state === "open" && minutesSince(since, now) >= hours * 60;

/** Who waits longest is first. Finished ones start with the newest. */
export function sortFor(view: View, questions: Question[]) {
  if (view === "snoozed") return [...questions].sort((a, b) => (a.until ?? "").localeCompare(b.until ?? ""));
  const direction = view === "answered" || view === "closed" ? -1 : 1;
  return [...questions].sort((a, b) => direction * a.since.localeCompare(b.since));
}

/** The rows of a view in two groups. What someone else just answered is in `held` and keeps its old place for a while. */
export function arrange(questions: Question[], view: View, search: string, held: Record<string, string>, { me, now }: Desk, hours: number) {
  const words = search.toLowerCase().split(/\s+/);
  const isFound = ({ customer, subject, messages }: Question) => {
    const text = [customer, subject, ...messages.map((one) => one.text)].join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  };
  const placed = questions.map((question): Question => (question.id in held ? { ...question, state: "open", since: held[question.id] } : question));
  const shown = sortFor(view, placed.filter((question) => belongs(question, view, me) && isFound(question)));
  const real = (rows: Question[]) => rows.map((row) => questions.find(({ id }) => id === row.id)!);
  return [
    { id: "late", name: `Over ${hours} hours`, rows: real(shown.filter((question) => isLate(question, now, hours))) },
    { id: "rest", name: `Under ${hours} hours`, rows: real(shown.filter((question) => !isLate(question, now, hours))) },
  ].filter(({ rows }) => rows.length > 0);
}

export interface InboxServer {
  /** Saves who has a question and its state. Gets the question as it is now. Throw an error when it did not work. */
  onSave: (question: Question) => Promise<unknown>;
  /** Sends the answer to the customer. Throw an error when it did not work. */
  onSend: (question: Question, text: string) => Promise<unknown>;
  /** Connects to your server for new questions and what the others do. Returns a function that ends it. */
  onListen?: (tell: (event: InboxEvent) => void) => () => void;
}

/** The questions. People never wait for the server, and a late answer never undoes what they did. */
export function useInbox(first: Question[], server: InboxServer, { me, now }: Desk) {
  const [questions, setQuestions] = useState(first);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [unsaved, setUnsaved] = useState<string[]>([]);
  /** Answered by someone else just now, and since when they waited. They keep their place until people do something, so nothing jumps away. */
  const [held, setHeld] = useState<Record<string, string>>({});
  const latest = useRef(first);
  const calls = useRef(server);
  const receive = useRef<(event: InboxEvent) => void>(undefined);
  const saving = useRef(new Map<string, boolean>());

  function update(change: (all: Question[]) => Question[]) {
    latest.current = change(latest.current);
    setQuestions(latest.current);
  }
  const edit = (id: string, part: Partial<Question>) => update((all) => all.map((one) => (one.id === id ? { ...one, ...part } : one)));
  const find = (id: string) => latest.current.find((one) => one.id === id);

  /** One call at a time for each question. What changed meanwhile goes out with the next one. */
  async function save(id: string) {
    if (saving.current.has(id)) {
      saving.current.set(id, true);
      return;
    }
    try {
      do {
        saving.current.set(id, false);
        await calls.current.onSave(find(id)!);
      } while (saving.current.get(id));
      setUnsaved((all) => all.filter((one) => one !== id));
    } catch {
      setUnsaved((all) => (all.includes(id) ? all : [...all, id]));
      toast(`“${find(id)?.subject}” is not saved`, {
        description: "Your change stays on this page. Check your connection.",
        type: "error",
        action: { label: "Try again", onClick: () => void save(id) },
      });
    } finally {
      saving.current.delete(id);
    }
  }

  useEffect(() => {
    calls.current = server;
    receive.current = (event) => {
      if (event.type === "new") return update((all) => (all.some(({ id }) => id === event.question.id) ? all : [...all, event.question]));
      const question = find(event.id);
      if (!question) return;
      // A connection that starts again can tell the same thing twice.
      if (event.type === "answered" && question.messages.some(({ id }) => id === event.message.id)) return;
      if (event.type === "writing") return edit(event.id, { writer: event.person });
      edit(event.id, {
        messages: [...question.messages, event.message],
        writer: undefined,
        // Someone closed or snoozed it meanwhile. That stays.
        ...(question.state === "open" && { state: "answered" as const, since: event.message.at }),
      });
      if (question.state === "open") setHeld((all) => ({ ...all, [event.id]: question.since }));
    };
  });
  // One connection for as long as the page is open.
  useEffect(() => calls.current.onListen?.((event) => receive.current?.(event)), []);

  return {
    questions,
    drafts,
    unsaved,
    held,
    letGo: () => setHeld({}),
    write: (id: string, text: string) => setDrafts((all) => ({ ...all, [id]: text })),
    /** Returns a function that takes the change back. */
    change(id: string, part: Partial<Question>) {
      const before = find(id)!;
      edit(id, part);
      void save(id);
      return () => {
        const { owner, state, since, until } = before;
        // Only what this change touched. Messages that came in meanwhile stay.
        edit(id, { owner, state, since, until });
        void save(id);
      };
    },
    async send(id: string, text: string, isLast: boolean, onOpen: () => void) {
      const { owner, state, since, until, channel, customer } = find(id)!;
      const message: TalkMessage = { id: `answer-${Date.now()}`, from: me, isTeam: true, channel, at: now, text };
      const next = { state: isLast ? "closed" : "answered", since: now, until: undefined, owner: owner ?? me } as const;
      edit(id, { ...next, messages: [...find(id)!.messages, message] });
      setDrafts((all) => ({ ...all, [id]: "" }));
      try {
        await calls.current.onSend(find(id)!, text);
        toast(isLast ? `Sent to ${customer}, and closed` : `Sent to ${customer}`);
        void save(id);
      } catch {
        const question = find(id)!;
        // It goes back to the list, but not when someone changed it meanwhile.
        const isSame = question.state === next.state && question.since === next.since;
        edit(id, { messages: question.messages.filter((one) => one.id !== message.id), ...(isSame && { owner, state, since, until }) });
        setDrafts((all) => ({ ...all, [id]: all[id] ? `${text}\n\n${all[id]}` : text }));
        toast(`Your answer to ${customer} did not go out`, {
          description: "The text is still there. Check your connection.",
          type: "error",
          action: { label: "Open it", onClick: onOpen },
        });
      }
    },
  };
}
