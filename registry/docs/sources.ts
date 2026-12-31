import type { ComponentDocs } from "./types";

export const sources: ComponentDocs = {
  name: "sources",
  whenToUse: ["Showing where an answer comes from, so people can check it.", "Text you wrote yourself with a few sources."],
  whenNotToUse: ["A normal link in a sentence. Use a link.", "A preview of a person or page behind a link. Use a hover card."],
  examples: [
    { title: "Basic", description: "Point at a number or a card. Its partner lights up.", file: "examples/sources/basic.tsx" },
    { title: "Only in the text", description: "The marks also work without markdown and without the list.", file: "examples/sources/in-text.tsx" },
  ],
  parts: [
    {
      name: "Sources",
      description: "Goes around the answer and the list. It adds no element of its own.",
      props: [{ name: "sources", type: "{ url, title, site?, text? }[]", description: "In the order of their numbers. The first is 1." }],
    },
    {
      name: "SourceMark",
      description: "The number in the text.",
      props: [{ name: "number", type: "number", description: "Which source it is, starting at 1." }],
    },
    { name: "renderSource", description: "Give it to the renderSource prop of Markdown. It turns [1] into a SourceMark." },
    {
      name: "SourceList",
      description: "The cards. Shows nothing while there are no sources.",
      props: [{ name: "loading", type: "boolean", default: "false", description: "More sources are on their way." }],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the numbers and cards. A number with focus shows its source." },
    { keys: "Enter", action: "Opens the source in a new tab." },
    { keys: "Esc", action: "Closes the card over a number." },
  ],
  accessibility: [
    "Screen readers hear the title of the source for each number, not only the number.",
    "The card over a number says nothing that is not also behind the link.",
    "On touch screens a number opens its source at once. The cards under the answer show the titles.",
  ],
  aiNotes: [
    "Ask the model to write marks as [1], [2] and so on, and pass sources in that same order.",
    "Pass renderSource from this file to Markdown. Without it [1] stays as plain text.",
    "Add sources only at the end of the list while an answer arrives. A changed order gives marks the wrong source.",
    "A mark whose source has not arrived shows as a plain number. Check that every number has a source when the answer is done.",
    "Only http and https addresses become links. Do not show a source the model made up: use the addresses from your search.",
    "Put your own Tailwind gap between the answer and the list. Sources adds no element.",
  ],
  related: ["markdown", "message", "hover-card", "knowledge-base"],
};
