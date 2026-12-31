import { useEffect, useRef, useState } from "react";
import type { ApprovalChange } from "@/components/presets/approval";
import type { Source } from "@/components/presets/sources";

/** Something the AI wants to do. It never happens before people confirm it. */
export interface AiCommandAction {
  id: string;
  /** What will happen, such as "Send a reminder to Owen Adams". */
  title: string;
  description?: string;
  /** Exactly what changes, or what is sent. */
  changes?: ApprovalChange[];
  /** The words on the button, such as "Send reminder". */
  confirmLabel: string;
  /** Said after it worked, such as "Reminder sent". */
  doneText: string;
  /** For things that cannot be undone. The button is red and has no keys. */
  destructive?: boolean;
}

export type AiCommandPart =
  /** What it does right now, such as "Reading 12 invoices". */
  | { type: "step"; text: string }
  /** The next few letters of the answer, as markdown with marks such as [1]. */
  | { type: "text"; text: string }
  /** The first source is [1] in the text. */
  | { type: "source"; source: Source }
  | { type: "action"; action: AiCommandAction };

export type AiCommandAsk = (request: {
  question: string;
  /** What was asked and answered before, oldest first. */
  history: { question: string; answer: string }[];
  signal: AbortSignal;
}) => AsyncIterable<AiCommandPart>;

export interface AiCommandTurn {
  question: string;
  answer?: string;
  sources?: Source[];
  action?: AiCommandAction;
}

export interface Turn extends AiCommandTurn {
  id: number;
  state: "working" | "done" | "stopped" | "failed";
  step?: string;
  answer: string;
  sources: Source[];
  outcome?: "running" | "done" | "cancelled" | "failed";
}

export type Confirm = (action: AiCommandAction) => void | Promise<void>;

/** The questions and answers. It lives outside the window, so closing that loses nothing. */
export function useTalk(ask: AiCommandAsk, onConfirm?: Confirm, defaultTurns: AiCommandTurn[] = []) {
  const [turns, setTurns] = useState<Turn[]>(() => defaultTurns.map((turn, id) => ({ answer: "", sources: [], ...turn, id, state: "done" })));
  const running = useRef<AbortController>(undefined);
  const confirming = useRef(false);
  const nextId = useRef(defaultTurns.length);

  useEffect(() => () => running.current?.abort(), []);

  const change = (id: number, to: (turn: Turn) => Partial<Turn>) => setTurns((now) => now.map((turn) => (turn.id === id ? { ...turn, ...to(turn) } : turn)));

  /** Older questions go along, so "and the one before?" works. `before` empty starts a new talk. */
  async function start(question: string, before: Turn[] = []) {
    running.current?.abort();
    const stopper = new AbortController();
    running.current = stopper;
    const id = nextId.current++;
    setTurns([...before.map((turn) => (turn.state === "working" ? { ...turn, state: "stopped" as const } : turn)), { id, question, state: "working", answer: "", sources: [] }]);
    try {
      const history = before.filter(({ answer }) => answer).map(({ question, answer }) => ({ question, answer }));
      for await (const part of ask({ question, history, signal: stopper.signal })) {
        if (stopper.signal.aborted) return;
        if (part.type === "step") change(id, () => ({ step: part.text }));
        else if (part.type === "text") change(id, ({ answer }) => ({ answer: answer + part.text }));
        else if (part.type === "source") change(id, ({ sources }) => ({ sources: [...sources, part.source] }));
        else change(id, () => ({ action: part.action }));
      }
      if (!stopper.signal.aborted) change(id, () => ({ state: "done" }));
    } catch {
      if (!stopper.signal.aborted) change(id, () => ({ state: "failed" }));
    }
  }

  function stop() {
    running.current?.abort();
    setTurns((now) => now.map((turn) => (turn.state === "working" ? { ...turn, state: "stopped" } : turn)));
  }

  async function confirm({ id, action }: Turn) {
    if (!action || !onConfirm || confirming.current) return;
    confirming.current = true;
    change(id, () => ({ outcome: "running" }));
    try {
      await onConfirm(action);
      change(id, () => ({ outcome: "done" }));
    } catch {
      change(id, () => ({ outcome: "failed" }));
    }
    confirming.current = false;
  }

  return {
    turns,
    canConfirm: onConfirm !== undefined,
    ask: start,
    again: (turn: Turn) => start(turn.question, turns.slice(0, turns.indexOf(turn))),
    stop,
    confirm,
    cancel: (turn: Turn) => change(turn.id, () => ({ outcome: "cancelled" })),
  };
}

export type Talk = ReturnType<typeof useTalk>;

/** Only the last action can wait for an answer. */
export function waitingAction({ turns, canConfirm }: Talk) {
  const last = turns.at(-1);
  return canConfirm && last?.action && last.state === "done" && (!last.outcome || last.outcome === "failed") ? last : undefined;
}
