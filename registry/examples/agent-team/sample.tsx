"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { AgentAsk } from "@/components/presets/agent-run-question";
import type { AgentTeamData, AgentTeamHandlers, TeamHelper } from "@/components/presets/agent-team";
import { AppLogo } from "@/registry/examples/logos/app-logo";

/** Stands in for your server, and plays a made-up team. */
export function useSampleTeam(): { team: AgentTeamData } & AgentTeamHandlers {
  const [sample] = useState(createSample);
  const team = useSyncExternalStore(sample.subscribe, sample.read, sample.read);
  useEffect(() => sample.begin(), [sample]);
  return { team, ...sample.handlers };
}

function createSample() {
  let team = sampleTeam;
  let choice = "";
  const listeners = new Set<() => void>();
  const work = new Map<string, AbortController>();

  const find = (id: string) => team.helpers.find((helper) => helper.id === id)!;
  function save(next: Partial<AgentTeamData>) {
    team = { ...team, ...next };
    listeners.forEach((listener) => listener());
  }
  const change = (id: string, to: Partial<TeamHelper>) => save({ helpers: team.helpers.map((helper) => (helper.id === id ? { ...helper, ...to } : helper)) });
  const changeStep = (id: string, at: number, to: object) => change(id, { steps: find(id).steps?.map((step, index) => (index === at ? { ...step, ...to } : step)) });

  /** Works from one step to the end. Then the helpers that waited for it can start. */
  async function start(id: string, from = 0) {
    const stopper = new AbortController();
    work.get(id)?.abort();
    work.set(id, stopper);
    const wait = (time: number) =>
      new Promise<void>((resolve, reject) => {
        const timer = setTimeout(resolve, time);
        stopper.signal.addEventListener("abort", () => {
          clearTimeout(timer);
          reject(stopper.signal.reason);
        });
      });
    try {
      const { steps = [], startedAt = Date.now(), endedAt } = find(id);
      // The time it waited for a person or for a new try does not count.
      change(id, { state: "running", ask: undefined, startedAt: endedAt ? Date.now() - (endedAt - startedAt) : startedAt, endedAt: undefined });
      for (let at = from; at < steps.length; at++) {
        const { now, done } = script[id][at];
        change(id, { now });
        changeStep(id, at, { status: "running", startedAt: Date.now(), endedAt: undefined, detail: undefined });
        await wait(id === "test" && at === 1 && find(id).tries === undefined ? 4500 : 1700);
        if (id === "test" && at === 1 && find(id).tries === undefined) {
          changeStep(id, at, { status: "failed", endedAt: Date.now(), detail: "No answer for 30 seconds" });
          return change(id, { state: "failed", now: "The test server did not answer", endedAt: Date.now() });
        }
        changeStep(id, at, { status: "done", endedAt: Date.now(), detail: done(choice) });
      }
      change(id, { state: "done", endedAt: Date.now(), now: script[id].at(-1)!.done(choice), part: partOf(id, choice) });
      const isDone = (id: string) => find(id).state === "done";
      for (const helper of team.helpers) if (helper.state === "waiting" && helper.needs?.every(isDone)) start(helper.id);
      if (!team.helpers.every(({ id }) => isDone(id))) return;
      await wait(1800);
      save({ state: "done", endedAt: Date.now(), note: noteOf(choice) });
    } catch {
      // Stopped. What is done stays.
    }
  }

  const handlers: AgentTeamHandlers = {
    async onAnswer(id, answer) {
      await new Promise((resolve) => setTimeout(resolve, 350));
      choice = "text" in answer ? answer.text : "";
      const at = find(id).steps!.findIndex(({ status }) => status === "asking");
      changeStep(id, at, { status: "done", detail: `You said: ${choice}` });
      start(id, at + 1);
    },
    async onRestart(id) {
      change(id, { tries: (find(id).tries ?? 1) + 1 });
      start(id, find(id).steps!.findIndex(({ status }) => status === "failed"));
    },
    async onStop() {
      work.forEach((stopper) => stopper.abort());
      const now = Date.now();
      save({
        state: "stopped",
        endedAt: now,
        helpers: team.helpers.map((helper) => (helper.state === "running" ? { ...helper, state: "skipped", now: "Stopped", endedAt: now, steps: helper.steps?.map((step) => (step.status === "running" ? { id: step.id, title: step.title } : step)) } : helper)),
      });
    },
    async onContinue() {
      save({ state: "running", startedAt: Date.now() - (team.endedAt! - team.startedAt!), endedAt: undefined });
      const stopped = team.helpers.filter(({ state }) => state === "skipped");
      stopped.forEach(({ id, steps = [] }) => start(id, steps.findIndex(({ status }) => status !== "done")));
      // It was stopped while the lead put the parts together.
      if (team.helpers.every(({ state }) => state === "done")) start("review", script.review.length);
    },
  };

  return {
    handlers,
    read: () => team,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    begin() {
      save({ startedAt: Date.now() - 32_000 });
      change("test", { startedAt: Date.now() - 8000 });
      start("test", 1);
      return () => work.forEach((stopper) => stopper.abort());
    },
  };
}

// Sample content from here on. The numbers are made up.
const ways = [
  { label: "Keep it for one hour", detail: "Fast for everybody. A new rate can be an hour late" },
  { label: "Keep it for each cart", detail: "Always right. The first page stays slow" },
  { label: "Look it up at payment only", detail: "Fast cart. The total comes late" },
];
const isKnown = (choice: string) => ways.some(({ label }) => label === choice);

function partOf(id: string, choice: string) {
  if (id === "cause") return "Since version 4.12 the checkout asks for the tax rate on every page. That takes **2.1 of the 2.6 seconds**.";
  if (id === "fix") return `Two files changed. ${isKnown(choice) ? `The tax rate is now looked up once. You chose: ${choice.toLowerCase()}.` : `As you asked: ${choice}`}\n\n- \`lib/tax/rate.ts\`\n- \`app/checkout/page.tsx\``;
  if (id === "test") return "| 200 carts at once | Now |\n|---|--:|\n| Typical | 2.6 s |\n| Slowest 5% | 4.1 s |";
  return "With the fix, a typical checkout takes **0.5 seconds** and not 2.6. The change is small, and I have no open remarks.";
}

const noteOf = (choice: string) => `Pull request #482 is ready for a person to read. I did not merge it.${isKnown(choice) ? "" : " You gave your own answer, so please check how the tax rate is kept."}`;

const script: Record<string, { title: string; now: string; done: (choice: string) => string }[]> = {
  cause: [
    { title: "Compare traces from before and after the release", now: "Reading 400 traces", done: () => "The tax rate is slow" },
    { title: "Find the change behind it", now: "Reading 31 commits", done: () => "The tax rate is looked up on every page" },
  ],
  fix: [
    { title: "Read how the tax rate is used", now: "Reading lib/tax/rate.ts", done: () => "4 places" },
    { title: "Choose how long to keep the rate", now: "", done: () => "" },
    { title: "Change the code", now: "Editing 2 files", done: () => "2 files changed" },
    { title: "Run the tests", now: "Running 148 tests", done: () => "All 148 tests pass" },
  ],
  test: [
    { title: "Write a test with 200 carts", now: "Writing checkout.load.ts", done: () => "200 carts at once" },
    { title: "Start the test server", now: "Starting the test server", done: () => "Ready" },
    { title: "Measure the checkout", now: "Sending 200 carts", done: () => "2.6 seconds with 200 carts" },
  ],
  review: [
    { title: "Read the change", now: "Reading 2 files", done: () => "No open remarks" },
    { title: "Run the load test with the fix", now: "Sending 200 carts", done: () => "0.5 seconds with 200 carts" },
    { title: "Open the pull request", now: "Opening the pull request", done: () => "Opened #482" },
  ],
};
const stepsOf = (id: string, done = 0) => script[id].map(({ title, done: detail }, index) => ({ id: `${index}`, title, ...(index < done && { status: "done" as const, detail: detail("") }) }));

const askForWay: AgentAsk = { id: "tax-rate", kind: "question", question: "How long should we keep the tax rate?", options: ways, placeholder: "Something else" };

const sampleTeam: AgentTeamData = {
  id: "slow-checkout",
  job: "Find out why the checkout got slower on Thursday, and open a pull request that fixes it",
  lead: { name: "Claude", icon: <AppLogo app="claude" /> },
  title: "Pull request: Look up the tax rate once",
  state: "running",
  helpers: [
    { id: "cause", name: "Cause", agent: "Codex", icon: <AppLogo app="codex" />, brief: "What changed on Thursday", state: "done", startedAt: 0, endedAt: 21_000, now: script.cause[1].done(""), usage: "11.2K tokens", steps: stepsOf("cause", 2), part: partOf("cause", "") },
    {
      id: "fix",
      name: "Fix",
      agent: "Claude Code",
      icon: <AppLogo app="claude-code" />,
      brief: "Make the checkout fast again",
      state: "asking",
      startedAt: 0,
      endedAt: 17_000,
      now: askForWay.kind === "question" ? askForWay.question : "",
      usage: "8.4K tokens",
      steps: stepsOf("fix", 1).map((step, index) => (index === 1 ? { ...step, status: "asking" as const } : step)),
      ask: askForWay,
    },
    { id: "test", name: "Load test", agent: "Cursor", icon: <AppLogo app="cursor" />, brief: "Measure the checkout as it is now", state: "running", now: script.test[1].now, usage: "6.9K tokens", steps: stepsOf("test", 1).map((step, index) => (index === 1 ? { ...step, status: "running" as const } : step)) },
    { id: "review", name: "Review", agent: "GitHub Copilot", icon: <AppLogo app="github-copilot" />, brief: "Check the fix and open the pull request", needs: ["fix", "test"], state: "waiting", steps: stepsOf("review") },
  ],
};
