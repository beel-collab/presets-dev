import type { ComponentDocs } from "./types";

export const textMorph: ComponentDocs = {
  name: "text-morph",
  whenToUse: ["A word that changes with its state, such as Follow and Following.", "The label of a button or a status that people look at while it changes."],
  whenNotToUse: ["A number that counts. Use animated-counter. For codes, times and other mixed text, use rolling-text.", "A button that waits for a task. Use action-button.", "Whole sentences or paragraphs. Change them at once."],
  examples: [
    { title: "The state of a page", description: "The three texts change together. Press the button, also halfway.", file: "examples/text-morph/basic.tsx" },
    { title: "In small buttons", description: "The button grows with its word.", file: "examples/text-morph/follow.tsx" },
    { title: "A price", file: "examples/text-morph/price.tsx" },
  ],
  parts: [
    {
      name: "TextMorph",
      props: [{ name: "children", type: "string", description: "One to four words. When they change, the letters that both texts have slide to their new place, and the others fade." }],
    },
  ],
  keyboard: [],
  accessibility: [
    "The text is always normal text, so screen readers, search and copy get the whole word. The moving letters are hidden from them.",
    "It does not announce a change. Put role=\"status\" on the element around it when people should hear it.",
    "With reduced motion the new word is there at once.",
  ],
  aiNotes: [
    "Keep the same TextMorph on the page and change its children. With a new key, or in two branches of a condition, there is nothing to change from.",
    "children is one string. Write {`${count} files`}, not {count} files.",
    "It stays on one line. Do not use it for text that has to wrap.",
    "Its width changes with the word. Give the button a fixed width when things beside it must not move.",
    "Words that share a beginning look best, such as Publish and Published. Fully different words only fade.",
  ],
  related: ["rolling-text", "action-button", "animated-counter", "icon-morph", "text-reveal"],
};
