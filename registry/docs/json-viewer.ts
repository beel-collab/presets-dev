import type { ComponentDocs } from "./types";

export const jsonViewer: ComponentDocs = {
  name: "json-viewer",
  whenToUse: ["Looking through data from a server, a webhook or a log.", "Finding one value in a large answer and copying it."],
  whenNotToUse: ["JSON people read as it is or copy whole. Use a code block.", "JSON people edit. Use an editor.", "A few named values. Show them as text."],
  examples: [
    { title: "Basic", description: "Search finds names and values. Point at a line to copy its value or its path.", file: "examples/json-viewer/basic.tsx" },
    { title: "A long list", description: "It shows a part at a time. Search looks through all of it.", file: "examples/json-viewer/long.tsx" },
  ],
  parts: [
    {
      name: "JsonViewer",
      props: [
        { name: "label", type: "string", description: "What the data is, such as \"Webhook event\". It shows above the data." },
        { name: "data", type: "unknown", description: "The data itself, not text." },
        { name: "defaultDepth", type: "number", default: "1", description: "How many levels are open at first. People can open or close all of them." },
        { name: "pageSize", type: "number", default: "50", description: "Long lists show this many at a time." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for dates and numbers of items." },
      ],
    },
  ],
  keyboard: [
    { keys: "Up / Down arrow", action: "Moves to the line above or below." },
    { keys: "Right / Left arrow", action: "Opens or closes a line. Left also moves to the line around it." },
    { keys: "Enter or Space", action: "Opens or closes a line, or shows more of a list." },
    { keys: "Ctrl or ⌘ + C", action: "Copies the value of the line." },
    { keys: "Tab", action: "Moves to the copy buttons of the line." },
    { keys: "Enter in the search", action: "Goes to the next match. With Shift, to the one before." },
    { keys: "Esc in the search", action: "Clears it." },
  ],
  accessibility: [
    "Uses the tree pattern, so every line says its level and whether it is open.",
    "The number of matches and every copy are announced.",
    "The current match is much darker and the line is tinted, so it differs from the other matches.",
  ],
  aiNotes: [
    "Pass parsed data. For text, use JSON.parse first and show your own message when that fails.",
    "It installs three files. json-viewer-rows.ts has the part without any React.",
    "Copy path gives a JavaScript path without a name in front, such as data.lines[0].price.",
    "Open all stops at a level with about 2,000 lines, so a very large answer does not make the page slow.",
    "Dates show the time of the person's computer next to the value, once the page is ready. A number is a date only under a name such as created_at or time.",
    "It is 32rem high at most and scrolls inside. Change it with className, such as max-h-160.",
    "Data with loops in it does not work. JSON never has them.",
    "Take out passwords and tokens before you show data. Everything in it can be read and copied.",
  ],
  related: ["code-block", "tree-view", "table"],
};
