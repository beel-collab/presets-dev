import type { ComponentDocs } from "./types";

export const nestedTable: ComponentDocs = {
  name: "nested-table",
  whenToUse: ["Rows that belong to other rows and have the same details, such as costs by group or teams by region.", "Numbers people read from the total down to the parts."],
  whenNotToUse: [
    "Rows without groups. Use a table.",
    "Only names inside each other, such as files. Use a tree view.",
    "Adding up the same rows in different ways. Use the pivot table block.",
    "Values people type in. Use the data grid.",
  ],
  examples: [
    { title: "Basic", description: "Open a group, sort a column, or choose a whole group at once. Switch the time, and what is open and chosen stays.", file: "examples/nested-table/basic.tsx" },
    { title: "Rows that load later", description: "Asia fails the first time, with a way to try again.", file: "examples/nested-table/later.tsx" },
  ],
  parts: [
    {
      name: "NestedTable",
      props: [
        { name: "label", type: "string", description: "What the table lists. Screen readers say it." },
        { name: "columns", type: "{ id, header, cell, sortBy?, align?, className? }[]", description: "cell returns what to show. sortBy makes the column sortable. className can leave a column out on a phone, with \"max-sm:hidden\". The first column gets the arrow." },
        { name: "rows", type: "(NestedRow & your fields)[]", description: "Each row has an id, and children or hasChildren when there is something inside." },
        { name: "getName", type: "(row) => string", description: "What to call a row, for its arrow and checkbox." },
        { name: "defaultExpanded", type: "string[]", default: "[]", description: "The ids of the open rows at the start." },
        { name: "selectable", type: "boolean", default: "false", description: "Adds checkboxes. A row with children stands for all of them." },
        { name: "selected", type: "string[]", description: "The chosen ids, when you control them. Only rows without children are in it." },
        { name: "defaultSelected", type: "string[]", default: "[]", description: "The chosen ids at the start." },
        { name: "onSelectedChange", type: "(selected: string[]) => void", description: "Called with all chosen ids." },
        { name: "loadChildren", type: "(row) => Promise<Row[]>", description: "Gets the children of a row with hasChildren, the first time it opens. Also for rows that are open at the start." },
        { name: "className", type: "string", description: "For the table element." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Goes to the column names, then into the rows, then out." },
    { keys: "Up / Down arrow", action: "Move to the row above or below." },
    { keys: "Right arrow", action: "Opens the row. On an open one it goes to its first child." },
    { keys: "Left arrow", action: "Closes the row. On a closed one it goes to its parent." },
    { keys: "Enter", action: "Opens or closes the row." },
    { keys: "Space", action: "Chooses the row, with everything inside." },
    { keys: "Home / End", action: "Go to the first and the last row." },
  ],
  accessibility: [
    "It is a treegrid. Each row says its level, its place and whether it is open.",
    "A group with only some rows chosen shows a line instead of a check, and says so.",
    "Rows that load later are announced when they are there.",
  ],
  aiNotes: [
    "The numbers of a parent row are yours. It does not add up its children. The first example shows a small function for that.",
    "selected has only the ids of rows without children. Work out the parents from them.",
    "Sorting keeps rows under their parent. A third press on the column brings back the first order.",
    "The first column stays in view when the table scrolls sideways, so its background must be solid. On a card, change bg-background in the file to bg-card.",
    "Every open row is in the page. With thousands of open rows it gets slow, so load or show fewer.",
    "Your row type extends NestedRow, with children of your own type, as in the first example.",
  ],
  related: ["table", "tree-view", "pivot-table", "data-grid", "data-table"],
};
