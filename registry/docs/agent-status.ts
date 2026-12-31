import type { ComponentDocs } from "./types";

export const agentStatus: ComponentDocs = {
  name: "agent-status",
  whenToUse: ["One short line that says what an AI agent does right now.", "In a top bar, above a prompt field, or in the corner of a page while people do something else."],
  whenNotToUse: [
    "The whole plan. Use agent steps.",
    "What it did before. Use tool calls.",
    "A fixed label, such as Paid or Draft. Use a badge.",
  ],
  examples: [
    { title: "Basic", description: "It plays once when you see it, and Replay starts it again. The pill glides to its new width. The page around it does not.", file: "examples/agent-status/basic.tsx" },
    { title: "States", description: "Long labels are cut off when there is no room.", file: "examples/agent-status/states.tsx" },
  ],
  parts: [
    {
      name: "AgentStatus",
      props: [
        { name: "state", type: '"waiting" | "running" | "asking" | "done" | "failed" | "skipped"', description: "Asking means it waits for a person." },
        { name: "label", type: "string", description: "What it works on. By default the name of the state." },
        { name: "startedAt, endedAt", type: "number", description: "In milliseconds, as Date.now() gives them. The time counts while it is running." },
        { name: "onStop", type: "() => void", description: "Shows a stop button while it works or waits. It says Stopping until you change the state." },
        { name: "action", type: "{ label: string; onClick: () => void }", description: "One button, such as Review or Try again." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for the time." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the action, then to stop." },
    { keys: "Enter or Space", action: "Presses the button." },
  ],
  accessibility: [
    "Screen readers hear each new state once. They do not hear every new label or second.",
    "Each state has its own shape, and only a failure is red.",
    "When a pressed button goes away, the focus stays on the pill.",
    "With reduced motion, it takes its new width at once.",
  ],
  aiNotes: [
    "onStop only asks. Stop the agent on your server, then change the state, or the pill says Stopping forever.",
    "Keep labels short, about four words. Put details in agent steps or tool calls.",
    "Set endedAt when it is done. Without it, no time shows after the end.",
    "Keep the same component on the page and change its props. A new key would skip the smooth change.",
    "The words for the states are in agent-state.tsx. Change them there for another language.",
  ],
  related: ["agent-steps", "tool-call", "approval", "text-shimmer"],
};
