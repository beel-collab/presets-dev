import type { ComponentDocs } from "./types";

export const codeDiff: ComponentDocs = {
  name: "code-diff",
  whenToUse: ["Showing what an AI agent or a person changed in a file.", "Letting people accept or reject each change before it is saved."],
  whenNotToUse: ["Code without changes. Use a code block.", "A few values, such as a price that goes up. Use ApprovalChanges from approval."],
  examples: [
    { title: "Basic", description: "Accept or reject each change. The focus moves on to the next one.", file: "examples/code-diff/basic.tsx" },
    { title: "Side by side", description: "Only to look at. A narrow place shows one column.", file: "examples/code-diff/split.tsx" },
    { title: "Any text", description: "Works for texts too, not only for code.", file: "examples/code-diff/unified.tsx" },
  ],
  parts: [
    {
      name: "CodeDiff",
      props: [
        { name: "file", type: "string", description: "The name of the file." },
        { name: "before, after", type: "string", description: "The whole old and new text. It finds the differences itself." },
        { name: "lang", type: "string", description: "The language for the colors, such as tsx, json, css, html, bash or python. By default the end of the file name." },
        { name: "defaultView", type: '"split" | "unified"', default: '"split"', description: "Side by side or one column. Places narrower than 768 pixels always show one column." },
        { name: "context", type: "number", default: "3", description: "How many unchanged lines stay around each change." },
        { name: "onReview", type: "(result: { text, left }) => void", description: "Shows the accept and reject buttons. Called after every answer with the file as it is now, and how many changes are left." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the changes and the folded lines." },
    { keys: "Enter or Space", action: "Accepts, rejects or opens. A held key answers only one change." },
  ],
  accessibility: [
    "New and old lines differ by a sign and crossed out words, not only by green and red.",
    "They are also marked as added and removed in the page, and each change has a name with its line counts.",
    "Line numbers and signs are not part of the text, so copying gives clean code.",
    "Unfolded lines take the focus. An answer moves the focus to the next change without one.",
  ],
  aiNotes: [
    "Pass the two whole files, not a patch. It has its own small diff and needs no package.",
    "It does not save anything. Use text from onReview, and wait until left is 0 or people press your own save button.",
    "Changes without an answer keep their old lines in text.",
    "Do not change before after each answer. Keep both texts the same during a review, or the answers start over.",
    "It colors the code by itself, from the end of the file name. Changed words keep one color, so they stand out. Set lang when the name has no ending it knows.",
    "Side by side breaks long lines in a place that is narrower than about 1,000 pixels. Use defaultView=\"unified\" there.",
    "It uses the line endings of before in the result, and does not show a difference in line endings.",
  ],
  related: ["code-block", "approval", "tool-call", "code-review"],
};
