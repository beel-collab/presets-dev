import type { ComponentDocs } from "./types";

export const pivotTable: ComponentDocs = {
  name: "pivot-table",
  whenToUse: ["Rows that people want to add up in different ways, such as sales by region, plan and month.", "When you do not know in advance which question people have."],
  whenNotToUse: ["One fixed question. Use a table with the answer.", "A number over time. Use the metric explorer.", "More than about fifty thousand rows. Add them up on your server first."],
  examples: [
    {
      title: "Pivot table",
      description: "Drag a name from rows to columns, fold a group, or press a number to see the rows behind it. Switch the year, and the layout stays.",
      file: "examples/pivot-table/basic.tsx",
    },
  ],
  parts: [
    {
      name: "PivotTable",
      props: [
        { name: "rows", type: "PivotRow[]", description: "Leave it out while you load. The rows to add up, as plain objects with text and numbers." },
        { name: "fields", type: "PivotField[]", description: "What is in the rows. name is the key. order sets the order of its values. number says that it is a number and how to write it." },
        { name: "values", type: "PivotValue[]", description: "The numbers people can choose. of gets all rows behind one cell and returns the number." },
        { name: "defaultLayout", type: "PivotLayout", description: "The names in rows, columns and values at the start. The first row name is the outer group." },
        { name: "onLayoutChange", type: "(layout: PivotLayout) => void", description: "Called after each change, for example to remember it for the next visit." },
        { name: "title", type: "string", description: "The name at the top." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when rows are missing." },
        { name: "failed", type: "boolean", default: "false", description: "Says that loading did not work." },
        { name: "onRetry", type: "() => void", description: "Adds a button to try again when loading failed." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for numbers." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "On a name in rows, columns or values, opens a menu to move or remove it. On a number, opens the rows behind it." },
    { keys: "Arrow keys", action: "In the table, move from cell to cell. The table is one stop for Tab." },
    { keys: "Left / Right arrow", action: "On the name of a group, folds or unfolds it." },
    { keys: "Home / End", action: "In the table, go to the name or the total of the row." },
    { keys: "Escape", action: "Closes the rows and goes back to the number." },
  ],
  accessibility: [
    "The table is a tree grid: each row says its level and if it is folded, and columns say how they are sorted.",
    "Everything that can be dragged can also be moved from its menu.",
    "After a name moves or goes away, the keyboard stays with it or goes to the button that adds one.",
  ],
  aiNotes: [
    "In values, work everything out from the rows you get. For an average, divide the sums. Do not store finished averages in the rows, because an average of averages is wrong.",
    "fields and values have functions and lists in them. Define them outside the component, or the table is built again on every render.",
    "Text fields can be rows and columns. For dates, add a field with the month or the week, and give it an order.",
    "It shows at most 40 columns and 100 rows at first. The totals always count all rows.",
    "Everything runs in the browser. There is no filter and no export.",
    "The layout is not stored. Save what onLayoutChange gives you and pass it as defaultLayout.",
  ],
  related: ["table", "metric-explorer", "treemap", "region-map"],
};
