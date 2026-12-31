import type { ComponentDocs } from "./types";

export const importWizard: ComponentDocs = {
  name: "import-wizard",
  whenToUse: ["People bring a list from another tool or a spreadsheet: customers, products, bookings."],
  whenNotToUse: ["Keeping a file as it is. Use a file upload.", "Adding a few people by hand. Use invite people or a form.", "Changing rows that are already in your product. Use bulk actions."],
  examples: [{ title: "Import wizard", description: "Press “Try a sample file”. It has the mistakes that real files have.", file: "examples/import-wizard/basic.tsx" }],
  parts: [
    {
      name: "ImportWizard",
      props: [
        { name: "fields", type: "ImportField[]", description: "What each row can hold. Each field has an id, a label, the words that match it to a column, and what is a mistake. The type is in import-wizard-fields.ts." },
        { name: "one", type: "string", description: "What a row is, such as “customer”." },
        { name: "many", type: "string", description: "More than one of them, such as “customers”." },
        { name: "onImport", type: "(rows: Record<string, string>[]) => Promise<unknown>", description: "Saves up to 100 rows. It is called again until all are in. Throw an error when they were not saved." },
        { name: "sampleFile", type: "string", description: "Optional. The text of a CSV file that people can try. Without it, that button is not there." },
        { name: "className", type: "string", description: "Changes the look of the card." },
      ],
    },
  ],
  keyboard: [
    { keys: "⌘V or Ctrl V", action: "In the first step: takes rows that were copied from a spreadsheet." },
    { keys: "Enter in a wrong cell", action: "Goes to the next cell that is wrong, and to the import button after the last one." },
    { keys: "Tab", action: "Moves through the wrong cells and “Leave out”." },
  ],
  accessibility: [
    "Each cell says its field and its row, and its mistake is read with it.",
    "Screen readers hear how many rows are left to fix.",
    "After each step the focus goes to the heading. After “Leave out” it stays on the button, which then says “Take back”.",
    "A file can be dropped, chosen or pasted.",
  ],
  aiNotes: [
    "Write the fields in a file of your own, outside your component. The example shows them for customers.",
    "onImport gets the rows as { name, email, ... } by the ids of your fields. Check every row again on your server.",
    "After an error, “Try again” goes on after the last batch that was saved. A batch has to be saved as a whole or not at all, or the same people come twice.",
    "unique only finds two equal values inside the file. Your server has to look for people who are already there.",
    "import-wizard-csv.ts reads commas, semicolons, tabs and pipes, quotes with line breaks in them, a byte order mark, UTF-16 and old Windows files. Do not replace it with split(\",\").",
    "Excel files (.xlsx) are not read. People are told to save them as CSV.",
    "The file is read in the browser and never sent as a file. About 100,000 rows are fine. For more, send the file to your server.",
    "When a row has a mistake, the first field that is right is its title. So put the field that says most first, such as the name.",
  ],
  related: ["file-upload", "bulk-actions", "step-form", "stepper"],
};
