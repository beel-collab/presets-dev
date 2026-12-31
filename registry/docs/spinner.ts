import type { ComponentDocs } from "./types";

export const spinner: ComponentDocs = {
  name: "spinner",
  whenToUse: ["Short work with no known length, such as checking an address or saving a change.", "Work that ends well or badly in the same place, so people see the answer where they waited."],
  whenNotToUse: [
    "A button that is working. Use loading on the Button.",
    "Content that is loading into the page. Use a skeleton.",
    "Long work with a known amount. Use a progress bar.",
    "A large one in the middle of a page. Use shape-loader, or dot-loader when a percentage comes later.",
  ],
  examples: [
    { title: "Steps", description: "One step after the other, with a check when it is done.", file: "examples/spinner/basic.tsx" },
    { title: "Three styles", description: "Each one turns into a check or a cross with its own lines.", file: "examples/spinner/styles.tsx" },
    { title: "In a list", description: "Idle keeps the space, so the text does not move.", file: "examples/spinner/in-text.tsx" },
  ],
  parts: [
    {
      name: "Spinner",
      props: [
        { name: "status", type: '"idle" | "working" | "done" | "error"', default: '"working"', description: "Idle keeps the space and shows nothing." },
        { name: "variant", type: '"ring" | "dots" | "bars"', default: '"ring"', description: "How it looks." },
        { name: "delay", type: "number", default: "300", description: "Milliseconds before it shows, so fast work shows nothing." },
        { name: "labels", type: "{ working?, done?, error? }", default: '{ working: "Loading", done: "Done", error: "Failed" }', description: "What screen readers say." },
        { name: "className", type: "string", description: "Set the size here, such as size-4. It starts at size-5." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "Screen readers hear the label when the status changes.",
    "With reduced motion the ring turns slowly, and the check or cross shows at once.",
  ],
  aiNotes: [
    "Keep one Spinner and change its status. Do not swap it for your own check icon, the lines would not move into place.",
    "Say what it is doing in labels, such as { working: \"Saving\" }, unless the text next to it says so.",
    "Keep delay. Set it to 0 only when the work is always slow.",
    "It stays a check until you set status to idle or working again.",
    "When it fails, also say why in words next to it.",
  ],
  related: ["dot-loader", "shape-loader", "progress", "skeleton", "button", "status-dot"],
};
