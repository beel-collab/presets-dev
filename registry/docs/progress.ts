import type { ComponentDocs } from "./types";

export const progress: ComponentDocs = {
  name: "progress",
  whenToUse: ["Work that takes more than a few seconds, such as an upload or an import.", "Work with a known amount, so people can see how far it is."],
  whenNotToUse: [
    "Short work with no known amount. Use a spinner.",
    "How much of an allowance is used. Use a usage meter.",
    "Where someone is in a flow with steps. Use a stepper.",
    "Content that is loading into the page. Use a skeleton.",
  ],
  examples: [
    { title: "Uploads", description: "One is done, one can go on, one has failed.", file: "examples/progress/basic.tsx" },
    { title: "Ring", description: "Starts with an unknown amount, then counts, then ends in a check.", file: "examples/progress/ring.tsx" },
    { title: "Unknown amount", file: "examples/progress/unknown.tsx" },
  ],
  parts: [
    {
      name: "Progress",
      props: [
        { name: "value", type: "number | null", description: "How much is done. Use null while you do not know how much there is." },
        { name: "max", type: "number", default: "100", description: "The value that means it is done." },
        { name: "label", type: "ReactNode", description: "What is being done. Without it, pass aria-label." },
        { name: "valueText", type: "string", description: "Text for the amount, such as \"12 of 48 files\". A percentage without it." },
        { name: "description", type: "ReactNode", description: "One more line, such as the time that is left. It goes away at the end." },
        { name: "done", type: "string", default: '"Done"', description: "Takes the place of the amount at the end." },
        { name: "error", type: "ReactNode", description: "Why it stopped. The bar turns red and stays where it was." },
        { name: "shape", type: '"bar" | "ring"', default: '"bar"', description: "How it looks." },
        { name: "size", type: "number", default: "44", description: "Width of the ring in pixels." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for the percentage." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "A progress bar with its label and the same words people see for the amount.",
    "Screen readers hear the end and an error once. They do not hear every step.",
  ],
  aiNotes: [
    "Pass the real amount. Do not fake progress with a timer: use null when you do not know it.",
    "It never moves back. A lower value is ignored, unless it is 0 or null, which start it over. For a new task in the same place, change the key.",
    "It is done when value reaches max. Do not swap it for your own check.",
    "Without a visible label it needs an aria-label.",
    "Pass error to stop it, and put the button to try again next to it.",
    "An unknown amount keeps moving until value is a number. Remove it or pass a value when the work ends.",
  ],
  related: ["spinner", "skeleton", "usage-meter", "stepper"],
};
