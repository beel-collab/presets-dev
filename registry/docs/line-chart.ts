import type { ComponentDocs } from "./types";

export const lineChart: ComponentDocs = {
  name: "line-chart",
  whenToUse: [
    "Showing how one number changes over time, such as revenue by month.",
    "Comparing it with the same time in an earlier period.",
  ],
  whenNotToUse: [
    "Comparing separate things, such as teams or products. A line between them means nothing.",
    "One number, or only two or three points. Use a stat card.",
  ],
  examples: [
    { title: "Revenue", description: "The total says how it went, the chart says when. Point at the chart, or use the arrow keys, to read each number.", file: "examples/line-chart/basic.tsx" },
    { title: "In a card", description: "A good week, and one where something went wrong.", file: "examples/line-chart/card.tsx" },
    { title: "A year that is not over", description: "The line stops where there are no numbers yet.", file: "examples/line-chart/unfinished.tsx" },
  ],
  parts: [
    {
      name: "LineChart",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "data", type: "{ label, value, previous? }[]", description: "The points, oldest first. Use null for a missing number." },
        { name: "names", type: "{ value, previous }", default: "{ value: \"Now\", previous: \"Before\" }", description: "The names of the two lines." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the numbers, such as { style: \"currency\", currency: \"USD\" }." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
        { name: "className", type: "string", description: "Set the height here, such as h-80. It starts at h-64." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chart and shows the last number." },
    { keys: "Left / Right arrow", action: "Moves to the point before or after." },
    { keys: "Home / End", action: "Moves to the first or last point." },
    { keys: "Esc", action: "Hides the number box." },
  ],
  accessibility: [
    "Screen readers say each point as people move through it. All numbers are also in a hidden table.",
    "The two lines differ by dashes, not only by color.",
  ],
  aiNotes: [
    "Do not install a chart package for this. It has no dependencies.",
    "format is an object, not a function, so it also works in a server component.",
    "It draws at most two lines. For more, make one small chart for each.",
    "Use null, not 0, for months that have not happened yet.",
    "Give it a visible title, for example with a Card, and the total when people ask for it first, and use the same words in label.",
    "Use real numbers. Never make up data points to fill the chart.",
  ],
  related: ["area-chart", "bar-chart", "sparkline", "stat-card", "chart-replay"],
};
