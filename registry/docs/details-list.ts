import type { ComponentDocs } from "./types";

export const detailsList: ComponentDocs = {
  name: "details-list",
  whenToUse: [
    "Facts about one thing, such as a customer, an order or a device.",
    "People look something up, copy a value or change one of them.",
  ],
  whenNotToUse: [
    "The same facts about many things. Use a table.",
    "One or two big numbers. Use a stat card.",
    "Most values are there to be changed. Use fields in a form.",
  ],
  examples: [
    { title: "A customer", description: "Point at a row to copy its value. Press the note to change it.", file: "examples/details-list/basic.tsx" },
    { title: "Columns", description: "The names stand above the values, and long text takes the whole width.", file: "examples/details-list/columns.tsx" },
    { title: "Loading", description: "The names are there at once, so nothing moves when the values arrive.", file: "examples/details-list/loading.tsx" },
  ],
  parts: [
    {
      name: "DetailsList",
      props: [
        { name: "columns", type: "1 | 2 | 3", default: "1", description: "With 1 the name stands beside the value. With 2 or 3 it stands above. A narrow place always gets one column." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes for the values that are not there yet." },
        { name: "className", type: "string", description: "Goes on the outer box. Set the width here." },
        { name: "...props", type: "dl props", description: "Everything else goes on the dl." },
      ],
    },
    {
      name: "Detail",
      description: "One name with its value.",
      props: [
        { name: "label", type: "string", description: "The name of the value." },
        { name: "children", type: "ReactNode", description: "The value: text, a link, a badge or an InlineEdit. Leave it out when there is none." },
        { name: "empty", type: "ReactNode", default: "\"Not set\"", description: "Shown when there is no value." },
        { name: "copy", type: "string", description: "The text to copy. Adds a copy button behind the value." },
        { name: "wide", type: "boolean", default: "false", description: "Takes the whole width, when there are 2 or 3 columns." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the links, the copy buttons and the values people can change. A copy button shows when it has the focus." },
    { keys: "Enter / Space", action: "Copies the value." },
  ],
  accessibility: [
    "It is a real description list, so screen readers read each name with its value.",
    "Every copy button says what it copies, such as “Copy phone”.",
    "On a touch screen the copy buttons always show.",
    "A missing value is said in words, not only with a dash.",
  ],
  aiNotes: [
    "Pass the raw value, also when it is missing. Do not write “N/A” or a dash yourself: Detail shows `empty` for undefined, null, false and an empty text.",
    "0 is a value and is shown. Put money and dates in their final form yourself.",
    "copy is the exact text for the clipboard. It can differ from what people see, such as a full key behind a short one.",
    "To let people change a value, put InlineEdit inside, with the same label. There is no edit prop.",
    "Put Detail directly in DetailsList. A div between them breaks the lines of the columns.",
    "Set wide only for long text. With one column it does nothing.",
  ],
  related: ["table", "inline-edit", "copy-button", "expandable-text", "stat-card", "skeleton"],
};
