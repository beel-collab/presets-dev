import type { WorkflowKind, WorkflowResult, WorkflowRun, WorkflowStep } from "@/components/presets/workflow-builder";
import { AppLogo } from "@/registry/examples/logos/app-logo";

const icon = (path: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d={path} />
  </svg>
);

export const kinds: WorkflowKind[] = [
  {
    id: "mail",
    name: "When an email arrives",
    about: "Starts with every new email to one address",
    icon: icon("M4 6h16v12H4zM4 7l8 6 8-6"),
    tint: "blue",
    starts: true,
    fields: [{ id: "address", label: "Sent to", placeholder: "support@example.com" }],
    gives: [
      { id: "from", name: "Sender" },
      { id: "text", name: "Email text" },
    ],
  },
  {
    id: "clock",
    name: "At a time",
    about: "Starts by itself every day",
    icon: icon("M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0"),
    tint: "yellow",
    starts: true,
    fields: [{ id: "time", label: "Every day at", placeholder: "8:00 AM" }],
  },
  {
    id: "ask",
    name: "Ask Claude",
    about: "Reads, sorts or writes something",
    icon: <AppLogo app="claude" />,
    tint: "teal",
    fields: [{ id: "job", label: "What should it do?", type: "long", placeholder: "Type @ to use something from an earlier step" }],
    gives: [{ id: "answer", name: "Answer" }],
  },
  {
    id: "if",
    name: "Only go on if",
    about: "Ends here when it does not fit",
    icon: icon("M12 3v6M12 9c0 4-6 3-6 8v4M12 9c0 4 6 3 6 8v4"),
    tint: "orange",
    fields: [
      { id: "what", label: "Look at", type: "result", short: true },
      { id: "how", label: "It", type: "choice", options: { contains: "contains", lacks: "does not contain" }, short: true },
      { id: "words", label: "These words", placeholder: "Bug", short: true },
    ],
  },
  {
    id: "send",
    name: "Write in Slack",
    about: "Sends a message to one of your channels",
    icon: <AppLogo app="slack" />,
    tint: "purple",
    fields: [
      { id: "to", label: "Channel", placeholder: "#bugs", short: true },
      { id: "text", label: "Message", type: "long", placeholder: "Type @ to use something from an earlier step" },
    ],
  },
];

export const steps: WorkflowStep[] = [
  { id: "mail", kind: "mail", values: { address: "support@presets.example" } },
  { id: "sort", kind: "ask", values: { job: "Read {{mail.text}} and answer with one word: Bug, Question or Other.\nThen say why in one short sentence." } },
  { id: "check", kind: "if", values: { what: "{{sort.answer}}", how: "contains", words: "Bug" } },
  { id: "tell", kind: "send", values: { to: "#bugs", text: "{{mail.from}} found a bug.\n{{sort.answer}}" } },
];

const mail = {
  from: "marta@lumenlabs.example",
  text: "Hello, since this morning the export button does nothing. I press it, and no file comes. All other buttons work. Can you look at it?\n\nMarta Lindgren, Lumen Labs",
};

export const goodRun: WorkflowResult[] = [
  { step: "mail", state: "done", seconds: 0.2, text: "One email from Marta Lindgren", gives: mail },
  { step: "sort", state: "done", seconds: 1.8, gives: { answer: "Bug. The export button does nothing since this morning." } },
  { step: "check", state: "done", seconds: 0.1, text: "Yes, the answer contains “Bug”." },
  { step: "tell", state: "done", seconds: 0.6, text: "Sent to 6 people in the channel #bugs" },
];

export const runs: WorkflowRun[] = [
  { id: "r3", label: "Today, 9:41 AM", results: goodRun },
  {
    id: "r2",
    label: "Today, 8:15 AM",
    results: [
      { step: "mail", state: "done", seconds: 0.2, text: "One email from Theo Brandt", gives: { from: "theo@nordlys.example", text: "Hi, can I still add ten people to our plan this month?" } },
      { step: "sort", state: "done", seconds: 1.4, gives: { answer: "Question. It is about ten more people on the plan." } },
      { step: "check", state: "skipped", seconds: 0.1, text: "It ended here, because the answer does not contain “Bug”." },
    ],
  },
  {
    id: "r1",
    label: "Yesterday, 5:30 PM",
    results: [
      { step: "mail", state: "done", seconds: 0.2, text: "One email from Lucy Turner", gives: { from: "lucy@shawhealth.example", text: "The page with our invoices is empty since Monday." } },
      { step: "sort", state: "done", seconds: 2.1, gives: { answer: "Bug. The page with the invoices is empty." } },
      { step: "check", state: "done", seconds: 0.1, text: "Yes, the answer contains “Bug”." },
      { step: "tell", state: "failed", seconds: 4, text: "The channel #bugs did not exist yet. Make it first, or choose another one." },
    ],
  },
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Stands in for your server. It plays a made-up result for each step. */
export async function playTest(all: WorkflowStep[], report: (result: WorkflowResult) => void, signal: AbortSignal) {
  for (const step of all) {
    if (signal.aborted) return;
    report({ step: step.id, state: "running" });
    await wait(step.kind === "ask" ? 1400 : 600);
    const known = goodRun.find((one) => one.step === step.id);
    report(known ?? { step: step.id, state: "done", seconds: 0.4, text: "This step worked.", gives: { answer: "A made-up answer for the test." } });
  }
}

// Stands in for your server.
export const save = () => wait(600);
