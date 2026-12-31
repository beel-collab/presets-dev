import type { ComponentDocs } from "./types";

export const treemap: ComponentDocs = {
  name: "treemap",
  whenToUse: ["Showing what a whole is made of when there are many parts, or parts inside parts, such as disk space by folder.", "Finding the few large parts at a glance."],
  whenNotToUse: ["Comparing parts that are close to each other. Areas are hard to compare, so use a bar chart.", "Up to about six parts without a second level. Use a donut chart or its split bar.", "Numbers below zero."],
  examples: [
    { title: "Storage", description: "Each folder shows what is in it. Press one and it grows to fill the chart. The path above leads back.", file: "examples/treemap/storage.tsx" },
    { title: "One level", description: "Without parts inside, there is nothing to press. With other numbers, the parts move to their new size.", file: "examples/treemap/flat.tsx" },
  ],
  parts: [
    {
      name: "Treemap",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "data", type: "{ label, value?, parts? }[]", description: "The parts. One with parts inside gets its size from them, and people can press it. Labels beside each other must be different." },
        { name: "wholeName", type: "string", default: "\"All\"", description: "The name of the whole, at the start of the path." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the amounts." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
        { name: "className", type: "string", description: "Set the height here. It starts at h-80. With parts inside parts, h-96 has room for more names." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the path, then to the parts." },
    { keys: "Arrow keys", action: "Move from larger to smaller parts and back." },
    { keys: "Enter or Space", action: "Goes inside a part." },
    { keys: "Esc", action: "Goes one level back up." },
    { keys: "Home / End", action: "Moves to the largest or smallest part." },
  ],
  accessibility: [
    "Every part says its name, amount and share, and if there is something inside.",
    "After going inside, the keyboard is on the largest part there. After going back, it is on the part people came from.",
    "Small parts inside a part share one box, such as \"2 more\". Press the part to see each of them. A hidden table lists all parts for screen readers.",
  ],
  aiNotes: [
    "For a part with parts inside, leave out value. It is always the sum of what is inside, and your own value would be ignored.",
    "The parts are sorted from large to small by the chart. Do not sort them first.",
    "Two levels show at once: the parts, and what is in them. Deeper levels show after a press.",
    "Parts of zero or less are left out.",
    "Shares in the number box are of the level that is open, not of everything.",
    "Which part is open is kept inside the chart. There is no prop to open one from outside.",
    "With hundreds of small parts, add the smallest ones up as \"Other\" first. They would be too small to point at.",
  ],
  related: ["donut-chart", "bar-chart", "sankey-chart", "revenue-explorer", "region-map"],
};
