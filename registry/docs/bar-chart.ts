import type { ComponentDocs } from "./types";

export const barChart: ComponentDocs = {
  name: "bar-chart",
  whenToUse: [
    "Comparing amounts of separate things, such as sales by country or requests by team.",
    "Showing what an amount is made of, for a few months or groups side by side.",
  ],
  whenNotToUse: [
    "Following one number over a long time. Use a line chart.",
    "Showing the parts of one whole. Use a donut chart or its split bar.",
    "A single number. Use a stat card.",
  ],
  examples: [
    { title: "Deployments by day", description: "Point at a day to compare it with the average. Switch weeks and the bars grow or shrink to the new numbers.", file: "examples/bar-chart/week.tsx" },
    { title: "Long names", description: "Horizontal bars have room for long names, and the numbers sit at the end of each bar.", file: "examples/bar-chart/horizontal.tsx" },
    { title: "Several series", description: "On top of each other for the total, or side by side to compare the series.", file: "examples/bar-chart/series.tsx" },
    { title: "Above and below zero", description: "A month without a number stays empty.", file: "examples/bar-chart/negative.tsx" },
  ],
  parts: [
    {
      name: "BarChart",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "data", type: "{ label, value }[]", description: "One item for each bar or group. value is a number, null for no number, or a list with one number for each series." },
        { name: "series", type: "string[]", description: "The names of the series, in the order of the numbers. Up to six look different." },
        { name: "without", type: "string[]", description: "The names of series to leave out. The others keep their colors, so people can switch series on and off." },
        { name: "legend", type: "boolean", default: "true", description: "Set it to false when the names of the series already stand next to the chart, such as in buttons that switch them." },
        { name: "stacked", type: "boolean", default: "false", description: "Puts the series on top of each other and adds a total to the number box." },
        { name: "horizontal", type: "boolean", default: "false", description: "Bars that go to the right. The height follows the number of items." },
        { name: "average", type: "boolean", default: "false", description: "Draws the average as a dashed line. For one series, or for the totals of a stacked chart." },
        { name: "highlight", type: "string", description: "The label of the item the chart is about. The other bars are lighter until people point at them." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the numbers, such as { style: \"currency\", currency: \"USD\" }." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
        { name: "className", type: "string", description: "Set the height of vertical bars here, such as h-80. It starts at h-64." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chart and reads the first bar." },
    { keys: "Arrow keys", action: "Move to the bar before or after." },
    { keys: "Home / End", action: "Moves to the first or last bar." },
    { keys: "Esc", action: "Hides the number box." },
  ],
  accessibility: [
    "Screen readers say each bar as people move through the chart. All numbers are also in a hidden table.",
    "Series differ by color and place, with gaps between them, and a legend names them. A loss has its own color and goes the other way.",
    "With reduced motion, new numbers appear at once.",
  ],
  aiNotes: [
    "Do not install a chart package for this. It has no dependencies.",
    "The scale always includes zero. Do not cut it off, because the length of a bar is the message.",
    "Sort horizontal bars from large to small, with \"Other\" last. The chart keeps your order. Keep days and months in time order.",
    "Bars cannot be pressed. For details of one bar, put a link or a table next to the chart.",
    "Use null, not 0, for a day that has not happened yet.",
    "format is an object, not a function, so it also works in a server component.",
    "Give it a visible title and use the same words in label.",
  ],
  related: ["line-chart", "donut-chart", "area-chart", "stat-card", "chart-replay"],
};
