import type { ComponentDocs } from "./types";

export const brushChart: ComponentDocs = {
  name: "brush-chart",
  whenToUse: [
    "One number over a long time, such as two years of daily users, where people look closer at some weeks.",
    "Measurements with many points, such as a sensor that writes a number each hour.",
  ],
  whenNotToUse: [
    "Several series over time. Use an area chart with its zoom.",
    "Choosing a first and a last day for the rest of the page. Use a chart range picker, which gives the days back.",
    "A few dozen points that fit at once. Use a line chart.",
    "Prices with open, high, low and close. Use a candlestick chart.",
  ],
  examples: [
    { title: "Two years, day by day", description: "Drag the window in the strip, or one of its ends.", file: "examples/brush-chart/basic.tsx" },
    { title: "Hours, below zero and with a gap", description: "The line stops where a number is missing.", file: "examples/brush-chart/hours.tsx" },
  ],
  parts: [
    {
      name: "BrushChart",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "data", type: "{ time, value }[]", description: "The moments, oldest first. time is a day such as \"2026-12-21\" or a moment such as \"2026-12-21T15:40\". value is a number, or null for no number." },
        { name: "show", type: "number", default: "90", description: "How many moments are shown at first, counted from the newest one." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the numbers, such as { style: \"currency\", currency: \"USD\" }." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers and the days." },
        { name: "names", type: "{ all, empty, none, time, value, average, first, last }", description: "Your own words, such as for another language. Give only the ones to change." },
        { name: "className", type: "string", description: "Set the height here, with the strip. It starts at h-80." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the button, the chart and the two ends of the window." },
    { keys: "Left / Right arrow", action: "On the chart, reads the moment before or after. On an end of the window, moves it." },
    { keys: "Page Up / Page Down", action: "Moves an end of the window by a tenth of the time." },
    { keys: "Home / End", action: "On the chart, reads the first or last moment that is shown. On an end of the window, moves it as far as it goes." },
    { keys: "Esc", action: "Hides the number box." },
  ],
  accessibility: [
    "The chart is a slider that reads one moment at a time. The ends of the window are sliders that say their day.",
    "All numbers are also in a hidden table.",
    "With reduced motion, the window and the scale move at once.",
  ],
  aiNotes: [
    "Do not install a chart package for this.",
    "Pass one point for each day or hour. A missing day needs a point with null, or the time looks shorter than it was.",
    "Pass time as text, not as a Date. It is shown as written, so change it to the time zone of the reader first.",
    "show counts points, not days. With one point for each hour, 72 is three days.",
    "The strip shows averages, so a peak of one day looks smaller there than in the chart.",
    "Make data outside the component, or keep it with useMemo.",
  ],
  related: ["chart-range-picker", "area-chart", "line-chart", "live-chart"],
};
