import type { ComponentDocs } from "./types";

export const table: ComponentDocs = {
  name: "table",
  whenToUse: [
    "Comparing many things that have the same details, such as invoices, projects or team members.",
  ],
  whenNotToUse: [
    "Placing things on a page. Use a grid.",
    "Items with a picture or a lot of text. Use cards.",
    "Things with only a name and one line about them. Use a list.",
    "Many rows that people filter, choose and act on. Use a data table.",
  ],
  examples: [
    { title: "Basic", description: "Press a column name to sort. Press it again to turn the order around.", file: "examples/table/basic.tsx" },
    { title: "Actions for each row", file: "examples/table/actions.tsx" },
  ],
  parts: [
    {
      name: "Table",
      description: "The table, in a box that scrolls sideways when there is no room.",
      props: [{ name: "label", type: "string", description: "What the table lists. Needed for screen readers." }],
    },
    { name: "TableHeader", description: "Holds the row with the column names." },
    { name: "TableBody", description: "Holds all other rows." },
    { name: "TableRow", description: "One row." },
    {
      name: "TableHead",
      description: "The name of a column.",
      props: [
        { name: "align", type: "\"start\" | \"end\"", default: "\"start\"", description: "Use end for numbers." },
        { name: "sort", type: "\"ascending\" | \"descending\" | \"none\"", default: "\"none\"", description: "How the rows are sorted by this column now." },
        { name: "onSort", type: "() => void", description: "Turns the name into a button that sorts. You sort the rows." },
      ],
    },
    {
      name: "TableCell",
      description: "One detail.",
      props: [{ name: "align", type: "\"start\" | \"end\"", default: "\"start\"", description: "Use the same as its TableHead." }],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves between the column names that sort, and the controls in the rows." },
    { keys: "Enter or Space", action: "Sorts by the column." },
    { keys: "Left / Right arrow", action: "Scrolls a table that does not fit, when the table has focus." },
  ],
  accessibility: [
    "It is a real table, so screen readers can say the column name with each cell.",
    "Every column that sorts has a pale sign with two arrows. The sorted column is announced, and has one clear arrow and a darker name.",
    "A column without a visible name still needs one for screen readers, with the sr-only class.",
  ],
  aiNotes: [
    "The table does not sort by itself. Sort the rows in state, as in the first example.",
    "Use align=\"end\" on both the TableHead and TableCell of number columns.",
    "Copy the data before sorting, with toSorted or [...rows].sort. Do not change the original.",
    "When there are no rows, show a line that says so instead of an empty table.",
    "Rows are 40 pixels high and grow with text of two lines. For a second line, put a span with block and text-xs text-muted-foreground in the cell.",
    "It has no border of its own. Put it in a Card or a div with rounded-lg border.",
  ],
  related: ["dropdown-menu", "avatar", "badge", "search-field", "data-grid", "nested-table", "filter-bar", "data-table", "list"],
};
