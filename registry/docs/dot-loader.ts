import type { ComponentDocs } from "./types";

export const dotLoader: ComponentDocs = {
  name: "dot-loader",
  whenToUse: ["Work that takes a while and has a place of its own, such as a row in a list of uploads or an agent at work.", "Work that starts without a known length and shows a percentage later, in the same place."],
  whenNotToUse: [
    "Small places, such as inside a line of text or a button. Use a spinner, or loading on the Button.",
    "Content that is loading into the page. Use a skeleton.",
    "One long task where the exact amount matters. Use a progress bar.",
  ],
  examples: [
    { title: "One place", description: "Loading, done, empty and failed. The dots draw each sign.", file: "examples/dot-loader/basic.tsx" },
    { title: "Four files", description: "Working, a known amount, done and failed.", file: "examples/dot-loader/files.tsx" },
    { title: "Seven patterns", description: "Change the status to see the dots draw the sign.", file: "examples/dot-loader/patterns.tsx" },
  ],
  parts: [
    {
      name: "DotLoader",
      props: [
        { name: "status", type: '"working" | "done" | "empty" | "error"', default: '"working"', description: "Done draws a check with the dots, empty a short line, error a cross." },
        { name: "value", type: "number", description: "How far the work is, from 0 to 100. The dots fill from the bottom. Leave it out when nobody knows." },
        { name: "pattern", type: '"wave" | "ripple" | "orbit" | "spiral" | "snake" | "rain" | "twinkle"', default: '"wave"', description: "How the dots move while there is no value." },
        { name: "labels", type: "{ working?, done?, empty?, error? }", default: '{ working: "Loading", done: "Done", empty: "Nothing there", error: "Failed" }', description: "What screen readers say." },
        { name: "className", type: "string", description: "Set the size here, such as size-16. It starts at size-10. The dots take the text color." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "Screen readers hear the label when the status changes. With a value it is also a progress bar.",
    "Done, empty and failed have different signs, not only different colors.",
    "With reduced motion the dots change slowly and the sign shows at once.",
  ],
  aiNotes: [
    "Keep one DotLoader and change its status and value. Do not swap it for your own check icon, the dots draw it.",
    "Do not make it smaller than size-6. The dots run together. Use a spinner there.",
    "Do not guess a value. Without one it shows that work is going on, and that is honest.",
    "status wins over value. Set status to done yourself, 100 alone does not draw the check.",
    "Use one pattern in the whole product. Wave is the calmest, twinkle fits work without an order, and snake fits work that goes line by line.",
    "Empty is not an error. Say in words what was looked at, and what people can do now.",
    "When it fails, also say why in words next to it.",
  ],
  related: ["spinner", "shape-loader", "progress", "skeleton"],
};
