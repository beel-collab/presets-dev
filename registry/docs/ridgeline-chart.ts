import type { ComponentDocs } from "./types";

export const ridgelineChart: ComponentDocs = {
  name: "ridgeline-chart",
  whenToUse: ["Showing how a whole spread of numbers moves over months, or differs between groups, such as waiting times, ages or prices.", "An average would hide something, such as two peaks or a long tail."],
  whenNotToUse: ["One number for each month. Use the line chart or the bar chart.", "Fewer than about 30 numbers in a row. Show each one as a dot instead, with the beeswarm chart.", "Reading exact amounts. The height of a hill has no scale."],
  examples: [
    { title: "Waiting time by month", description: "Point at a hill to see how many people waited up to that time.", file: "examples/ridgeline-chart/basic.tsx" },
    { title: "A few groups", description: "Few rows get more room each.", file: "examples/ridgeline-chart/groups.tsx" },
  ],
  parts: [
    {
      name: "RidgelineChart",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "data", type: "{ label, values }[]", description: "The rows from top to bottom. values are all single numbers, in any order." },
        { name: "range", type: "[low: number, high: number]", description: "The ends of the scale. Without it, every number is in view. Use it when a few very large numbers would press all hills together." },
        { name: "line", type: "{ value: number; label: string }", description: "A line across all rows, such as a goal." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the numbers, such as { style: \"unit\", unit: \"minute\" }." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
        { name: "names", type: "{ median?, half?, count?, group?, under?, none? }", description: "Your own words, such as for another language. under is a function that gets the number." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chart and shows the first row." },
    { keys: "Up / Down arrow", action: "Moves to the row above or below, and marks its middle half." },
    { keys: "Home / End", action: "Moves to the first or last row." },
    { keys: "Esc", action: "Hides the number box." },
  ],
  accessibility: ["Screen readers hear the median and the middle half of each row. They are also in a hidden table.", "The rows have their names beside them and all have one color, so nothing depends on telling colors apart."],
  aiNotes: [
    "Give it the raw numbers of each group, not sums or counts for steps. It works out the hills by itself.",
    "All hills have the same area. A high one means the numbers are close together, not that there are more of them.",
    "Pass the same array between renders, or keep it in useMemo, when there are many thousands of numbers.",
    "Labels have to be different from each other.",
    "The chart sets its own height from the number of rows. Do not set one with className.",
  ],
  related: ["line-chart", "area-chart", "bar-chart", "activity-heatmap"],
};
