"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { AgentRunData } from "@/components/presets/agent-run";
import type { AgentAnswer, AgentAsk } from "@/components/presets/agent-run-question";
import type { AgentStep } from "@/components/presets/agent-steps";
import type { AgentTask, AgentTasksHandlers } from "@/components/presets/agent-tasks";
import type { TaskChange } from "@/components/presets/agent-tasks-change";
import { AppLogo } from "@/registry/examples/logos/app-logo";

/** Stands in for your server, and plays made-up tasks. */
export function useSampleTasks(): { tasks: AgentTask[] } & AgentTasksHandlers {
  const [sample] = useState(createSample);
  const tasks = useSyncExternalStore(sample.subscribe, sample.read, sample.read);
  useEffect(() => sample.begin(), [sample]);
  return { tasks, ...sample.handlers };
}

const isOver = ({ status }: AgentStep) => status === "done" || status === "skipped";

function createSample() {
  let tasks = sampleTasks;
  let count = 0;
  const listeners = new Set<() => void>();
  const work = new Map<string, AbortController>();

  const find = (id: string) => tasks.find((task) => task.id === id)!;
  function save(next: AgentTask[]) {
    tasks = next;
    listeners.forEach((listener) => listener());
  }
  const change = (id: string, to: (task: AgentTask) => Partial<AgentTask>) => save(tasks.map((task) => (task.id === id ? { ...task, ...to(task) } : task)));

  function start(id: string, from: number) {
    const stopper = new AbortController();
    work.get(id)?.abort();
    work.set(id, stopper);
    play(scripts[id] ?? newTask, from, (to) => change(id, (task) => {
      const next = to(task);
      if (next.state === "done") return { ...next, unseen: true, change: changes[id] ?? task.change };
      return next.state === "asking" ? { ...next, unseen: true } : next;
    }), stopper.signal);
  }

  const handlers = {
    onSeen: (id: string) => change(id, () => ({ unseen: false })),
    async onNew(text: string) {
      const id = `new-${count++}`;
      save([{ id, title: text.split("\n", 1)[0].slice(0, 80), task: text, agent: { name: "Claude Code", icon: <AppLogo app="claude-code" />, place: "presets/web" }, state: "running", steps: [] }, ...tasks]);
      start(id, 0);
      return id;
    },
    async onAnswer(id: string, answer: AgentAnswer) {
      await new Promise((resolve) => setTimeout(resolve, 350));
      const at = find(id).steps.findIndex(({ status }) => status === "asking");
      const refused = "allowed" in answer && !answer.allowed;
      const detail = "text" in answer ? `You said: ${answer.text}` : `You said ${refused ? "no" : "yes"}${refused && answer.reason ? `: ${answer.reason}` : ""}`;
      change(id, ({ steps }) => ({ state: "running", ask: undefined, steps: steps.map((step, index) => (index === at ? { ...step, status: refused ? "skipped" : "done", detail } : step)) }));
      start(id, at + 1);
    },
    async onStop(id: string) {
      work.get(id)?.abort();
      change(id, ({ steps }) => ({ state: "stopped", ask: undefined, steps: steps.map((step) => (step.status === "running" || step.status === "asking" ? { id: step.id, title: step.title } : step)) }));
    },
    onContinue: async (id: string) => start(id, find(id).steps.findIndex((step) => !isOver(step))),
    async onRestart(id: string) {
      change(id, () => ({ state: "running", steps: [], ask: undefined, error: undefined, result: undefined, startedAt: undefined, endedAt: undefined }));
      start(id, 0);
    },
  };

  return {
    handlers,
    read: () => tasks,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    /** Goes on with the tasks that were on their way when the page opened. */
    begin() {
      for (const { id, state, steps } of tasks) if (state === "running") start(id, steps.findIndex((step) => !isOver(step)));
      return () => work.forEach((stopper) => stopper.abort());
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

// What the sample tasks have changed when they are done.
const changes: Record<string, TaskChange> = {
  session: {
    added: 84,
    removed: 17,
    files: 3,
    branch: "stay-signed-in",
    pull: { number: 479, href: "#pull-479", state: "open" },
    checks: [{ name: "Tests", state: "done", detail: "149 tests" }, { name: "Build", state: "done", detail: "39s" }],
  },
};

// Sample content from here on.
const newTask: ScriptStep[] = [
  { title: "Understand the task", doing: ["Reading what you wrote"] },
  { title: "Do the work", doing: ["Looking around", "Trying a few ways", "Checking the best one"] },
  { title: "Write it down", result: "This is a sample result, because this example has no agent.\n\nPass `tasks` and the functions with your server." },
];

const strings = (from: number) => Array.from({ length: 11 - from }, (_, index) => `${(from + index) * 40} of 400 texts`);

const scripts: Record<string, ScriptStep[]> = {
  session: [
    { title: "Read how people sign in", done: "lib/auth/session.ts" },
    {
      title: "Choose how long it lasts",
      ask: {
        id: "session",
        kind: "question",
        question: "How long should people stay signed in on their own computer?",
        options: [
          { label: "30 days", detail: "They sign in once a month" },
          { label: "7 days", detail: "As it is on the phone app" },
          { label: "Until they sign out", detail: "No limit" },
        ],
      },
    },
    { title: "Change the code", doing: ["Editing session.ts", "Editing middleware.ts"], done: "2 files" },
    { title: "Run the tests", doing: ["31 of 148 tests", "102 of 148 tests"], done: "All 148 pass", result: "**People now stay signed in.** Pull request #479 is ready for a person to read.\n\n- `lib/auth/session.ts` keeps the session\n- `middleware.ts` renews it with each visit\n- One new test covers a session that ran out" },
  ],
  migration: [
    { title: "Write the migration", done: "0042_last_seen.sql" },
    { title: "Run it on staging", ask: { id: "migration", kind: "approval", title: "Run a migration on the staging database", description: "It adds one empty column. No row changes.", allowLabel: "Run it", content: <code className="font-mono text-xs">alter table sessions add column last_seen timestamptz;</code> } },
    { title: "Check the result", doing: ["Reading the new table"], result: "The column `last_seen` is on staging, and the app still works. The pull request for production is #485." },
  ],
  vitest: [
    { title: "Read the changes between the versions", done: "3 matter here" },
    { title: "Fix the tests that break", doing: ["Starting the test database", "Test 2 of 2"], done: "2 tests" },
    { title: "Run all tests", doing: ["70 of 148 tests"], result: "**All 148 tests pass on the new version.** They now take 21 seconds, and took 34 before." },
  ],
  queries: [
    { title: "Read the slow queries", done: "40 queries" },
    { title: "Find out why they are slow", doing: ["The orders of a customer", "The number of open invoices", "The search for a product", "The list of sessions"], done: "2 have no index" },
    { title: "Write down what to do", result: "**Two indexes solve most of it.** The other 38 queries are fast enough.\n\n| Query | Now | With an index |\n|:---|---:|---:|\n| Orders of a customer | 840 ms | 12 ms |\n| Open invoices | 310 ms | 9 ms |" },
  ],
  french: [
    { title: "Collect the texts", done: "400 texts" },
    { title: "Translate them", doing: strings(3), done: "400 texts" },
    { title: "Check the length of buttons", doing: ["Sign-in", "Checkout", "Settings"], result: "The app is ready in French. Three buttons were too long, so I chose shorter words for them." },
  ],
};

/** The steps of a script, done up to one of them. */
function stepsOf(id: string, until: number, now?: Partial<AgentStep>): AgentStep[] {
  return scripts[id].map(({ title, done }, index) => ({
    id: `${index}`,
    title,
    ...(index < until && { status: "done", detail: done, startedAt: 0, endedAt: 9000 + index * 7000 }),
    ...(index === until && now),
  }));
}

const claude = <AppLogo app="claude-code" />;
const codex = <AppLogo app="codex" />;
const cursor = <AppLogo app="cursor" />;

const sampleTasks: AgentTask[] = [
  { id: "session", title: "Keep people signed in", task: "People have to sign in again every day. Keep them signed in on their own computer.", agent: { name: "Claude Code", icon: claude, place: "presets/web" }, state: "asking", ask: scripts.session[1].ask, steps: stepsOf("session", 1, { status: "asking" }) },
  { id: "migration", title: "Store when people were last here", task: "Store when each person was last here, so we can end old sessions.", agent: { name: "Cursor", icon: cursor, place: "presets/api" }, state: "asking", ask: scripts.migration[1].ask, steps: stepsOf("migration", 1, { status: "asking" }), change: { added: 18, removed: 2, files: 2, branch: "last-seen", pull: { number: 485, href: "#pull-485", state: "draft" }, checks: [{ name: "Tests", state: "done", detail: "148 tests" }, { name: "Build", state: "done", detail: "41s" }] } },
  { id: "vitest", title: "Move to the new Vitest", task: "Move our tests to the newest version of Vitest, and fix what breaks.", agent: { name: "GitHub Copilot", icon: <AppLogo app="github-copilot" />, place: "presets/web" }, state: "failed", error: "Two tests need the test database, and it is not running. Start it, then try again.", steps: stepsOf("vitest", 1, { status: "failed" }), change: { added: 96, removed: 71, files: 9, branch: "new-vitest", pull: { number: 482, href: "#pull-482", state: "draft" }, checks: [{ name: "Build", state: "done", detail: "38s" }, { name: "Types", state: "done" }, { name: "Tests", state: "failed", detail: "2 of 148 tests failed", href: "#log-482" }] } },
  { id: "queries", title: "Find the slow queries", task: "Which database queries are slow, and what can we do about them?", agent: { name: "Codex", icon: codex, place: "presets/api" }, state: "running", steps: stepsOf("queries", 1, { status: "running", detail: "The orders of a customer" }) },
  { id: "french", title: "Translate the app into French", task: "Translate all texts of the app into French. Keep the names of our products.", agent: { name: "Claude Code", icon: claude, place: "presets/web" }, state: "running", steps: stepsOf("french", 1, { status: "running", detail: "120 of 400 texts" }), change: { added: 124, removed: 4, files: 2, branch: "french" } },
  {
    id: "errors",
    title: "Sum up this week’s errors",
    task: "Read the errors of this week and tell me what to fix first.",
    agent: { name: "Claude", icon: <AppLogo app="claude" />, place: "Sentry" },
    state: "done",
    unseen: true,
    startedAt: 0,
    endedAt: 132_000,
    steps: [{ id: "0", title: "Read 320 errors", status: "done", startedAt: 0, endedAt: 96_000 }, { id: "1", title: "Sort them by cause", status: "done", detail: "7 causes", startedAt: 0, endedAt: 36_000 }],
    result: "Fix the upload of photos first. 141 of the 320 errors come from it.\n\nThe next two are far behind:\n\n1. A session that ran out during checkout, 48 errors\n2. A search with an empty text, 35 errors",
  },
  {
    id: "packages",
    title: "Remove unused packages",
    task: "Find the packages that nothing uses, and remove them.",
    agent: { name: "Cursor", icon: cursor, place: "presets/web" },
    state: "done",
    startedAt: 0,
    endedAt: 74_000,
    steps: [{ id: "0", title: "Look for packages without a use", status: "done", startedAt: 0, endedAt: 74_000 }],
    result: "Removed 14 packages in pull request #471.\n\nThe app is 210 KB smaller, and all 148 tests pass.",
    change: { added: 6, removed: 1204, files: 3, branch: "fewer-packages", pull: { number: 471, href: "#pull-471", state: "open" }, checks: [{ name: "Tests", state: "done", detail: "148 tests" }, { name: "Build", state: "done", detail: "36s" }, { name: "Types", state: "done" }] },
  },
];
