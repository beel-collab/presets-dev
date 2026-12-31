import type { ComponentDocs } from "./types";

export const inlineEdit: ComponentDocs = {
  name: "inline-edit",
  whenToUse: ["A name, a title or a short text that people read often and change now and then.", "The details of one thing, such as a project or a customer, where a form would be too much."],
  whenNotToUse: [
    "Several fields people fill in together. Use a form with fields and one button.",
    "Text people format, with headings and lists. Use the text editor.",
    "Numbers people change all the time. Use a number field.",
    "Rows and columns of values. Use the data grid.",
  ],
  examples: [
    { title: "Basic", description: "The small pen says what can be changed. Press any text, and the cursor starts where you pressed.", file: "examples/inline-edit/basic.tsx" },
    { title: "When saving fails", description: "The new text stays, with a way to try again.", file: "examples/inline-edit/failed.tsx" },
  ],
  parts: [
    {
      name: "InlineEdit",
      description: "It takes the font of the element around it, so put it inside your heading or paragraph.",
      props: [
        { name: "label", type: "string", description: "What the text is, such as “Project name”. Screen readers say it, and errors use it." },
        { name: "value", type: "string", description: "The saved text, when you control it." },
        { name: "defaultValue", type: "string", default: '""', description: "The text at the start." },
        { name: "onSave", type: "(value: string) => unknown", description: "Saves the new text. It shows at once. When the promise it returns fails, people can try again or undo." },
        { name: "validate", type: "(value: string) => string | undefined", description: "Returns what is wrong with the text, or nothing." },
        { name: "placeholder", type: "string", description: "Shown while there is no text. With it, people can also save an empty text." },
        { name: "multiline", type: "boolean", default: "false", description: "Enter starts a new line, and Command or Control with Enter saves." },
        { name: "disabled", type: "boolean", default: "false", description: "Shows only the text." },
        { name: "className", type: "string", description: "For the element around the text and its messages." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "On the text: starts editing with everything selected." },
    { keys: "Enter", action: "While editing: saves. With multiline it starts a new line." },
    { keys: "⌘ Enter or Ctrl Enter", action: "Saves, also with multiline." },
    { keys: "Esc", action: "Brings the old text back." },
    { keys: "Tab", action: "Saves and moves on." },
  ],
  accessibility: [
    "The text is a button with a hint that says what it edits. In a heading it still reads as the heading.",
    "Focus goes back to the text after Enter and Esc.",
    "Errors are announced, and saving is announced when it is done.",
  ],
  aiNotes: [
    "Leaving the field saves. Do not add a Save button beside it.",
    "Return the promise from onSave, or it counts as saved at once and a failure is never shown.",
    "With value, set the new text before the promise from onSave ends. Otherwise the old text comes back.",
    "On iPhones the page zooms in when the text is smaller than 16px. Give small text text-base sm:text-sm.",
    "It has no form field name. Use an input in a form.",
  ],
  related: ["input", "text-editor", "data-grid", "field"],
};
