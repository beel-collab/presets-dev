import type { ComponentDocs } from "./types";

export const enrichColumn: ComponentDocs = {
  name: "enrich-column",
  whenToUse: ["Finding the same fact for many rows, such as what each company builds with.", "Sorting or tagging a list with AI, where people check the doubtful ones."],
  whenNotToUse: ["One question about the whole table. Use the ask your data block.", "Values you can work out with a formula.", "People who fill in the values themselves. Use the data grid."],
  examples: [
    { title: "Basic", description: "Press the button to fill in the column. Press its name to change what the AI looks for.", file: "examples/enrich-column/basic.tsx" },
    { title: "With values from before", description: "One is missing and one needs a look.", file: "examples/enrich-column/filled.tsx" },
  ],
  parts: [
    {
      name: "EnrichColumn",
      props: [
        { name: "label", type: "string", description: "Names the table for screen readers." },
        { name: "columns", type: "string[]", description: "The name of the first column, then of the plain ones." },
        { name: "rows", type: "EnrichRow[]", description: "{ id, name, cells, icon }. cells holds one value for each plain column." },
        { name: "title", type: "string", description: "The name of the column the AI fills in." },
        { name: "defaultPrompt", type: "string", description: "What the AI should find for each row. People can change it." },
        { name: "onFill", type: "({ row, prompt, signal }) => Promise<EnrichValue>", description: "Finds one value: { text, reason, source, isUnsure }. Throw an error with words that help when it fails." },
        { name: "defaultValues", type: "Record<string, EnrichValue>", description: "Values from before, by the id of the row." },
        { name: "onConfirm", type: "(row, value) => void", description: "Called when people said a doubtful value is right." },
        { name: "atOnce", type: "number", default: "3", description: "How many rows it works on at the same time." },
        { name: "className", type: "string", description: "For the whole block." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the buttons and links of the table." },
    { keys: "Enter or Space", action: "Opens the prompt, or presses a button." },
    { keys: "Left / Right arrow", action: "Scrolls the table when it has the focus." },
    { keys: "Escape", action: "Closes the prompt." },
  ],
  accessibility: ["It is a real table, so screen readers say the row and the column of each value.", "The result is said once, when all rows are over.", "Doubt is written in words, not only in yellow."],
  aiNotes: [
    "Save each value on your server as soon as it is found. The block keeps them only while it is open.",
    "Ask the model to say when it is not sure, and set isUnsure. A wrong value that looks sure is worse than an empty one.",
    "Always give a source when the value comes from the web.",
    "Keep atOnce low enough for the limits of your model.",
    "For thousands of rows run it in the background and pass the results as defaultValues.",
  ],
  related: ["data-table", "data-grid", "lead-list", "ask-your-data"],
};
