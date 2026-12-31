import type { ComponentDocs } from "./types";

export const waffleChart: ComponentDocs = {
  name: "waffle-chart",
  whenToUse: [
    "Showing what part of a whole something is, when people should be able to count it.",
    "Saying \"23 of 100 people\" with a picture.",
    "Two to six parts that add up to a whole.",
  ],
  whenNotToUse: [
    "Many small parts under 1%. They get no square of their own. Use a bar chart.",
    "Shares that change over time. Use a stacked area chart.",
    "Little room. Use the split bar of the donut chart.",
  ],
  examples: [
    { title: "Pull requests", description: "One square is one percent, and one row is ten. Point at a color to see only that part.", file: "examples/waffle-chart/basic.tsx" },
    { title: "People", file: "examples/waffle-chart/people.tsx" },
    { title: "A whole that is not full yet", description: "With total, what is left stays gray.", file: "examples/waffle-chart/goal.tsx" },
  ],
  parts: [
    {
      name: "WaffleChart",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "data", type: "{ label, value }[]", description: "The parts, in the order to draw them. Give the real amounts, the chart works out the shares." },
        { name: "total", type: "number", description: "The whole, when the parts do not fill it." },
        { name: "names", type: "{ rest, total }", default: "{ rest: \"Left\", total: \"Total\" }", description: "The words for what is left and for the whole." },
        { name: "shape", type: "\"square\" | \"person\"", default: "\"square\"", description: "What one of the hundred looks like." },
        { name: "columns", type: "10 | 20 | 25", default: "10", description: "How many stand in one row. With 20 or 25 the names stand below." },
        { name: "amounts", type: "boolean", default: "true", description: "Writes the amount beside the share." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the amounts, such as { style: \"currency\", currency: \"USD\" }." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chart." },
    { keys: "Arrow keys", action: "Moves to the part before or after." },
    { keys: "Home / End", action: "Moves to the first or last part." },
    { keys: "Esc", action: "Shows all parts again." },
  ],
  accessibility: [
    "Screen readers say the name, the share and the amount of each part. All numbers are also in a hidden table.",
    "The names stand in the same order as the squares, so people who do not see the colors can follow them.",
  ],
  aiNotes: [
    "Pass the amounts, not rounded percents. The shares are rounded so that they always add up to 100.",
    "There are always a hundred pieces. One is one percent, not one person or one dollar of your data.",
    "Give at most six parts. After that the colors repeat, so add the small ones up as \"Other\" first.",
    "Without total, the parts are the whole. For one part only, always give total, or all hundred are filled.",
    "Its size comes from its width. Do not set a height.",
  ],
  related: ["donut-chart", "progress", "bar-chart", "treemap"],
};
