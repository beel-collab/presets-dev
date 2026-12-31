"use client";

import { useEffect, useRef, useState } from "react";
import type { AgentConsoleData, AgentConsoleProps, ConsoleEntry } from "@/components/presets/agent-console";
import { AppLogo } from "@/registry/examples/logos/app-logo";

const github = <AppLogo app="github" />;
const sentry = <AppLogo app="sentry" />;
const terminal = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m5 7 5 5-5 5M13 17h6" />
  </svg>
);

interface Step {
  entry: ConsoleEntry;
  /** How the line reads when the work is done, and how long it takes. */
  done?: { label: string; result?: string; status?: "done" | "failed" };
  takes: number;
}

const plan: Step[] = [
  { entry: { kind: "agent", id: "1", text: "I start with the report from Sentry, then I look for the code behind it." }, takes: 900 },
  { entry: { kind: "tool", id: "2", tool: "Sentry", icon: sentry, label: "Opening the report", detail: "PRESETS-4F2" }, done: { label: "Opened the report", result: "Happens when a session ends while people pay." }, takes: 1600 },
  { entry: { kind: "tool", id: "3", tool: "GitHub", icon: github, label: "Searching the code", detail: "refreshSession" }, done: { label: "Searched the code", result: "Used in 4 files." }, takes: 1500 },
  { entry: { kind: "agent", id: "4", text: "The cart is stored under the session id. A new session gets a new id, so the cart is lost. I will store it under the account." }, takes: 1400 },
  { entry: { kind: "tool", id: "5", tool: "GitHub", icon: github, label: "Changing the file", detail: "src/checkout/cart.ts" }, done: { label: "Changed the file", result: "18 lines added, 7 removed." }, takes: 2000 },
  {
    entry: { kind: "tool", id: "6", tool: "Terminal", icon: terminal, label: "Running the tests", detail: "npm test checkout", input: "npm test checkout" },
    done: { label: "Ran the tests", result: "1 of 42 failed: a guest has no account.", status: "failed" },
    takes: 2400,
  },
  { entry: { kind: "agent", id: "7", text: "Guests have no account. For them I keep the session id and move the cart when they sign in." }, takes: 1300 },
  { entry: { kind: "tool", id: "8", tool: "GitHub", icon: github, label: "Changing the file", detail: "src/checkout/guest.ts" }, done: { label: "Changed the file", result: "11 lines added." }, takes: 1700 },
  { entry: { kind: "tool", id: "9", tool: "Terminal", icon: terminal, label: "Running the tests", detail: "npm test checkout", input: "npm test checkout" }, done: { label: "Ran the tests", result: "All 42 pass." }, takes: 2200 },
  { entry: { kind: "tool", id: "10", tool: "GitHub", icon: github, label: "Opening a pull request" }, done: { label: "Opened a pull request", result: "Number 1284, ready for a person to read." }, takes: 1400 },
];

const empty = { at: 0, entries: [] as ConsoleEntry[], state: "running" as AgentConsoleData["state"], startedAt: undefined as number | undefined, endedAt: undefined as number | undefined };

/** Plays a whole session, and does what the buttons ask for. */
export function useSampleConsole(): AgentConsoleProps & { replay: () => void } {
  const [now, setNow] = useState(empty);
  const told = useRef(0);

  useEffect(() => {
    if (now.state !== "running") return;
    const step = plan[now.at];
    const last = now.entries.findLast(({ kind }) => kind !== "person");
    const isOpen = step && last?.id === step.entry.id;
    const timer = setTimeout(
      () =>
        setNow((before) => {
          const time = Date.now();
          const startedAt = before.startedAt ?? time;
          if (!step) return { ...before, state: "done", endedAt: time };
          // The agent reads new messages before its next step.
          const read = before.entries.map((entry) => (entry.kind === "person" ? { ...entry, isNew: false } : entry));
          if (!isOpen) return { ...before, startedAt, entries: [...read, step.entry.kind === "tool" ? { ...step.entry, status: "running", startedAt: time } : step.entry] };
          const entries = before.entries.map((entry) => (entry.id === step.entry.id && entry.kind === "tool" ? { ...entry, status: "done" as const, ...step.done, endedAt: time } : entry));
          return { ...before, at: before.at + 1, entries };
        }),
      isOpen ? step.takes : 350,
    );
    return () => clearTimeout(timer);
  }, [now]);

  const wait = () => new Promise((resolve) => setTimeout(resolve, 400));
  const done = now.at / plan.length;
  return {
    session: {
      id: "session",
      task: "Find out why carts get lost, and fix it",
      agent: { name: "Claude Code", icon: <AppLogo app="claude-code" className="text-[#d97757]" />, place: "presets/web" },
      state: now.state,
      startedAt: now.startedAt,
      endedAt: now.endedAt,
      entries: now.entries,
      cost: { spent: 0.04 + done * 1.31, limit: 2 },
      tokens: { read: 8200 + done * 201_000, written: 340 + done * 11_800 },
    },
    onPause: async () => {
      await wait();
      setNow((before) => ({ ...before, state: "paused" }));
    },
    onContinue: async () => {
      await wait();
      setNow((before) => ({ ...before, state: "running" }));
    },
    onStop: async () => {
      await wait();
      setNow((before) => ({
        ...before,
        state: "stopped",
        endedAt: Date.now(),
        entries: before.entries.map((entry) => (entry.kind === "tool" && entry.status === "running" ? { ...entry, status: "skipped", endedAt: Date.now() } : entry)),
      }));
    },
    onTell: async (text) => {
      await wait();
      setNow((before) => ({ ...before, entries: [...before.entries, { kind: "person", id: `person-${told.current++}`, name: "You", text, isNew: true }] }));
    },
    replay: () => setNow(empty),
  };
}
