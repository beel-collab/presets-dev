import type { ComponentDocs } from "./types";

export const expandableText: ComponentDocs = {
  name: "expandable-text",
  whenToUse: ["Text of any length that other people write, such as reviews and descriptions.", "Details that only some readers want, under a short start."],
  whenNotToUse: [
    "Text people must read, such as a warning. Show all of it.",
    "Several parts with a title each. Use an accordion.",
    "One line in a table or a list. Cut it off with truncate.",
  ],
  examples: [
    { title: "Reviews", description: "The short one has no button, because nothing is hidden.", file: "examples/expandable-text/reviews.tsx" },
    { title: "With a list and your own words", file: "examples/expandable-text/release.tsx" },
  ],
  parts: [
    {
      name: "ExpandableText",
      description: "The text and its button.",
      props: [
        { name: "lines", type: "number", default: "4", description: "How many lines show at first. Text with only one line more shows in full." },
        { name: "moreLabel", type: "string", default: '"Read more"', description: "The button while the text is cut." },
        { name: "lessLabel", type: "string", default: '"Show less"', description: "The button while the text is open." },
        { name: "about", type: "string", description: "What the text is about. Screen readers hear it after the label." },
        { name: "defaultOpen", type: "boolean", default: "false", description: "Starts open." },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when it opens or closes." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Opens or closes the text from its button." },
    { keys: "Tab", action: "A link in the hidden part opens the text when it gets focus." },
  ],
  accessibility: [
    "Screen readers can read the whole text at any time.",
    "The browser’s own search finds words in the hidden part, and the text opens to show them.",
    "The button says whether the text is open, and keeps the focus.",
  ],
  aiNotes: [
    "Pass the whole text. Do not cut the string yourself.",
    "With several on one page, give each one about, such as the name of the review’s writer.",
    "Set the text size and color with className on ExpandableText, not on a child. The height of a line is read from there.",
    "Children can be paragraphs, lists and links. Leave out images and boxes, because the cut is counted in lines of text.",
    "The button only shows after the browser has measured the text. Without JavaScript the text stays cut.",
  ],
  related: ["accordion", "scroll-area", "card"],
};
