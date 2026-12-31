import type { ComponentDocs } from "./types";

export const smallCharts: ComponentDocs = {
  name: "small-charts",
  whenToUse: ["The same number for many places, machines or teams, where one of them may behave differently.", "Six to about forty lines that would be a knot in one chart."],
  whenNotToUse: ["Two to five lines. Use a line chart.", "Things with very different sizes: on one shared scale the small ones are flat. Show a share or a change instead.", "One number in depth. Use the metric explorer."],
  examples: [
    {
      title: "Small charts",
      description: "Point at a day in one chart and all of them show that day. Press a name to draw its line into all others.",
      file: "examples/small-charts/basic.tsx",
    },
  ],
  parts: [
    {
      name: "SmallCharts",
      props: [
        { name: "days", type: "string[]", description: 'Leave it out while you load. The days, such as "2026-12-23", oldest first.' },
        { name: "series", type: "SmallSeries[]", description: "Leave it out while you load. One for each chart: a name that is used only once, and one number for each day. null leaves a gap." },
        { name: "normal", type: "[low, high] | null", description: "The range that is all right. Numbers outside get a sign. Leave it out when there is none." },
        { name: "format", type: "Intl.NumberFormatOptions", default: "one decimal at most", description: "How to write the numbers." },
        { name: "title", type: "string", description: "The name at the top." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when days or series are missing." },
        { name: "failed", type: "boolean", default: "false", description: "Says that loading did not work." },
        { name: "onRetry", type: "() => void", description: "Adds a button to try again when loading failed." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for numbers and dates." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the order, the day, and then through the names." },
    { keys: "Left / Right arrow", action: "On the day, goes one day back or forward in all charts." },
    { keys: "Home / End", action: "On the day, goes to the first or the last one." },
    { keys: "Escape", action: "On the day, goes back to the newest one." },
    { keys: "Enter or Space", action: "On a name, draws its line into all other charts, or takes it away." },
  ],
  accessibility: [
    "The day is one slider for all charts. It says the lowest and the highest number and how many are outside of the range.",
    "All numbers are also in a hidden table.",
    "A number outside of the range is red, has a sign and is read as outside.",
    "With reduced motion the charts change places at once.",
  ],
  aiNotes: [
    "All charts share one scale on purpose. Do not give each chart its own, or a quiet one looks as wild as the odd one.",
    "The dashed line is the middle of all on each day, not the average, so one broken series does not bend it.",
    "Most different is the usual distance from that middle line. Change oddness in small-charts-math.ts if a single peak matters more to you.",
    "Every series needs one entry for each day. Use null for a day without a number, never 0.",
    "Pass normal only when there is a range that is right, such as 2 to 8 degrees. Pass format with the unit, so people know what the numbers are.",
    "It starts with 12 charts and a button for the rest. In the order most different, the odd ones are always among them.",
  ],
  related: ["sparkline", "metric-explorer", "line-chart", "activity-heatmap", "insight-card"],
};
