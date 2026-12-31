import type { ComponentDocs } from "./types";

export const textShimmer: ComponentDocs = {
  name: "text-shimmer",
  whenToUse: ["A few words that say what is happening while people wait.", "Work of unknown length, such as an agent that thinks or searches."],
  whenNotToUse: [
    "Decoration. The light means that something works right now.",
    "One thing an agent does, with its time and result. Use a tool call.",
    "A button that waits. Use loading on the button.",
  ],
  examples: [
    { title: "Basic", description: "A blue light moves over the words. It stops when the work is done.", file: "examples/text-shimmer/basic.tsx" },
    { title: "Large text", file: "examples/text-shimmer/heading.tsx" },
  ],
  parts: [
    {
      name: "TextShimmer",
      description: "A span around the words. It also takes all props of a span.",
      props: [
        { name: "active", type: "boolean", default: "true", description: "Whether the light moves. Turn it off when the work is done." },
        { name: "duration", type: "number", description: "Seconds between two passes. Longer text gets more time by default." },
        { name: "className", type: "string", description: "Set the text color here. The light is always blue, from the token info." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "It is normal text. Screen readers, search and copy work as usual.",
    "The words and the blue light both have enough contrast, so the text stays readable at every moment.",
    "With reduced motion, and in high contrast modes, the text stands still.",
  ],
  aiNotes: [
    "Always connect active to real work. Never leave it moving after the work ends.",
    "Change the words too when the work ends, such as Searching to Searched.",
    "It does not announce anything. Put role=\"status\" on the element around it when the change matters.",
    "Do not give it a blue text color. The light would have the same color as the words.",
    "One or two at a time is enough. Do not put it on every line of a list.",
  ],
  related: ["tool-call", "agent-status"],
};
