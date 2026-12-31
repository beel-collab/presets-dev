import type { ComponentDocs } from "./types";

export const metricExplorer: ComponentDocs = {
  name: "metric-explorer",
  whenToUse: ["The main numbers of a business, where people ask why one of them moved.", "Two to four numbers for each day, split by one thing such as agent, country or team."],
  whenNotToUse: [
    "Numbers people only glance at. Use stat cards.",
    "The same number for many things side by side. Use stat cards with a sparkline.",
    "Exact numbers people read row by row. Use a table.",
  ],
  examples: [
    {
      title: "Metric explorer",
      description: "Point at a day and every number is about that day. Drag over some days to add them up.",
      file: "examples/metric-explorer/basic.tsx",
    },
  ],
  parts: [
    {
      name: "MetricExplorer",
      props: [
        { name: "rows", type: "MetricRow[]", description: "Leave it out while you load. One row for each day and group, with the counted values. All totals, averages and changes come from these rows." },
        { name: "metrics", type: "Metric[]", description: "The numbers in the row. of gets the added up values and returns the number, so an average is one sum divided by another." },
        { name: "title", type: "string", description: "The name at the top." },
        { name: "groupName", type: "string", description: "What the groups are, such as agent, for the title of the list." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when rows are missing." },
        { name: "failed", type: "boolean", default: "false", description: "Says that loading did not work." },
        { name: "onRetry", type: "() => void", description: "Adds a button to try again when loading failed." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for numbers and dates." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the time, the numbers, the chart and the groups." },
    { keys: "Enter or Space", action: "On a number, opens or closes its chart. On a group, shows only that group." },
    { keys: "Left / Right arrow", action: "On the chart, moves to the day before or after." },
    { keys: "Shift + arrow", action: "On the chart, adds more days to the ones that are added up." },
    { keys: "Home / End", action: "On the chart, goes to the first or last day." },
    { keys: "Escape", action: "On the chart, goes back to all days." },
  ],
  accessibility: [
    "The chart is a slider for screen readers. It says the day, the number and the number before. All numbers are also in a hidden table.",
    "A change is an arrow and a percentage, and it is read as up or down. Green is good news and red is bad news. With lessIsBetter, a smaller number is good news.",
    "The two lines differ by color and dash.",
    "With reduced motion, the lines and bars change at once.",
  ],
  aiNotes: [
    "Pass what was counted, such as revenue and orders, not finished averages. An average of averages is wrong. Divide the sums in of.",
    "The comparison needs twice the time: 24 weeks of rows for the 12 week range. With fewer days it says that there is nothing to compare.",
    "Pass a row with 0 for a day when nothing happened. A day without a row shows as a gap in the line.",
    "Set adds only when the groups add up to the whole, such as revenue. It adds the shares. Average order must not have it.",
    "The newest date in the rows is the last day of the chart, not today. Leave out today until it is over, or the line drops at the end.",
    "metrics has functions in it, so define it in a client component.",
    "Change the choice of time in ranges at the top of metric-explorer.tsx. Keep whole weeks when sales follow the days of the week.",
  ],
  related: ["revenue-changes", "stat-card", "line-chart", "small-charts", "pivot-table", "insight-card", "revenue-explorer"],
};
