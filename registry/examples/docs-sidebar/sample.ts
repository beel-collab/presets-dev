import type { DocsItem } from "@/components/presets/docs-sidebar-find";

export interface SamplePart {
  id: string;
  title: string;
  text: string;
  /** Steps with numbers. */
  steps?: string[];
  /** The first row has the names of the columns. */
  rows?: string[][];
  tip?: string;
  code?: { title: string; lang: "ts" | "bash"; text: string };
}
export interface SamplePage {
  intro: string;
  parts: SamplePart[];
}

// Sample content: the handbook of a kit for building agents.
const start: DocsItem = {
  title: "Start here",
  items: [
    { title: "Set up a project", href: "#set-up", note: "Install the kit and add your key.", words: ["install", "npm", "key"] },
    { title: "Your first run", href: "#first-run", note: "One agent, one question, one answer.", words: ["hello", "start"] },
  ],
};
const care: DocsItem = {
  title: "Before you go live",
  items: [
    { title: "Test an agent", href: "#test", note: "Real questions, and the answers you expect.", words: ["checks", "examples"] },
    { title: "Keep secrets safe", href: "#secrets", note: "What an agent must never see.", words: ["password", "env", "token"] },
  ],
};
const problems: DocsItem = {
  title: "When something goes wrong",
  items: [
    { title: "Error codes", href: "#errors", note: "What the code means, and what to do first.", words: ["E-01 key is missing", "E-04 tool too slow", "E-09 limit reached"] },
    { title: "A run that never ends", href: "#loops", note: "How to find the step that repeats.", words: ["loop", "stuck", "stop"] },
  ],
};
const tools: DocsItem = { title: "Give it tools", href: "#tools", note: "What your agent can read and do.", words: ["functions", "input"] };
const approvals: DocsItem = { title: "Approvals", href: "#approvals", note: "Let a person say yes before something happens.", words: ["ask", "permission", "human"] };
const limits: DocsItem = { title: "Spending limits", href: "#limits", note: "The most a run may cost.", words: ["money", "tokens", "budget"] };

export const sampleItems: Record<string, DocsItem[]> = {
  "4": [
    start,
    {
      title: "Agents",
      items: [
        tools,
        { title: "Rules", items: [approvals, limits, { title: "Schedules", href: "#schedules", note: "Runs that start on their own.", words: ["cron", "every day", "night"] }] },
        { title: "Follow a run live", href: "#live", note: "Show every step while it happens.", words: ["stream", "events"] },
      ],
    },
    care,
    problems,
  ],
  "3": [start, { title: "Agents", items: [tools, approvals, limits] }, care, problems],
};

export const samplePages: Record<string, SamplePage> = {
  "#approvals": {
    intro: "Some steps are hard to take back: a payment, an email to a customer, a change to live data. With an approval, the agent stops in front of such a step and waits until a person says yes.",
    parts: [
      {
        id: "ask-first",
        title: "Ask before one tool",
        text: "Add approval to the tool, not to the agent. All other tools go on without a question.",
        code: {
          title: "agents/refunds.ts",
          lang: "ts",
          text: `import { agent, tool } from "@presets/agents";

const refund = tool({
  name: "refund",
  about: "Send money back for one order",
  approval: ({ amount }) => amount > 50,
  run: ({ order, amount }) => payments.refund(order, amount),
});

export const refunds = agent({ tools: [refund] });`,
        },
        tip: "Start with a question before every change. Take questions away once you have read a week of answers.",
      },
      {
        id: "who-decides",
        title: "Choose who decides",
        text: "The question goes to everyone in the group you name. The first answer counts, and the others see who gave it.",
        rows: [["Group", "Good for", "Waits for"], ["The person who started it", "Drafts and emails", "1 hour"], ["On call", "Changes to live data", "15 minutes"], ["Finance", "Payments over $500", "1 day"]],
      },
      {
        id: "answer",
        title: "Give an answer",
        text: "People see the step, the exact input and the reason of the agent. They can change the input before they say yes.",
        steps: ["Open the run from the message, or from the list of waiting runs.", "Read what will happen, and to whom.", "Press Allow once, or Refuse and write why. The agent reads your reason."],
      },
      {
        id: "no-answer",
        title: "When nobody answers",
        text: "The run stops after the waiting time, and nothing happens. It keeps its place, so you can go on from the same step the next morning.",
        code: { title: "Terminal", lang: "bash", text: "npx presets runs resume run_8f2k" },
      },
    ],
  },
  "#set-up": {
    intro: "You need Node.js 22 or newer and a key. Both take about five minutes.",
    parts: [
      { id: "install", title: "Install the kit", text: "Run this in the folder of your project.", code: { title: "Terminal", lang: "bash", text: "npm install @presets/agents" } },
      { id: "key", title: "Add your key", text: "Make a key in the settings of your workspace, and put it in the file .env.local as PRESETS_KEY. Never put it in the code." },
      { id: "folder", title: "Make a folder for agents", text: "Every file in the folder agents is one agent. The name of the file is the name you see in the dashboard." },
    ],
  },
  "#first-run": {
    intro: "An agent is a goal, some tools and a model. The smallest one has no tools at all.",
    parts: [
      {
        id: "write",
        title: "Write the agent",
        text: "Say what it should do as you would say it to a new colleague.",
        code: { title: "agents/notes.ts", lang: "ts", text: `import { agent } from "@presets/agents";\n\nexport const notes = agent({\n  goal: "Turn a list of changes into release notes for customers.",\n});` },
      },
      { id: "start-run", title: "Start it", text: "The answer comes back in your terminal. The dashboard shows every step.", code: { title: "Terminal", lang: "bash", text: 'npx presets run notes "Read CHANGELOG.md"' } },
    ],
  },
  "#tools": {
    intro: "A tool is a function that the agent may call. It reads the name and the description, and decides when to use it.",
    parts: [
      { id: "describe", title: "Describe it well", text: "Write what the tool does and when not to use it. Most wrong calls come from a short description." },
      { id: "small", title: "Keep it small", text: "One tool, one job. An agent chooses better between five small tools than between two big ones." },
      { id: "fail", title: "Say what went wrong", text: "Return a sentence such as “No order with this number”. The agent reads it and tries something else." },
    ],
  },
  "#limits": {
    intro: "A limit stops a run before it gets expensive. Every agent has one, even when you do not set it.",
    parts: [
      { id: "set-limit", title: "Set the limit", text: "Without a limit of your own, a run stops at $2.00.", rows: [["Limit", "Counts", "Usual"], ["cost", "Models and tools", "$2.00"], ["steps", "Every call of a tool", "50"], ["time", "From start to end", "30 minutes"]] },
      { id: "reached", title: "When it is reached", text: "The agent gets one more step to write down what it has so far. Then the run ends with E-09." },
    ],
  },
  "#schedules": {
    intro: "A schedule starts an agent at a set time. It is new in version 4.",
    parts: [
      { id: "add-schedule", title: "Add a schedule", text: "Write the time in plain words. We show the next three runs, so you see at once if it is right.", code: { title: "agents/report.ts", lang: "ts", text: `export const report = agent({\n  goal: "Write the weekly report.",\n  schedule: "every Monday at 8:00",\n});` } },
      { id: "missed", title: "Missed runs", text: "When we could not start a run, it starts as soon as possible, and only once." },
    ],
  },
  "#live": {
    intro: "People wait longer when they see what happens. Send them the steps while the agent works.",
    parts: [
      { id: "listen", title: "Listen to the steps", text: "Every step arrives twice: when it starts, and when it is done.", code: { title: "app/api/run/route.ts", lang: "ts", text: `for await (const step of notes.stream(question)) {\n  send({ name: step.name, done: step.done });\n}` } },
      { id: "show", title: "Show them", text: "Three lines are enough: the last step, this step, and what it costs so far." },
    ],
  },
  "#test": {
    intro: "An agent does not answer the same way twice. So test what has to be true, not the exact words.",
    parts: [
      { id: "collect", title: "Collect real questions", text: "Twenty questions from real people find more than two hundred that you made up." },
      { id: "run-tests", title: "Run them on every change", text: "Run them before each release, and stop the release when fewer pass than last time.", code: { title: "Terminal", lang: "bash", text: "npx presets test refunds" } },
    ],
  },
  "#secrets": {
    intro: "What an agent can read, it can also repeat. Give it only what it needs.",
    parts: [
      { id: "tools-only", title: "Keep them in the tools", text: "A tool may use a password. The agent never sees it, because it only gets what the tool returns." },
      { id: "cover", title: "Cover private details", text: "Turn on cover, and we replace card numbers, emails and phone numbers before the model reads them." },
    ],
  },
  "#errors": {
    intro: "A run that stops with a code has already saved its work. There is time to read this.",
    parts: [
      { id: "e01", title: "E-01: the key is missing", text: "PRESETS_KEY is empty, or the program did not read .env.local. Restart it after you change the file." },
      { id: "e04", title: "E-04: a tool was too slow", text: "A tool has 30 seconds. Give it more with timeout, or let it return a number to ask again later." },
      { id: "e09", title: "E-09: the limit is reached", text: "Look at the last ten steps first. Raise the limit only when each of them was useful." },
    ],
  },
  "#loops": {
    intro: "An agent that repeats a step is usually missing an answer, not a better model.",
    parts: [
      { id: "find-step", title: "Find the step", text: "Open the run and choose Repeated steps. You see which tool was called with the same input." },
      { id: "help", title: "Help it out", text: "Let the tool say why it found nothing. When that is not enough, set steps to a lower number." },
    ],
  },
};
