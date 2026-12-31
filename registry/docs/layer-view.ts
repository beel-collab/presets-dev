import type { ComponentDocs } from "./types";

export const layerView: ComponentDocs = {
  name: "layer-view",
  fullPage: true,
  whenToUse: ["A landing page, to show what is in one screen of your product.", "A screen with three to six parts that lie on each other."],
  whenNotToUse: ["Steps one after the other. Use scroll-showcase.", "Features that are not on one screen. Use features.", "Inside an app. People there want the screen itself."],
  examples: [{ title: "A conference app", description: "Scroll down. The screen lies back, comes apart, shows each layer, and closes again.", file: "examples/layer-view/basic.tsx" }],
  parts: [
    {
      name: "LayerView",
      props: [
        { name: "title", type: "string", description: "The heading. It stays in view while the screen comes apart." },
        { name: "text", type: "ReactNode", description: "One sentence below the heading." },
        { name: "layers", type: "{ title: string; text: string; picture: ReactNode }[]", description: "Three to six layers, the top one first. Each has a name, one line of text, and what is on it. The last one is the phone or the page itself." },
        { name: "before", type: "string", default: '"Scroll to look inside"', description: "Shown before the screen comes apart." },
        { name: "after", type: "string", default: '"All together again"', description: "Shown when it is closed again." },
        { name: "width", type: "number", default: "18", description: "The width of the screen, in rem." },
        { name: "height", type: "number", default: "37", description: "The height of the screen, in rem." },
        { name: "corners", type: "number", default: "2.9", description: "How round the corners of the screen are, in rem." },
      ],
    },
  ],
  keyboard: [{ keys: "Space, Page down, arrow keys", action: "Scroll the page, and the screen follows." }],
  accessibility: [
    "The names and lines of all layers are a normal list, in reading order. The pictures are hidden from screen readers and take no focus.",
    "The page scrolls as usual. Nothing holds it back.",
    "With reduced motion, without scripts and on paper, the screen is apart from the start and all lines are there.",
  ],
  aiNotes: [
    "Build the pictures from HTML with your own colors, not from screenshots. Every layer has the same size, and its parts sit where they are on the real screen. Together they must look like the finished screen, because people see that first.",
    "Only the last layer has a background. The others are empty around their parts, or they hide what is below.",
    "Put the top layer first. Many people expect it the other way round.",
    "Pictures cannot be pressed. Use div and span in them, not buttons, links or headings.",
    "The block is several screens high and sticks while people scroll. Do not put it in a parent with overflow hidden or auto. Use overflow-clip.",
    "Under a sticky site header, set the CSS variable --header-height on a parent.",
  ],
  related: ["scroll-showcase", "features", "hero", "story-stage"],
};
