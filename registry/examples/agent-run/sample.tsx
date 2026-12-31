"use client";

import { useEffect, useRef, useState } from "react";
import type { AgentRunData, AgentRunHandlers } from "@/components/presets/agent-run";
import type { AgentAsk } from "@/components/presets/agent-run-question";
import type { AgentStep } from "@/components/presets/agent-steps";
import { AppLogo } from "@/registry/examples/logos/app-logo";

/**
 * Stands in for your server, and plays a made-up run. A real run lives on the server, so it goes on
 * when people close the page. Read it from there, for example every second or over a stream.
 */
export function useSampleRun(): { run: AgentRunData } & AgentRunHandlers {
  const [run, setRun] = useState(waitingRun);
  const work = useRef<AbortController>(undefined);
  const answers = useRef<Answers>({});
  useEffect(() => () => work.current?.abort(), []);

  function start(from: number) {
    work.current?.abort();
    work.current = new AbortController();
    play(script(answers.current), from, (change) => setRun((now) => ({ ...now, ...change(now) })), work.current.signal);
  }

  return {
    run,
    onAnswer: async (answer) => {
      await new Promise((resolve) => setTimeout(resolve, 350));
      const at = run.steps.findIndex(({ status }) => status === "asking");
      const said = "text" in answer ? `You chose ${answer.text}` : answer.allowed ? "Opened" : `Not opened${answer.reason ? `: ${answer.reason}` : ""}`;
      if ("text" in answer) answers.current = { way: answer.text };
      else answers.current.opened = answer.allowed;
      setRun((now) => ({ ...now, state: "running", ask: undefined, steps: edit(now.steps, at, { status: "allowed" in answer && !answer.allowed ? "skipped" : "done", detail: said }) }));
      start(at + 1);
    },
    onStop: async () => {
      work.current?.abort();
      setRun((now) => ({ ...now, state: "stopped", ask: undefined, steps: now.steps.map((step) => (step.status === "running" || step.status === "asking" ? { id: step.id, title: step.title } : step)) }));
    },
    onContinue: async () => start(run.steps.findIndex(({ status }) => status !== "done" && status !== "skipped")),
    onRestart: async () => {
      answers.current = {};
      setRun((now) => ({ id: now.id, task: now.task, agent: now.agent, state: "running", startedAt: Date.now(), steps: [] }));
      start(0);
    },
  };
}

interface ScriptStep {
  title: string;
  /** What it says while it works, one after the other. */
  doing?: string[];
  done?: string;
  /** It waits for a person before it is done. */
  ask?: AgentAsk;
  /** What came out. */
  result?: string;
}

/** How long it worked, without the time it waited for a person. */
const worked = (steps: AgentStep[]) => steps.reduce((sum, { startedAt = 0, endedAt = startedAt }) => sum + endedAt - startedAt, 0);
const edit = (steps: AgentStep[], at: number, change: Partial<AgentStep>) => steps.map((step, index) => (index === at ? { ...step, ...change } : step));

/** Plays the steps of a script into a run until one of them needs a person. */
async function play(steps: ScriptStep[], from: number, change: (to: (run: AgentRunData) => Partial<AgentRunData>) => void, signal: AbortSignal) {
  const wait = (time: number) => new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, time);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
  try {
    change(({ steps }) => ({ state: "running", startedAt: Date.now() - worked(steps), endedAt: undefined }));
    if (from === 0) {
      await wait(1200);
      change(() => ({ steps: steps.map(({ title }, index) => ({ id: `${index}`, title })) }));
    }
    for (let at = from; at < steps.length; at++) {
      const { doing = [], done, ask, result } = steps[at];
      await wait(250);
      change((run) => ({ steps: edit(run.steps, at, { status: "running", startedAt: Date.now(), detail: doing[0] }) }));
      for (const detail of doing) {
        change((run) => ({ steps: edit(run.steps, at, { detail }) }));
        await wait(1100);
      }
      if (ask) return change((run) => ({ state: "asking", ask, steps: edit(run.steps, at, { status: "asking", endedAt: Date.now(), detail: undefined }) }));
      for (let end = 5; result && end < result.length + 5; end += 5) {
        change(() => ({ result: result.slice(0, end) }));
        await wait(16);
      }
      change((run) => ({ steps: edit(run.steps, at, { status: "done", endedAt: Date.now(), detail: done }) }));
    }
    change(() => ({ state: "done", endedAt: Date.now() }));
  } catch {
    // Stopped. The run keeps what is done.
  }
}

interface Answers {
  way?: string;
  opened?: boolean;
}

// Sample content from here on.
const others = 360;
const ways = [
  { label: "Add an index", detail: "400 ms, and one change to the database", cart: 40 },
  { label: "Keep carts in memory", detail: "370 ms, but a price can be a minute old", cart: 10 },
  { label: "Load the cart last", detail: "560 ms, and the total shows up later", cart: 200 },
];

function script({ way = "your way", opened }: Answers): ScriptStep[] {
  const known = ways.find(({ label }) => label === way);
  return [
    { title: "Find what got slower", doing: ["Reading 1,200 requests", "Comparing them with last week"], done: "Reading the cart takes 840 ms" },
    { title: "Try ways to fix it", doing: ["Testing an index", "Testing carts in memory"], done: "3 of them work" },
    { title: "Choose one", ask: { id: "way", kind: "question", question: "Three ways work. Which one should I build?", options: ways } },
    {
      title: "Open a pull request",
      doing: ["Changing the code", "Running all 148 tests"],
      ask: {
        id: "pull-request",
        kind: "approval",
        title: "Open a pull request in presets/web",
        description: "Everyone on the team gets a message about it.",
        allowLabel: "Open pull request",
        content: `Make the checkout fast again\n\nReading the cart took 840 ms since Monday.\n\nWhat changes: ${way}\n\nThe payment code is the same as before, and all 148 tests pass.`,
      },
    },
    {
      title: "Write it all down",
      result: [
        opened ? "**Pull request #486 is ready for you to read.** All 148 tests pass." : "**The change is ready, but it has no pull request yet.** It waits on the branch `fast-checkout`.",
        known
          ? `| | Before | After |\n|:---|---:|---:|\n| Read the cart | 840 ms | ${known.cart} ms |\n| Everything else | ${others} ms | ${others} ms |\n| **Together** | **1,200 ms** | **${known.cart + others} ms** |`
          : "I did not measure this way before, so measure it on staging first.",
        `Two things are left for you:\n\n1. ${opened ? "Read the pull request and merge it." : "Look at the branch and open the pull request."}\n2. Look at the times again a day after the release.`,
      ].join("\n\n"),
    },
  ];
}

/** The run waits for its first answer, and nothing moves before people press something. */
const waitingRun: AgentRunData = {
  id: "checkout",
  task: "The checkout is slow since Monday. Find out why, and bring it back under half a second. Do not change the payment code.",
  agent: { name: "Claude Code", icon: <AppLogo app="claude-code" />, place: "presets/web" },
  state: "asking",
  steps: script({}).map(({ title, done, ask }, index) => ({
    id: `${index}`,
    title,
    ...(done && { status: "done", detail: done, startedAt: 0, endedAt: [14_000, 21_000][index] }),
    ...(ask?.id === "way" && { status: "asking" }),
  })),
  ask: script({})[2].ask,
};
