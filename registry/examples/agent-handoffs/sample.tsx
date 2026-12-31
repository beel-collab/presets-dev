"use client";

import { useEffect, useState } from "react";
import type { HandoffStop } from "@/components/presets/agent-handoffs";
import { AppLogo } from "@/registry/examples/logos/app-logo";

/** The whole way of the work, as it is at the end. `takes` is how long each one needs in this example. */
const plan: (HandoffStop & { working: string; takes: number })[] = [
  {
    id: "triage",
    name: "Sentry",
    icon: <AppLogo app="sentry" />,
    role: "Finds the error",
    working: "Reading 38 reports",
    detail: "The same error in 38 reports",
    takes: 2400,
    handoff: { reason: "The error comes from our own code, so it needs a fix.", items: [{ label: "Error report" }, { label: "3 recordings" }] },
  },
  {
    id: "fix",
    name: "Claude Code",
    icon: <AppLogo app="claude-code" className="text-[#d97757]" />,
    role: "Writes the fix",
    working: "Editing src/checkout/session.ts",
    detail: "Changed 2 files and added a test",
    takes: 3400,
    handoff: { reason: "The fix touches payments. A second agent should read it.", items: [{ label: "fix/session-lost", icon: <AppLogo app="github" /> }, { label: "Test results" }] },
  },
  {
    id: "review",
    name: "Codex",
    icon: <AppLogo app="codex" />,
    role: "Reads the change",
    working: "Reading the change",
    detail: "No problems found",
    takes: 2800,
    handoff: { reason: "Only a person may ship changes to payments.", items: [{ label: "Pull request 1284", icon: <AppLogo app="github" /> }] },
  },
  { id: "person", name: "Lena Hoff", role: "Ships it", working: "Waiting for your OK", takes: 0 },
];

/** Plays the way from one agent to the next. Call replay to see it again. */
export function useSampleHandoffs() {
  const [run, setRun] = useState({ at: 0, times: [] as number[] });
  useEffect(() => {
    // The first time is set after the page has opened, because the server has another clock.
    const timer = setTimeout(
      () => setRun(({ at, times }) => (times.length === 0 ? { at, times: [Date.now()] } : { at: at + 1, times: [...times, Date.now()] })),
      run.times.length === 0 ? 0 : plan[run.at].takes,
    );
    if (run.at === plan.length - 1) clearTimeout(timer);
    return () => clearTimeout(timer);
  }, [run]);

  const stops = plan.map(({ working, takes: _, handoff, detail, ...stop }, index): HandoffStop => {
    if (index > run.at) return { ...stop, state: "waiting" };
    if (index < run.at) return { ...stop, state: "done", detail, handoff, startedAt: run.times[index], endedAt: run.times[index + 1] };
    return { ...stop, detail: working, state: index === plan.length - 1 ? "asking" : "running", startedAt: index === plan.length - 1 ? undefined : run.times[index] };
  });
  return { stops, isOver: run.at === plan.length - 1, replay: () => setRun({ at: 0, times: [] }) };
}
