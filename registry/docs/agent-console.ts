import type { ComponentDocs } from "./types";

export const agentConsole: ComponentDocs = {
  name: "agent-console",
  whenToUse: ["Watching one agent while it works for minutes: every step, the cost, and the ways to step in.", "Looking back at a session that is over."],
  whenNotToUse: ["One task with a plan, a question and a result, for people who do not need every step. Use the agent run block.", "Many tasks at once. Use the agent tasks block.", "Finding out why a call was slow. Use the trace viewer."],
  examples: [{ title: "Basic", description: "A session that plays. Pause it, stop it, or tell it something.", file: "examples/agent-console/basic.tsx" }],
  parts: [
    {
      name: "AgentConsole",
      props: [
        { name: "session", type: "AgentConsoleData", description: "The session as your server knows it now: { id, task, agent, state, startedAt, endedAt, entries, cost, tokens }." },
        { name: "onPause, onContinue, onStop", type: "() => Promise<unknown>", description: "Each button is only there when you pass it. Throw an error when it did not work." },
        { name: "onTell", type: "(text) => Promise<unknown>", description: "Tells the agent something while it works. Add the text to the entries." },
        { name: "currency", type: "string", default: '"USD"', description: "Three letters." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for numbers and times." },
        { name: "className", type: "string", description: "For the whole block." },
      ],
    },
    {
      name: "ConsoleEntry",
      description: "One line in the list. Its kind says what it is.",
      props: [
        { name: 'kind: "tool"', type: "ToolCallData & { tool }", description: "Something the agent did. tool is the name the overview counts." },
        { name: 'kind: "agent"', type: "{ id, text }", description: "What the agent says about its work." },
        { name: 'kind: "person"', type: "{ id, text, name?, isNew? }", description: "What a person told it. It says Not read yet while isNew is true." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the buttons, the list and the message field." },
    { keys: "Up / Down arrow", action: "Scrolls the list when it has the focus." },
    { keys: "Enter", action: "Opens a step, or sends the message." },
  ],
  accessibility: ["The list is a log, so screen readers hear new lines without losing their place.", "It follows new lines only while people are at the end.", "Each state has its own shape and a name."],
  aiNotes: [
    "The buttons only ask. Change session.state when your server says it happened.",
    "Change an entry by its id: set status and endedAt when a tool is done. Do not add a second line for the same call.",
    "Count the cost on the server and set a limit. The bar turns red at 90%.",
    "Keep what the agent says short. One or two sentences for each step is enough.",
    "The list is 24rem high. For very long sessions, load the last few hundred entries.",
  ],
  related: ["agent-run", "tool-call", "trace-viewer", "agent-tasks"],
};
