import type { ComponentDocs } from "./types";

export const documentReader: ComponentDocs = {
  name: "document-reader",
  whenToUse: [
    "An AI took values from an invoice, a lease, a form or a passport, and a person has to check them.",
    "When people must see where in the page a value comes from, before it is saved.",
  ],
  whenNotToUse: [
    "Questions about a page, or changes in its text. Use ai-side-panel.",
    "A form that people fill in themselves. Use field.",
    "Changes in code that a person has to approve. Use code-review.",
    "A table with many rows from a file, such as a list of customers. Use import-wizard.",
  ],
  examples: [
    {
      title: "Document reader",
      description: "Press “Check next” and go through the three values. The stain hides a digit, and the sum below shows which reading is right.",
      file: "examples/document-reader/basic.tsx",
    },
  ],
  parts: [
    {
      name: "DocumentReader",
      props: [
        { name: "title", type: "string", description: "What the document is." },
        { name: "values", type: "DocumentValue[]", description: "What the AI read, in the order of the document. Leave it out while it is still reading." },
        { name: "sums", type: "DocumentSum[]", default: "[]", description: 'Amounts that have to add up, such as { parts: ["net", "tax"], total: "total" }.' },
        { name: "children", type: "ReactNode", description: "The document: one or more DocumentPage, with a Spot at the place of each value." },
        { name: "onSave", type: "(values: DocumentValue[]) => Promise<unknown>", description: "Saves all values. isChecked says that a person looked at it, before is what the AI had read. Throw when it did not work." },
        { name: "reading", type: "boolean", default: "false", description: "The AI is still reading. The document already shows." },
        { name: "onRetry", type: "() => void", description: "Pass it only when reading did not work. It adds a “Try again” button." },
        { name: "currency", type: "string", default: '"USD"', description: "Three letters. It also decides how many decimals there are." },
        { name: "locale", type: "string", default: '"en-US"', description: "How amounts and days are written." },
        { name: "className", type: "string", description: "Changes the outer box. On a wide screen it is 46rem high." },
      ],
    },
    {
      name: "DocumentValue",
      description: "One value. Data, not a component.",
      props: [
        { name: "id, label, group", type: "string", description: "Values with the same group stand together under its name." },
        { name: "kind, value", type: '"text" | "date" | "amount"', description: 'Text, a day such as "2026-12-15", or an amount in cents. null means that there is none.' },
        { name: "isUnsure, note", type: "boolean, string", description: "A person has to look at it, and why." },
        { name: "options", type: "RawValue[]", description: "All ways to read it, the value itself too. One press takes one. With a sum, the one that fits says “adds up”." },
      ],
    },
    {
      name: "Spot",
      description: "The place of a value in the page. Put the words inside, or give it a box over a picture.",
      props: [
        { name: "value", type: "string", description: "The id of the value. The same value can have only one Spot." },
        { name: "box", type: "[left, top, width, height]", description: "For a scanned page: in percent of the page." },
        { name: "className", type: "string", description: "Changes the look of the words." },
      ],
    },
    { name: "DocumentPage", description: "One sheet of paper, 560 pixels wide. The block makes it larger or smaller as a whole." },
  ],
  keyboard: [
    { keys: "Tab", action: "Goes to the document, the zoom buttons, the values and the button at the end." },
    { keys: "Arrow keys", action: "In the document: scroll." },
    { keys: "Enter or Space", action: "On a value: opens it and moves the document to its place. On an answer: takes it and goes to the next value to check." },
    { keys: "Esc", action: "Stops a change." },
  ],
  accessibility: [
    "After an answer the focus is on the next value to check, and after the last one on Save.",
    "What was taken and how many are left is read out, and also when the amounts add up or not.",
    "The places in the page can be pressed, but Tab skips them, because the list does the same.",
    "What needs a look has a warning sign with a name, not only a color.",
    "On phones the document stays at the top, and nothing opens the keyboard by itself.",
    "With reduced motion the document jumps to the place at once.",
  ],
  aiNotes: [
    "For a PDF or a scan: put a picture of each page in a DocumentPage, with an alt text, and one <Spot value=\"total\" box={[62, 71, 14, 2.4]} /> for each value. Your reading service gives the boxes. Turn them into percent of the page.",
    "Put isUnsure on values with a low score, on values that are not printed but worked out, and on sums that do not add up. Say why in note, in one sentence a person can check with their eyes.",
    "Do not mark everything as sure, and do not show the score as a percentage. People cannot do anything with 87%.",
    "Amounts are whole cents. 1331.00 is 133100, and for yen it is the number itself.",
    "Check the values again on your server. Never pay or book something only because the AI read it.",
    "before keeps what the AI had read. Save it, to see where your AI is often wrong.",
    "When you pass values with another content, the check starts again. The same content in a new array changes nothing.",
    "The document sticks to the top on phones. A parent with overflow hidden stops that. Under a sticky site header, set the CSS variable --header-height to the height of that header.",
  ],
  related: ["ai-side-panel", "import-wizard", "approval-queue", "field", "knowledge-base"],
};
