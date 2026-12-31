import type { ComponentDocs } from "./types";

export const shapeLoader: ComponentDocs = {
  name: "shape-loader",
  whenToUse: ["A moment where people only wait for one answer, such as paying, booking or signing in.", "Work that ends well or badly in the same place, large enough to look at."],
  whenNotToUse: [
    "Small places, such as next to a field or in a list. Use a spinner.",
    "Work with a known amount. Use a progress bar or a dot loader.",
    "Content that is loading into the page. Use a skeleton.",
  ],
  examples: [
    { title: "Building an app", description: "Switch between loading, done, empty and error to see the shape settle.", file: "examples/shape-loader/basic.tsx" },
    { title: "Sizes and colors", description: "The main color from the start. A text class gives it another color.", file: "examples/shape-loader/sizes.tsx" },
  ],
  parts: [
    {
      name: "ShapeLoader",
      props: [
        { name: "status", type: '"idle" | "working" | "done" | "error"', default: '"working"', description: "Idle keeps the space and shows nothing." },
        { name: "delay", type: "number", default: "300", description: "Milliseconds before it shows, so fast work shows nothing." },
        { name: "labels", type: "{ working?, done?, error? }", default: '{ working: "Loading", done: "Done", error: "Failed" }', description: "What screen readers say." },
        { name: "className", type: "string", description: "Its size and color, such as size-20 text-chart-1. It starts at size-12 and in the main color." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "Screen readers hear the label when the status changes.",
    "Done has a check and failed has a cross, so color alone never says it.",
    "With reduced motion it is a circle that fades in and out slowly, and the sign shows at once.",
  ],
  aiNotes: [
    "Keep one ShapeLoader and change its status. A new element, or a new key, has no shape to come from.",
    "Use one on a page. For many things at once, use a spinner in each row.",
    "Do not make it smaller than size-6. The shapes all look like a dot there.",
    "Set the color with a text class, such as text-chart-1. Done is always green and failed is always red.",
    "When it fails, also say why in words, and offer a way to go on.",
    "When the work finds nothing, that is not a failure. Use done, and say it in labels.done and in the words below.",
  ],
  related: ["spinner", "dot-loader", "progress", "action-button"],
};
