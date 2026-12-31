"use client";

import { useEffect, useRef, useState } from "react";
import type { QueueEffect } from "@/components/presets/approval-queue-item";

export interface QueueDecision {
  id: string;
  answer: "approved" | "refused";
  /** The id of the rule people chose for the next time. Only when they approved. */
  rule?: string;
  /** What should happen, when people changed it before they approved. */
  effect?: QueueEffect;
  /** Why people refused, for the agent. */
  reason?: string;
}

/** An answer that can still be taken back. */
export interface WaitingDecision {
  decision: QueueDecision;
  title: string;
  /** When its time started. */
  at: number;
}

/** Keeps each answer for a while before it goes out, so people can take it back. */
export function useUndoTime(onDecide: (decision: QueueDecision) => Promise<unknown>, time: number) {
  const [waiting, setWaiting] = useState<WaitingDecision[]>([]);
  const [sent, setSent] = useState<QueueDecision[]>([]);
  const [failed, setFailed] = useState<QueueDecision[]>([]);
  const [held, setHeld] = useState(false);

  async function send(decision: QueueDecision) {
    const { id } = decision;
    setWaiting((all) => all.filter((one) => one.decision.id !== id));
    setSent((all) => [...all, decision]);
    try {
      await onDecide(decision);
    } catch {
      setSent((all) => all.filter((one) => one.id !== id));
      setFailed((all) => [...all, decision]);
    }
  }

  const latest = useRef({ send, waiting, onDecide });
  useEffect(() => {
    latest.current = { send, waiting, onDecide };
  });

  const next = waiting[0];
  useEffect(() => {
    if (!next || held) return;
    const timer = setTimeout(() => latest.current.send(next.decision), Math.max(0, next.at + time - Date.now()));
    return () => clearTimeout(timer);
  }, [next, held, time]);

  // When the queue leaves the page, the answers were still given. Nobody is there any more to read that one failed.
  useEffect(
    () => () => {
      const { waiting, onDecide } = latest.current;
      waiting.forEach(({ decision }) => void Promise.resolve(decision).then(onDecide).catch(console.error));
    },
    [],
  );

  return {
    /** Oldest first. */
    waiting,
    sent,
    failed,
    held,
    send,
    add(decision: QueueDecision, title: string) {
      setHeld(false);
      setFailed((all) => all.filter(({ id }) => id !== decision.id));
      setWaiting((all) => [...all, { decision, title, at: Date.now() }]);
    },
    /** Gives back the id of the item that is open again. */
    takeBack() {
      setHeld(false);
      setWaiting(waiting.slice(0, -1));
      return waiting.at(-1)?.decision.id;
    },
    hold(on: boolean) {
      setHeld(on);
      // After a pause everyone gets the whole time again.
      if (!on) setWaiting((all) => all.map((one) => ({ ...one, at: Date.now() })));
    },
  };
}
