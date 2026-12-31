import type { ComponentDocs } from "./types";

export const horizonChart: ComponentDocs = {
  name: "horizon-chart",
  whenToUse: ["Watching many things over a long time, such as services, servers or sensors, to find the one that is not as usual.", "Each row has a normal, and only being far from it matters."],
  whenNotToUse: ["One to three rows with room for their real height. Use the line chart.", "Reading exact amounts. Color is less exact than height.", "Numbers without a normal, such as sales by product. Use the area chart or the bar chart."],
  examples: [
    { title: "Memory", description: "Color grows from the ground above normal, and hangs from the top below it. Strong color means far from normal. The numbers on the right follow the mouse.", file: "examples/horizon-chart/basic.tsx" },
    { title: "In seconds", description: "With plain amounts, a fixed step of ten seconds, and weeks without a number.", file: "examples/horizon-chart/amount.tsx" },
  ],
  parts: [
    {
      name: "HorizonChart",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "times", type: "string[]", description: "The names of the times, oldest first, such as \"Dec 4\". With \"Dec 4, 9 PM\", the names under the chart are whole days." },
        { name: "data", type: "{ label, values, normal? }[]", description: "The rows. values has one number for each time, or null. normal is one number or one for each time. Without it, it is the median of the row." },
        { name: "by", type: "\"percent\" | \"amount\"", default: "\"percent\"", description: "Measures the distance from normal in percent of normal, or as a plain amount." },
        { name: "step", type: "number", description: "How far each of the three colors goes, such as 0.1 for 10%. Without it, it follows from the numbers." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the numbers, such as { style: \"unit\", unit: \"celsius\" }." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
        { name: "names", type: "{ below?, above?, change?, value?, away?, none?, row?, most? }", description: "Your own words, such as \"Lower\" and \"Higher\"." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chart and marks the first row at the newest time." },
    { keys: "Up / Down arrow", action: "Moves to the row above or below." },
    { keys: "Left / Right arrow", action: "Moves to the time before or after." },
    { keys: "Home / End", action: "Moves to the first or last time." },
    { keys: "Esc", action: "Goes back to the newest numbers." },
  ],
  accessibility: ["Above normal grows from the ground and below normal hangs from the top, so color is not the only sign.", "Screen readers hear the row, the time, the number and its distance from normal.", "A hidden table has the newest number of each row, and the one furthest from normal."],
  aiNotes: [
    "Give it the plain numbers, not the distances. It works those out from normal.",
    "When mornings differ from nights, or Mondays from Sundays, pass one normal for each time. One number for all would color every night.",
    "times and every values list have to be equally long. Use null for a gap.",
    "Set step when people compare the chart from day to day. Without it, the same color can mean something else tomorrow.",
    "With by=\"percent\", a normal of 0 has no percent, so nothing is drawn there. Use by=\"amount\".",
    "All rows share one scale of color.",
  ],
  related: ["line-chart", "area-chart", "activity-heatmap", "ridgeline-chart", "uptime-status"],
};
