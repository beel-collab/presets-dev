import type { ComponentDocs } from "./types";

export const list: ComponentDocs = {
  name: "list",
  whenToUse: ["Settings, people, dates, files: things with a name and one line about it.", "When each row opens a page or does one thing."],
  whenNotToUse: [
    "Things to compare in columns, such as prices and dates. Use a table.",
    "Names and values about one thing. Use a details list.",
    "Rows people put in their own order. Use a sortable list.",
  ],
  examples: [
    { title: "Basic", description: "Each row is a link.", file: "examples/list/basic.tsx" },
    { title: "Settings", description: "A link, a switch, a button and a row that is off.", file: "examples/list/settings.tsx" },
    { title: "A button in a row that is a link", file: "examples/list/people.tsx" },
  ],
  parts: [
    { name: "List", props: [{ name: "label", type: "string", description: "What the rows are, such as \"Payment methods\". Screen readers say it." }] },
    {
      name: "ListItem",
      props: [
        { name: "title", type: "ReactNode", description: "The name of the thing." },
        { name: "description", type: "ReactNode", description: "One line under the title." },
        { name: "start", type: "ReactNode", description: "In front, such as an icon or an avatar." },
        { name: "end", type: "ReactNode", description: "At the end, such as a date, a badge, a switch or a button. A row that can be pressed has an arrow when end is empty or only text." },
        { name: "href", type: "string", description: "The whole row becomes a link." },
        { name: "onClick", type: "() => void", description: "The whole row becomes a button." },
        { name: "current", type: "boolean", default: "false", description: "Marks the row that is open now." },
        { name: "disabled", type: "boolean", default: "false", description: "The row cannot be pressed." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab / Shift + Tab", action: "Moves to the next row, and to the button at its end." },
    { keys: "Enter", action: "Opens the row." },
  ],
  accessibility: [
    "It is a real list, so screen readers say how many rows there are.",
    "Only the title is the link or button. Its press area covers the row, so nothing that can be pressed is inside something else that can be pressed.",
    "The open row is marked with aria-current.",
  ],
  aiNotes: [
    "Put ListItem directly inside List.",
    "Do not wrap a ListItem in a link. Pass href.",
    "Give a row either href or onClick, not both. For a second action, put a Button in end.",
    "A switch in end needs its own aria-label. The title is not connected to it.",
    "Title and description are cut after two lines each. For more text, use a card.",
    "It has its own border. Inside a card, pass className=\"rounded-none border-0\".",
  ],
  related: ["table", "details-list", "sortable-list", "swipe-actions"],
};
