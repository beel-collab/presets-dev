import type { ComponentDocs } from "./types";

export const dataGrid: ComponentDocs = {
  name: "data-grid",
  whenToUse: ["Many values people type, paste and correct quickly, such as a budget, a plan or limits.", "Work people would otherwise do in a spreadsheet and copy over."],
  whenNotToUse: [
    "Rows people only read, or open one by one. Use a table.",
    "One text people change now and then. Use inline edit.",
    "A form for one thing. Use fields.",
    "Bringing in a file once. Use the import wizard block.",
  ],
  examples: [
    { title: "Basic", description: "Drag the small square to go on with the chosen cells, or press it twice to fill down to the end. The bar shows the whole value, and undo.", file: "examples/data-grid/basic.tsx" },
    { title: "Ten thousand rows", description: "The first column cannot be changed.", file: "examples/data-grid/many.tsx" },
  ],
  parts: [
    {
      name: "DataGrid",
      props: [
        { name: "label", type: "string", description: "What the grid holds. Screen readers say it." },
        { name: "columns", type: "GridColumn[]", description: "id is the key in each row. type is “text”, “number”, “select” (with options) or “checkbox”. Also header, width, format, validate, readOnly, and tints for the color behind each option of a select." },
        { name: "rows", type: "({ id: string } & values)[]", description: "The rows, when you control them. Values are text, numbers, true or false, or null when empty." },
        { name: "defaultRows", type: "GridRow[]", default: "[]", description: "The rows at the start." },
        { name: "defaultSelection", type: "{ row, column, toRow?, toColumn? }", description: "The cells that are chosen at the start, counted from 0. Without it, the first cell." },
        { name: "onRowsChange", type: "(rows, changes: { row, column, before, after }[]) => void", description: "Called after each edit, paste, fill, undo, and after adding or deleting rows. changes has only values." },
        { name: "newRow", type: "() => GridRow", description: "Returns an empty row with a new id. Turns on adding and deleting rows." },
        { name: "locale", type: "string", default: '"en-US"', description: "How people type and read numbers. With “de-DE”, 1,5 is one and a half." },
        { name: "className", type: "string", description: "Set the height with max-h. It starts at 30rem." },
      ],
    },
  ],
  keyboard: [
    { keys: "Arrow keys", action: "Move one cell. With Shift they choose more, with ⌘ or Ctrl they go to the end." },
    { keys: "Typing", action: "Replaces the value." },
    { keys: "Enter or F2", action: "Changes the value. Enter saves and goes down." },
    { keys: "Tab", action: "While typing: saves and goes right. Otherwise it leaves the grid." },
    { keys: "Esc", action: "Brings the old value back, or chooses only one cell." },
    { keys: "Delete", action: "Empties the chosen cells." },
    { keys: "⌘ or Ctrl with C, X, V", action: "Copy, cut and paste, also from and to a spreadsheet." },
    { keys: "⌘ or Ctrl with Z", action: "Undo. With Shift: do it again. The two buttons above the grid do the same." },
    { keys: "⌘ or Ctrl with A, D", action: "Choose everything. Copy the first chosen row down, or, with one row, the value above." },
    { keys: "Shift Space", action: "Chooses the whole row." },
    { keys: "Space", action: "Turns a checkbox on or off." },
    { keys: "Alt with Left / Right", action: "Makes the column narrower or wider." },
  ],
  accessibility: [
    "It is a grid with the full number of rows, also when only some are in the page.",
    "The focus is on a real cell, so screen readers read the value and the column.",
    "A value that does not fit is announced, and the field stays open.",
    "Everything the mouse does with dragging also works with keys.",
  ],
  aiNotes: [
    "It is only for the browser. Save changes from onRowsChange on your server, by row id and column id.",
    "changes is empty when rows were added or deleted. Compare the ids of the rows to find them.",
    "Define columns outside the component or with useMemo. New objects on each render make a large grid slow.",
    "tints takes names such as { Paid: \"green\", Late: \"red\" }. Use it for a status, not for every column.",
    "A number column holds numbers, not text. Use format for a currency, never a value such as “€5”.",
    "Pasted values that do not fit the type or fail validate are left out, and the footer says how many.",
    "It does not sort or filter, because people would lose their place. Put a filter bar above it and pass fewer rows.",
    "On touch screens a tap chooses a cell and a second tap edits. Choosing several cells works by tapping a row number or a column name.",
  ],
  related: ["table", "nested-table", "inline-edit", "filter-bar", "import-wizard", "data-table"],
};
