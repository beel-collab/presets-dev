import type { ComponentDocs } from "./types";

export const sunburstChart: ComponentDocs = {
  name: "sunburst-chart",
  whenToUse: ["A whole that splits into parts, and those again into smaller parts, such as costs by team and project.", "Two or three levels should be in view at once, and people want to go into one of them."],
  whenNotToUse: ["Only one level. Use the donut chart.", "Comparing sizes that are close, or many small parts. The treemap uses the space better, and a bar chart compares best."],
  examples: [
    { title: "Costs", description: "Press a part and it opens to the whole circle. Press the middle to go back.", file: "examples/sunburst-chart/basic.tsx" },
    { title: "Two levels", description: "Parts with nothing inside stay as they are.", file: "examples/sunburst-chart/two-levels.tsx" },
  ],
  parts: [
    {
      name: "SunburstChart",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "data", type: "{ label, value?, parts? }[]", description: "The parts, in the order to draw them. A part with parts inside needs no value, it is their sum." },
        { name: "wholeName", type: "string", default: "\"All\"", description: "The name of the whole, in the middle and at the start of the path." },
        { name: "rings", type: "1 | 2 | 3", default: "2", description: "How many levels are drawn at once. Deeper ones show after a press. A third one is thin and shows no names." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the numbers, such as { style: \"currency\", currency: \"USD\" }." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the path, the middle and the parts in the list that have something inside." },
    { keys: "Enter / Space", action: "Opens the part, or goes back from the middle." },
    { keys: "Esc", action: "Goes back one level." },
  ],
  accessibility: [
    "The list beside the circle has the same parts as real buttons with their amount and share, so nobody has to hit a thin ring.",
    "A new level is announced with its name, its amount and how many parts it has.",
    "All levels are also in a hidden table.",
  ],
  aiNotes: [
    "For a part with parts inside, leave out value. It is always the sum of what is inside, and your own value would be ignored.",
    "The chart keeps your order. Sort from large to small first, and keep the same order when the numbers change, so the parts do not jump.",
    "Two parts beside each other need different labels. The same label in another part is fine.",
    "Shares are of the level that is open, not of everything.",
    "Names are drawn only where they fit. The list and the middle have all of them, so do not shorten the names.",
    "It takes the same data as the treemap, so you can switch between them.",
  ],
  related: ["treemap", "donut-chart", "sankey-chart", "revenue-explorer"],
};
