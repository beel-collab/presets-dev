import type { ComponentDocs } from "./types";

export const repeatFields: ComponentDocs = {
  name: "repeat-fields",
  whenToUse: [
    "People add as many rows of the same few fields as they need, such as people, steps or links.",
    "The order of the rows matters, and people should change it.",
  ],
  whenNotToUse: [
    "Short words without other fields. Use a tag input.",
    "Many rows with many columns. Use a data grid.",
    "Rows people only move, not type in. Use a sortable list.",
  ],
  examples: [
    { title: "Who gets the alert", description: "Press Enter in the last row to add the next one. Remove a row, and you can bring it back.", file: "examples/repeat-fields/basic.tsx" },
    { title: "Errors", description: "Press Send. The error stays with its row, also when rows above it come or go.", file: "examples/repeat-fields/errors.tsx" },
    { title: "Starts empty", description: "One field in a row, and four rows at most.", file: "examples/repeat-fields/empty.tsx" },
  ],
  parts: [
    {
      name: "RepeatFields",
      props: [
        { name: "label", type: "ReactNode", description: "What the rows are together. Shown above them." },
        { name: "hint", type: "ReactNode", description: "One short line under the label." },
        { name: "rows", type: "{ id: string, ... }[]", description: "The values. You keep them in your state." },
        { name: "onRowsChange", type: "(rows: Row[]) => void", description: "Called with all rows when people type, add, remove or move." },
        { name: "newRow", type: "() => Row", description: "Makes an empty row with a new id." },
        { name: "columns", type: "{ label: string, width?: string }[]", description: "The headings above the rows, in the order of the fields. width is any grid size, such as \"8rem\"." },
        { name: "rowLabel", type: "string", description: "What one row is, such as \"Person\". The button then says “Add person”." },
        { name: "getName", type: "(row: Row) => string", default: "\"Person 2\"", description: "The name of one row, for the buttons and the message after it is removed." },
        { name: "children", type: "(row, change, index) => ReactNode", description: "The fields of one row, one for each column. Call change({ name }) with what is new." },
        { name: "sortable", type: "boolean", default: "false", description: "Adds a handle to move rows." },
        { name: "min / max", type: "number", default: "0 / none", description: "How many rows there can be. The buttons stop there." },
        { name: "empty", type: "ReactNode", description: "Shown while there are no rows." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter", action: "In an input: goes to the same field one row down. In the last row it adds a row, and in an empty last row it sends the form." },
    { keys: "Tab", action: "Moves through the handle, the fields and the remove button of each row." },
    { keys: "Space", action: "On a handle: picks the row up, and puts it down again." },
    { keys: "Up / Down arrow", action: "While a row is picked up: moves it." },
    { keys: "Escape", action: "While a row is picked up: puts it back." },
  ],
  accessibility: [
    "Focus goes to the first field of a new row. After a row is removed it goes to the next row, never to the top of the page.",
    "Every row is a group with its own name, so screen readers say “Owen Adams, Email”.",
    "On a narrow page the headings go away, and each field shows its own label.",
    "A removed row can be brought back, and stays that way until the next change.",
  ],
  aiNotes: [
    "Every row needs an id that never changes. Do not use the index: focus and errors would jump to another row.",
    "Put a FieldLabel in every Field, with the words of the column. On wide pages it is only hidden from view.",
    "Name the fields with the id of the row, such as `${row.id}.email`. Then Form errors with that name land on the right row. They need a FieldError without match.",
    "Read your own rows when the form is sent. The values from onFormSubmit have the ids in their names.",
    "crypto.randomUUID needs https or localhost. Count up in a ref when your page runs without it.",
    "min stops people from removing rows. It does not add them, so start with that many.",
    "newRow is also called to find out if a row is still empty. It must only make a row, not save one.",
  ],
  related: ["field", "input-group", "sortable-list", "tag-input", "data-grid"],
};
