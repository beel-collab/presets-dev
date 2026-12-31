import type { ComponentDocs } from "./types";

export const markdown: ComponentDocs = {
  name: "markdown",
  whenToUse: ["Answers from an AI, also while they are still arriving.", "Notes or comments that people write in markdown."],
  whenNotToUse: [
    "Only code. Use a code block.",
    "Long articles you write yourself. Write them in JSX or MDX, so you control every part.",
    "Text that needs math, footnotes or your own HTML. It does not read those.",
  ],
  examples: [
    { title: "Basic", description: "Press the button to see the answer arrive.", file: "examples/markdown/basic.tsx" },
    { title: "Everything it reads", file: "examples/markdown/everything.tsx" },
    { title: "Text you do not trust", description: "An answer can hold anything, also things meant to harm.", file: "examples/markdown/unsafe.tsx" },
  ],
  parts: [
    {
      name: "Markdown",
      props: [
        { name: "text", type: "string", description: "The markdown. Pass all of it each time more arrives." },
        { name: "streaming", type: "boolean", default: "false", description: "The text is still arriving. Half-finished marks are hidden and new words fade in." },
        { name: "renderSource", type: "(number: number) => ReactNode", description: "Draws marks such as [2]. Without it they stay as text." },
        { name: "className", type: "string", description: "Set the text size here, such as text-sm." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through links, tables and code." },
    { keys: "Left / Right arrow", action: "Scrolls a wide table or long code that has focus." },
  ],
  accessibility: [
    "Headings, lists and tables are real elements, so screen readers can move through them.",
    "Task lists say done or not done.",
    "Nothing is read out by itself while text arrives. Chat thread does that once, at the end.",
    "The direction follows the text, so Arabic and Hebrew start on the right.",
  ],
  aiNotes: [
    "Pass the whole text so far on each update, not only the new part. Finished blocks are not drawn again.",
    "Set streaming to false when the answer ends or is stopped. Until then the last unfinished mark stays hidden.",
    "Define renderSource outside the component, or keep it the same with useCallback. A new function on each render draws every block again.",
    "It opens only http, https and mailto links. Relative links such as /docs are shown as text. Change SafeLink in the file if your answers link to your own pages.",
    "Pictures are shown as links on purpose. Loading a picture from an address the AI wrote can leak private text.",
    "A # heading becomes an h2, because the page already has an h1.",
  ],
  related: ["message", "code-block", "sources", "chat-thread", "text-editor"],
};
