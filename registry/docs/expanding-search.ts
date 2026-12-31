import type { ComponentDocs } from "./types";

export const expandingSearch: ComponentDocs = {
  name: "expanding-search",
  whenToUse: ["A small header or toolbar where people search now and then.", "A phone, where a search field would push everything else away."],
  whenNotToUse: [
    "Search is the main thing on the page. Use a search field, which is always open.",
    "Jumping to pages and actions from anywhere. Use a command menu.",
  ],
  examples: [
    { title: "In a header", description: "Press the round button and type.", file: "examples/expanding-search/basic.tsx" },
    { title: "With a search that is on", description: "It stays open as long as there is text in it.", file: "examples/expanding-search/start.tsx" },
  ],
  parts: [
    {
      name: "ExpandingSearch",
      props: [
        { name: "aria-label", type: "string", description: "What is searched, such as “Search projects”. It names the button and the field." },
        { name: "defaultValue", type: "string", default: '""', description: "The text it starts with. With text, it starts open." },
        { name: "value", type: "string", description: "The text, when you control it." },
        { name: "onValueChange", type: "(value: string) => void", description: 'Called when people type, and with "" when they clear it.' },
        { name: "width", type: "string", default: '"16rem"', description: "The width of the open field. In a flex row it takes less when there is less room." },
        { name: "placeholder", type: "string", description: "The text in the empty field." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims it and blocks it." },
        { name: "...props", type: "SearchField props", description: "Everything else goes to the search field. ref points at the input." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter, Space", action: "On the button: opens the field and goes into it." },
    { keys: "Esc", action: "Clears the text. Press it again to close and go back to the button." },
    { keys: "Tab", action: "Leaves the field. An empty one closes." },
  ],
  accessibility: [
    "Focus goes into the field when it opens, and back to the button after Esc.",
    "The closed field can not be reached with Tab or by screen readers.",
    "A search that is on is never hidden.",
  ],
  aiNotes: [
    "It opens to the side with room. In a row, put me-auto on the title, so the button stands at the end and opens toward the title.",
    "It only gives you the text. Filter the list or ask your server yourself, and wait a moment before you ask while people type.",
    "Say it in words when nothing is found, in an element with role status.",
    "Do not wrap it in a button or a popover. It is both parts already.",
  ],
  related: ["search-field", "command-menu", "filter-bar", "input"],
};
