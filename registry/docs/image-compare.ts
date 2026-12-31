import type { ComponentDocs } from "./types";

export const imageCompare: ComponentDocs = {
  name: "image-compare",
  whenToUse: ["Two pictures of the same thing from the same spot, such as a photo before and after editing, or a street then and now.", "Checking what changed between two versions of a design or a small and a large file."],
  whenNotToUse: ["Pictures taken from different spots. Put them side by side.", "More than two pictures. Use carousel or photo-viewer.", "Changes in text or code. Use code-diff."],
  examples: [
    { title: "Corrected light", description: "Drag the line, press anywhere on the picture, or use the arrow keys.", file: "examples/image-compare/basic.tsx" },
    { title: "With buttons of your own", description: "The place of the line comes from outside, so buttons can show one picture whole.", file: "examples/image-compare/quality.tsx" },
    { title: "One above the other", description: "For wide pictures, where up and down shows more.", file: "examples/image-compare/vertical.tsx" },
  ],
  parts: [
    {
      name: "ImageCompare",
      props: [
        { name: "before", type: "ReactNode", description: "The picture on the left, or on top. Usually an img, or the image part of your framework." },
        { name: "after", type: "ReactNode", description: "The picture on the right, or below. Without an aspect class it gives the piece its shape." },
        { name: "beforeLabel / afterLabel", type: "string", default: '"Before" / "After"', description: "The small words on each picture. An empty text leaves them out." },
        { name: "defaultValue", type: "number", default: "50", description: "How much of the first picture shows at first, from 0 to 100." },
        { name: "value", type: "number", description: "The same, when you control it." },
        { name: "onValueChange", type: "(value: number) => void", description: "Called on every move, also many times during a drag. The number is not rounded." },
        { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "vertical puts one picture above the other." },
        { name: "label", type: "string", default: '"Before and after"', description: "What people compare. Screen readers say it as the name of the line." },
      ],
    },
  ],
  keyboard: [
    { keys: "Arrow keys", action: "Move the line a little." },
    { keys: "Page Up / Page Down", action: "Move it further." },
    { keys: "Home / End", action: "Show only one of the two pictures." },
  ],
  accessibility: [
    "The line is a real slider with a name. It says how much of each picture shows.",
    "Both pictures keep their own alt text.",
    "A finger that moves up or down on the picture still scrolls the page.",
    "With reduced motion the line does not glide to a press, it is there at once.",
  ],
  aiNotes: [
    "Both pictures need the same size and the same spot. Crop them the same way, or they do not line up.",
    "Give it an aspect class, such as aspect-video. Then the place has its shape before the pictures arrive.",
    "Write two alt texts that say how the pictures differ, not the same one twice.",
    "Pass the img itself as before and after. An img inside another element does not fill the place by itself.",
    "Do not put links or buttons inside the pictures. A press there moves the line.",
    "Before is always on the left, also in languages from right to left.",
  ],
  related: ["image-zoom", "photo-viewer", "slider", "code-diff"],
};
