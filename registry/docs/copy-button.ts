import type { ComponentDocs } from "./types";

export const copyButton: ComponentDocs = {
  name: "copy-button",
  whenToUse: [
    "Text people take somewhere else: an address, an ID, a key, a link or a message.",
    "A long value in a small space. CopyValue shows both ends and copies all of it.",
  ],
  whenNotToUse: ["A block of code. The code block has its own copy button.", "Making a second version of something, such as a project. Use a button that says Duplicate."],
  examples: [
    { title: "Basic", description: "Choose what happens and press the button. When the browser blocks copying, the text is selected for people.", file: "examples/copy-button/basic.tsx" },
    { title: "Several values", description: "Press a value to copy it. A long one shows both ends.", file: "examples/copy-button/values.tsx" },
    { title: "Only an icon", file: "examples/copy-button/icon.tsx" },
  ],
  parts: [
    {
      name: "CopyButton",
      description: "A button that copies a value. It takes the same props as Button.",
      props: [
        { name: "value", type: "string", description: "The text to copy." },
        { name: "children", type: "ReactNode", description: "The words on the button. A text changes to Copied for two seconds. Without children it is only an icon." },
        { name: "aria-label", type: "string", default: '"Copy"', description: "The name of an icon-only button. Say what it copies." },
        { name: "onCopied", type: "() => void", description: "Called after the text is on the clipboard." },
        { name: "write", type: "(text: string) => Promise<void> | void", description: "Your own way to copy, such as in a desktop app. When it throws, people get the box with the text." },
        { name: "variant", type: "Button variant", default: '"secondary" or "ghost"', description: "Soft gray with words, ghost without." },
      ],
    },
    {
      name: "CopyValue",
      description: "Shows the value itself. Pressing it copies it.",
      props: [
        { name: "value", type: "string", description: "The text to copy, and to show." },
        { name: "children", type: "string", description: "Shown instead of the value, such as a key with most of it hidden." },
        { name: "end", type: "number", default: "6", description: "How many characters stay visible at the end when the value does not fit." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Copies the value. Focus stays on the button." },
    { keys: "Esc", action: "Closes the message about blocked copying and goes back to the button." },
  ],
  accessibility: [
    "Screen readers hear “Copied” once.",
    "The button never changes its size or its name for screen readers, so nothing around it moves.",
    "When the browser blocks copying, a small box opens with the text already selected.",
  ],
  aiNotes: [
    "Do not add your own copied state, toast or clipboard code. The button shows a check and Copied, tells screen readers and handles a blocked clipboard.",
    'An icon-only button says "Copy". When there is more than one on a page, give each an aria-label such as "Copy project ID".',
    "CopyValue needs a parent that can shrink. In a flex row, add min-w-0 to the element around it, or a long value pushes the row wide.",
    "Hiding a key with children is only for the eyes. The full value is still in the page, so never pass a secret the person may not see.",
    "Browsers only allow copying on https and localhost. Anywhere else, people get the box with the selected text.",
  ],
  related: ["button", "icon-morph", "code-block"],
};
