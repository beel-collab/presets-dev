import type { ComponentDocs } from "./types";

export const beeswarmChart: ComponentDocs = {
  name: "beeswarm-chart",
  whenToUse: [
    "Showing every single one along a scale, such as each ticket by its waiting time.",
    "Comparing the spread of a few groups, where an average would hide the odd ones.",
  ],
  whenNotToUse: [
    "More than about 600 items. Use a histogram, which counts them.",
    "Two numbers for each item. Use a scatter chart.",
    "Only the total or the average matters. Use a bar chart.",
  ],
  examples: [
    { title: "Support tickets", description: "Each dot is one ticket. By plan, every group gets a row and its middle value.", file: "examples/beeswarm-chart/basic.tsx" },
    { title: "From very small to very large", description: "With log, quick and slow queries fit on one scale.", file: "examples/beeswarm-chart/wide.tsx" },
    { title: "Only a few, all with a name", file: "examples/beeswarm-chart/few.tsx" },
  ],
  parts: [
    {
      name: "BeeswarmChart",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "data", type: "{ label, value, group?, named? }[]", description: "Every single one, in any order. named writes the name beside the dot." },
        { name: "names", type: "{ value, middle? }", description: "What the scale measures, and the word for the middle value. It starts as \"Middle\"." },
        { name: "groups", type: "string[]", description: "All groups, in the order of their colors. Give it when you filter the data, so a group keeps its color." },
        { name: "apart", type: "boolean", default: "false", description: "Gives each group a row of its own, with its middle value." },
        { name: "log", type: "boolean", default: "false", description: "Every step of the scale is ten times the one before. All values must be above 0." },
        { name: "lines", type: "{ value, label }[]", description: "Lines to compare with, such as a promise or a limit." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the numbers, such as { style: \"currency\", currency: \"USD\" }." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
        { name: "className", type: "string", description: "Set the height here, such as h-96. It starts at h-80." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to each group, then to the chart." },
    { keys: "Enter / Space", action: "Hides or shows a group." },
    { keys: "Left / Right arrow", action: "Moves to the next lower or higher one." },
    { keys: "Home / End", action: "Moves to the first or last one." },
    { keys: "Esc", action: "Hides the number box." },
  ],
  accessibility: [
    "Screen readers say the name, the number and how many are lower. All numbers are also in a hidden table.",
    "The dots of each group are filled in another way, so color is not the only difference. Very small dots, as on a phone, are all full. There, rows tell the groups apart without color.",
  ],
  aiNotes: [
    "Pass every single item, not averages. The dots pick their own size to fit the height.",
    "Up and down means nothing here. Dots only move aside to make room, so do not add a second scale.",
    "The line in each row is the median, not the average. Say \"middle\" or \"median\" in the text around it.",
    "log needs values above 0. With a zero in the data the normal scale is used.",
    "Give a chart with four or more rows more height, such as h-120.",
    "Do not make data in the render. Keep the array outside or in useMemo, so the dots are not placed again on each render.",
  ],
  related: ["scatter-chart", "histogram", "bar-chart"],
};
