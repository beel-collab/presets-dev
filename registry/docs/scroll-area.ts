import type { ComponentDocs } from "./types";

export const scrollArea: ComponentDocs = {
  name: "scroll-area",
  whenToUse: ["A long list inside a box of a fixed height.", "A row that is wider than its place."],
  whenNotToUse: [
    "The page itself. Let the browser scroll it.",
    "A short list that could simply be shown.",
    "A table that is only sometimes too wide. Table already scrolls on its own.",
  ],
  examples: [
    { title: "A long list", file: "examples/scroll-area/history.tsx" },
    { title: "Sideways", file: "examples/scroll-area/sideways.tsx" },
    { title: "Both ways", file: "examples/scroll-area/both.tsx" },
  ],
  parts: [
    {
      name: "ScrollArea",
      description: "The box around the content.",
      props: [
        { name: "orientation", type: '"vertical" | "horizontal" | "both"', default: '"vertical"', description: "The way it scrolls." },
        { name: "fade", type: "boolean", default: "true", description: "Fades the edges that have more behind them." },
        { name: "label", type: "string", description: "Names the area for screen readers, such as “Version history”." },
        { name: "viewportRef", type: "Ref<HTMLDivElement>", description: "The element that scrolls, to scroll it from code." },
        { name: "className", type: "string", description: "Give it a height, a max height or a width here." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the area when it has something to scroll." },
    { keys: "Arrow keys, Page Up, Page Down, Home, End", action: "Scroll it, as anywhere in the browser." },
  ],
  accessibility: [
    "It scrolls natively, so touch, wheel, keyboard and screen readers work as people expect.",
    "The scrollbars show while people scroll or point at the area. The mouse can drag them.",
  ],
  aiNotes: [
    "It needs a limit: h-72 or max-h-72 in className, or a flex parent with min-h-0. Without one it grows with its content and never scrolls.",
    "Put padding on your own element inside it, not in className, so the content runs under the fade.",
    "Set label when the area has only text, because it can then get keyboard focus itself.",
    "For a row, use orientation=\"horizontal\" and give the row w-max.",
    "Do not use it around a list with its own scrolling, such as a virtual list.",
  ],
  related: ["table", "card", "resizable-panels"],
};
