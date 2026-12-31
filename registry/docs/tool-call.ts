import type { ComponentDocs } from "./types";

export const toolCall: ComponentDocs = {
  name: "tool-call",
  whenToUse: ["Showing what an AI agent did: searched, read, changed or sent something.", "Several of these in a row, kept to one line."],
  whenNotToUse: [
    "A plan with steps that are known before it starts. Use agent steps.",
    "Asking before the agent does something. Use an approval.",
    "What the model thinks before it answers. Use reasoning.",
  ],
  examples: [
    { title: "Basic", description: "What each step found, and one that failed. Open a step to see what went in and what came out.", file: "examples/tool-call/basic.tsx" },
    { title: "While it works", description: "The line says what happens now. Then it becomes one short summary.", file: "examples/tool-call/working.tsx" },
    { title: "One by one", description: "Every state a call can have.", file: "examples/tool-call/states.tsx" },
  ],
  parts: [
    {
      name: "ToolCall",
      description: "One thing the agent did. It opens when there is something inside.",
      props: [
        { name: "label", type: "string", description: "What it does or did, in plain words." },
        { name: "icon", type: "ReactNode", description: "The logo of the tool, such as GitHub. The state then stands at the end of the line. A closed group shows the first four logos." },
        { name: "detail", type: "string", description: "A little more, such as a file name." },
        { name: "result", type: "string", description: "What it found, in one short sentence. Shows under the line without opening it." },
        { name: "status", type: '"waiting" | "running" | "asking" | "done" | "failed" | "skipped"', default: '"done"', description: "Asking means it waits for a person." },
        { name: "startedAt, endedAt", type: "number", description: "In milliseconds, as Date.now() gives them. The time counts while it is running." },
        { name: "input, output", type: "unknown", description: "Text or data. Simple data shows as a list, nested data as JSON." },
        { name: "error", type: "string", description: "What went wrong, in a sentence people understand. Shows under the line when it failed." },
        { name: "onRetry", type: "() => void", description: "Adds a Try again button to a failed call. In a group, set it on the call." },
        { name: "defaultOpen", type: "boolean", default: "false", description: "Whether it starts open." },
        { name: "children", type: "ReactNode", description: "Anything else to show inside, such as a picture." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for the times." },
      ],
    },
    {
      name: "ToolCallGroup",
      description: "Several calls in one line that opens.",
      props: [
        { name: "calls", type: "ToolCallData[]", description: "An id and the props of ToolCall for each call, oldest first." },
        { name: "label", type: "string", description: "The line when all is done. By default the first label and how many more." },
        { name: "working", type: "boolean", default: "false", description: "Set it while more calls may come, so it does not look done between two calls." },
        { name: "defaultOpen", type: "boolean", default: "false", description: "Whether it starts open." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the next line that opens, and into long results so they can scroll." },
    { keys: "Enter or Space", action: "Opens or closes a line." },
  ],
  accessibility: [
    "The state is said in words before the label, such as Failed. Each state also has its own shape.",
    "A group that was running says its summary once when it is done. Single calls stay quiet.",
    "After Try again, focus stays with the call.",
    "The browser's search finds text inside closed lines and opens them.",
  ],
  aiNotes: [
    "Give every call in a group an icon, or none. Write labels for people, such as Searched 14 files. Do not show the name of the function.",
    "Change the label when the call is done: Searching files, then Searched 14 files.",
    "Write result as the finding, such as 2 of 14 issues are still open. Put the raw data in output.",
    "In onRetry, set the status back to running and give a new startedAt. The button goes away by itself.",
    "Keep the same id for a call from start to end, and set endedAt when it ends, also when it fails.",
    "Set working on the group until the agent stops calling tools, or it flips between two states.",
    "Inputs and outputs can hold passwords or keys. Remove them before you pass them in. It shows everything it gets.",
    "Outputs show as plain text, never as HTML.",
  ],
  related: ["agent-steps", "approval", "agent-status", "text-shimmer"],
};
