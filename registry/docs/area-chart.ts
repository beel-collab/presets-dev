import type { ComponentDocs } from "./types";

export const areaChart: ComponentDocs = {
  name: "area-chart",
  whenToUse: [
    "Showing how a total changes over time and what it is made of, such as visits by source.",
    "Following two to four series over time, with the option to look closer at a few weeks.",
  ],
  whenNotToUse: [
    "One series over a very long time, where people mostly look at a part. Use a brush chart.",
    "One number over time, or the same number in an earlier period. Use a line chart.",
    "Fewer than about five moments, or things that are not in time order. Use a bar chart.",
    "Numbers below zero. An area can only grow from zero.",
  ],
  examples: [
    { title: "Visits by source", description: "Drag the window in the strip, or its ends, to look at a part of the time. Press a name to hide a source.", file: "examples/area-chart/traffic.tsx" },
    { title: "Not stacked", description: "To compare the series with each other. A series starts where it has its first number.", file: "examples/area-chart/overlap.tsx" },
    { title: "New numbers", description: "The areas move from the old numbers to the new ones.", file: "examples/area-chart/live.tsx" },
  ],
  parts: [
    {
      name: "AreaChart",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "data", type: "{ label, values }[]", description: "The moments, oldest first. values has one number for each series, or null for no number." },
        { name: "series", type: "string[]", description: "The names of the series, in the order of the numbers. Each name must be different. Up to six look different." },
        { name: "stacked", type: "boolean", default: "false", description: "Puts the series on top of each other and adds a total to the number box." },
        { name: "zoom", type: "boolean", default: "false", description: "Adds a strip below the chart to look at a part of the time. It needs more than five moments." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the numbers, such as { style: \"currency\", currency: \"USD\" }." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
        { name: "className", type: "string", description: "Set the height here. It starts at h-72. With the strip, h-96 works well." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the series, the chart and the two ends of the strip." },
    { keys: "Left / Right arrow", action: "On the chart, reads the moment before or after. On the strip, moves one end." },
    { keys: "Page Up / Page Down", action: "On the strip, moves an end by a tenth of the time." },
    { keys: "Home / End", action: "On the chart, reads the first or last moment that is shown. On the strip, moves an end as far as it goes." },
    { keys: "Space or Enter", action: "On a series name, shows or hides it." },
    { keys: "Esc", action: "Hides the number box." },
  ],
  accessibility: [
    "Screen readers say each moment with all visible series. All numbers are also in a hidden table.",
    "Series differ by color and place when stacked, and by color and dash when not.",
    "Everything the strip does by dragging also works with the arrow keys on its two ends.",
    "With reduced motion, new numbers and hidden series change at once.",
  ],
  aiNotes: [
    "Do not install a chart package for this.",
    "Use stacked only when the series add up to something real. Visits by source do. Prices of two products do not.",
    "Pass one point for each day or hour, with the same step between them. A missing day needs a point with null values, or the time looks shorter than it was.",
    "The scale always starts at zero and follows the part and the series that are shown.",
    "Write the dates in label yourself. Points can share a label, but a clear one such as \"Mar 4\" reads best.",
    "With thousands of points, add them up by day or week first.",
  ],
  related: ["brush-chart", "line-chart", "bar-chart", "stat-card", "card"],
};
