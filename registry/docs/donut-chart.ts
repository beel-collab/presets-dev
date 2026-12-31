import type { ComponentDocs } from "./types";

const props = [
  { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
  { name: "data", type: "{ label, value }[]", description: "The parts, in the order to draw them. Parts of zero or less are left out." },
  { name: "most", type: "number", default: "6", description: "The most parts to draw. With more, the smallest ones are added up as one last part." },
  { name: "names", type: "{ other, total }", default: "{ other: \"Other\", total: \"Total\" }", description: "The words for the added up parts and for the whole." },
  { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the amounts, such as { style: \"currency\", currency: \"USD\" }." },
  { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
];

export const donutChart: ComponentDocs = {
  name: "donut-chart",
  whenToUse: ["Showing what a whole is made of, such as costs by kind, with two to six parts.", "The split bar does the same in little height. It is also a piece of its own, with a larger size."],
  whenNotToUse: [
    "Comparing parts that are close to each other. Use a bar chart.",
    "Parts of a whole that change over time. Use an area chart with stacked.",
    "Numbers that do not add up to one whole.",
  ],
  examples: [
    { title: "Costs by kind", description: "Every part has its name, share and amount beside it. The smallest three are added up as Other. Point at a part to read it in the middle.", file: "examples/donut-chart/costs.tsx" },
    { title: "In little room", description: "The names move from around the ring to a list.", file: "examples/donut-chart/small.tsx" },
    { title: "Split bar", description: "A whole in one thin line, with its parts below.", file: "examples/donut-chart/bar.tsx" },
  ],
  parts: [
    { name: "DonutChart", props },
    { name: "SplitBar", description: "Takes the same props. The names stand below the bar.", props },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chart and reads the first part." },
    { keys: "Arrow keys", action: "Move to the part before or after." },
    { keys: "Home / End", action: "Moves to the first or last part." },
    { keys: "Esc", action: "Shows the total again." },
  ],
  accessibility: [
    "Screen readers say each part with its amount and share as people move through the chart. All of it is also in a hidden table.",
    "Parts differ by color, with gaps between them, and each one has its name beside it.",
    "The percents always add up to 100. A very small part reads \"<1%\", not \"0%\".",
  ],
  aiNotes: [
    "Do not install a chart package for this.",
    "Pass the amounts, not the percents. The chart works out the shares.",
    "Pass all parts and let most add up the small ones. Do not add your own \"Other\" on top of that.",
    "Sort from large to small, except when the parts have an order of their own, such as answers from happy to unhappy.",
    "Do not use it to show progress to a goal. Use a gauge.",
    "Give it a visible title and use the same words in label.",
  ],
  related: ["split-bar", "bar-chart", "area-chart", "gauge", "treemap"],
};
