import type { ComponentDocs } from "./types";

export const bulkActions: ComponentDocs = {
  name: "bulk-actions",
  whenToUse: ["Lists where people do the same thing with many rows: orders, contacts, files, tickets.", "Lists that are longer than one page, where people mean all of it and not only what they see."],
  whenNotToUse: ["Doing something with one row at a time. Use a table with a menu in each row.", "A few choices in a form. Use checkboxes.", "Changing the order of rows. Use a sortable list."],
  examples: [{ title: "Bulk actions", description: "Press Ship: two of the three orders work, and one says why it did not. Then drag down the boxes, or select the page and all 1,240.", file: "examples/bulk-actions/basic.tsx" }],
  parts: [
    {
      name: "BulkActions",
      props: [
        { name: "server", type: "OrderServer", description: "Your object with load, run and undo. The types are in bulk-actions-server.ts. Each one throws an error when it did not work." },
        { name: "pageSize", type: "number", default: "10", description: "How many rows are on one page." },
        { name: "defaultSelected", type: "string[]", description: "The ids of the orders that are chosen from the start, for example when people come from a report. Leave it out in most lists." },
        { name: "className", type: "string", description: "Changes the look of the card." },
      ],
    },
  ],
  keyboard: [
    { keys: "Space", action: "Selects the row, or takes it out." },
    { keys: "↓ ↑", action: "Goes to the box in the next or previous row." },
    { keys: "Shift with ↓ ↑", action: "Takes the next row along." },
    { keys: "Shift with a click or Space", action: "Selects everything between this row and the last one." },
    { keys: "Escape", action: "Clears the selection, or closes the result." },
  ],
  accessibility: [
    "Each box says the number and the customer of its order.",
    "The focus goes from the pressed button to what takes its place: the question, Stop, or Undo.",
    "Progress and the result are read out, also how many did not work.",
    "Dragging over the boxes has two other ways: Shift with a click, and Shift with the arrow keys.",
  ],
  aiNotes: [
    "Make one object with load, run and undo that call your server, outside of the component. The one in the example keeps its orders in the browser.",
    "“All 1,240” is not a list of ids. The server gets { match, except }: the filter, and the rows people took out. It has to find the orders itself, and not only the ones on the page.",
    "run answers with how many worked and with the id and the reason for each one that did not. Do not throw because some failed. Throw only when the whole call did not work.",
    "When the signal is aborted, stop and return what is done so far. Those orders stay changed until people press Undo.",
    "undo gets the id from the result, so the server has to remember the old status of every order it changed.",
    "The buttons are in actions in bulk-actions-bar.tsx. Give one an ask only when it cannot be undone, such as an email. The others start at once and offer Undo.",
    "Changing the search or the status clears the selection, so nobody changes rows they do not see. Going to another page keeps it.",
    "The top part is sticky at 0. Below a fixed header of your app, change top-0 to its height. No box around it may have overflow hidden.",
  ],
  related: ["table", "checkbox", "pagination", "import-wizard", "data-table", "file-browser"],
};
