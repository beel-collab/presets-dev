import type { ComponentDocs } from "./types";

export const skeletonReveal: ComponentDocs = {
  name: "skeleton-reveal",
  whenToUse: ["A card, a profile or a row whose shape you know before the data is there.", "When you do not want to write the same layout twice, once in gray and once for real."],
  whenNotToUse: [
    "Content with a very different layout than its gray shapes, such as a chart or a table. Use SkeletonSwap from skeleton.",
    "A fallback for Suspense. Use Skeleton and SkeletonText from skeleton.",
    "Saving, sending or checking something. Use a spinner.",
  ],
  examples: [
    { title: "A template", description: "Each gray shape takes the size of what comes in its place.", file: "examples/skeleton-reveal/basic.tsx" },
    { title: "Comments", description: "Texts can be longer or shorter than expected.", file: "examples/skeleton-reveal/comments.tsx" },
  ],
  parts: [
    {
      name: "SkeletonReveal",
      description: "The box around the layout.",
      props: [
        { name: "loading", type: "boolean", description: "Whether the content is still on its way." },
        { name: "label", type: "string", default: '"Loading"', description: "What screen readers say while it loads." },
      ],
    },
    {
      name: "SkeletonPiece",
      description: "One part of the content, such as a picture, a text or a button. Everything outside the pieces always shows.",
      props: [
        { name: "shape", type: "string", description: 'Classes for the gray shape, such as "size-14 rounded-full". With lines, only the width, such as "w-32".' },
        { name: "lines", type: "number", description: "For text: how many lines to expect. The last of many is shorter." },
        { name: "className", type: "string", description: "Classes for both states. Put the text size here, so the gray lines are as high as the text." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "Screen readers skip the shapes and hear the label instead.",
    "The box is marked as busy until the content is there.",
    "With reduced motion the content replaces the shapes at once.",
  ],
  aiNotes: [
    "Put paddings, gaps and borders around the pieces, and the text size on the piece. Then both states have the same layout.",
    "React reads the children while it loads. Write project?.name, not project.name.",
    "Use lines for text and shape for everything else. Do not guess the height of text.",
    "A piece can hold one thing. Give a picture, a title and a button a piece each.",
    "Give each request its own SkeletonReveal, so one slow part does not hold back the others.",
  ],
  related: ["skeleton", "spinner", "empty-state"],
};
