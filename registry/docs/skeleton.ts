import type { ComponentDocs } from "./types";

export const skeleton: ComponentDocs = {
  name: "skeleton",
  whenToUse: ["Content that is on its way and has a known shape, such as a list, a card or a profile.", "Pages where parts arrive at different times."],
  whenNotToUse: [
    "Saving, sending or checking something. Use a spinner, or loading on the Button.",
    "Work with a known amount. Use a progress bar.",
    "Nothing came back. Use an empty state.",
    "A card or a row whose shapes should turn into the content. Use skeleton-reveal, you write the layout once.",
  ],
  examples: [
    { title: "A list", description: "The shapes have the same size as the rows, so nothing moves.", file: "examples/skeleton/basic.tsx" },
    { title: "Parts that arrive one by one", description: "All shapes share one shine, also when they start at different times.", file: "examples/skeleton/pieces.tsx" },
  ],
  parts: [
    { name: "Skeleton", description: "One gray shape.", props: [{ name: "className", type: "string", description: "Its size and corners, such as size-9 rounded-full." }] },
    {
      name: "SkeletonText",
      description: "Lines of text.",
      props: [
        { name: "lines", type: "number", default: "1", description: "How many lines the text will take. The last one is shorter." },
        { name: "className", type: "string", description: "The text size and width, such as w-40 text-sm. Lines are as high as real text." },
      ],
    },
    {
      name: "SkeletonSwap",
      description: "Shows the shapes, then the content, without a jump.",
      props: [
        { name: "loading", type: "boolean", description: "Whether the content is still on its way." },
        { name: "skeleton", type: "ReactNode", description: "The shapes to show while it loads." },
        { name: "label", type: "string", default: '"Loading"', description: "What screen readers say while it loads." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "Screen readers skip the shapes and hear the label instead.",
    "The part of the page is marked as busy until the content is there.",
    "With reduced motion the shapes stand still.",
  ],
  aiNotes: [
    "Use the same paddings, gaps and text classes in the skeleton as in the content. That is what stops the jump.",
    "Use SkeletonText for text, with the same text size class. A plain Skeleton with a guessed height makes the page move.",
    "Draw about as many rows as you expect. When the height differs, SkeletonSwap changes it smoothly.",
    "Give each request its own SkeletonSwap, so one slow part does not hold back the others.",
    "children are only shown when loading is false, but React reads them before that. Write data?.name, or pass data && <Part />.",
    "In a Suspense fallback, use Skeleton and SkeletonText alone. SkeletonSwap needs a loading value.",
    "Do not put transform or filter on a parent of the shapes for long. The shared shine then starts at that parent. On iPhones each shape shows its own shine.",
  ],
  related: ["skeleton-reveal", "spinner", "progress", "empty-state"],
};
