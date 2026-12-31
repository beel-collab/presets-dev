import type { ComponentDocs } from "./types";

export const searchField: ComponentDocs = {
  name: "search-field",
  whenToUse: [
    "Searching a page, a table or a list.",
  ],
  whenNotToUse: [
    "Choosing one option from a list. Use a combobox.",
    "Lists that will stay under about ten items. People can read them.",
    "A small header where search is needed now and then. Use an expanding search.",
  ],
  examples: [
    { title: "Basic", description: "Filters a list as people type, and marks the part that matches.", file: "examples/search-field/basic.tsx" },
    { title: "Only the box", file: "examples/search-field/box.tsx" },
  ],
  parts: [
    {
      name: "SearchField",
      props: [
        { name: "value", type: "string", description: "The text, when you control it." },
        { name: "defaultValue", type: "string", description: "The text at first." },
        { name: "onValueChange", type: "(value: string) => void", description: "Called when people type, and with \"\" when they clear the search." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims the box and blocks typing." },
        { name: "...props", type: "Input props", description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [
    { keys: "Esc", action: "Clears the search." },
    { keys: "Tab", action: "Moves to the box, then to the clear button when there is text." },
  ],
  accessibility: [
    "Screen readers announce it as a search box.",
    "After clearing, focus goes back to the box.",
    "Phones show a search keyboard.",
  ],
  aiNotes: [
    "Give it a name: an aria-label such as “Search projects”, or a FieldLabel. A placeholder is not a name.",
    "Use onValueChange, not onChange. The clear button does not call onChange.",
    "Show how many results there are in an element with role=\"status\", so screen readers hear it.",
    "When searching on a server, wait about 300 ms after the last key before sending the request.",
  ],
  related: ["expanding-search", "input", "combobox", "filter-bar"],
};
