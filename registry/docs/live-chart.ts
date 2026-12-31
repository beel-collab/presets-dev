import type { ComponentDocs } from "./types";

export const liveChart: ComponentDocs = {
  name: "live-chart",
  whenToUse: [
    "A number that keeps arriving, such as the time to answer or requests a second.",
    "Watching whether it stays under a limit right now.",
  ],
  whenNotToUse: [
    "Numbers by hour, day or month. Use a line chart.",
    "A new value only every few minutes. Use a stat card with a sparkline.",
  ],
  examples: [
    { title: "With a limit", description: "The line moves without a jump. Point at it and it holds still while you read.", file: "examples/live-chart/basic.tsx" },
    { title: "When the connection is lost", description: "The time without values stays empty, also after it is back.", file: "examples/live-chart/connection.tsx" },
  ],
  parts: [
    {
      name: "LiveChart",
      props: [
        { name: "label", type: "string", description: "What is measured. Needed for screen readers. It is not visible, so add a title too." },
        { name: "points", type: "{ time, value }[]", description: "The newest last. time is in milliseconds." },
        { name: "seconds", type: "number", default: "60", description: "How many seconds the chart shows." },
        { name: "limit", type: "{ value, label }", description: "A number to stay under. The line above it turns red, and the words say it too." },
        { name: "connected", type: "boolean", default: "true", description: "Set it to false while the connection is lost." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the numbers, such as { style: \"unit\", unit: \"millisecond\" }." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
        { name: "className", type: "string", description: "Set the height here, such as h-80. It starts at h-72." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the pause button, then to the chart. The chart holds still." },
    { keys: "Left / Right arrow", action: "Moves to the value before or after." },
    { keys: "Home / End", action: "Moves to the oldest or newest value." },
    { keys: "Esc", action: "Lets the chart move again." },
  ],
  accessibility: [
    "Pause stops all movement. With reduced motion, the chart takes one step for each value.",
    "Screen readers hear when the limit is passed or the connection is lost, and not every new value.",
    "Over the limit is said in words, not only in red.",
  ],
  aiNotes: [
    "The chart does not connect to anything. Listen to your server in the app and add each new point at the end of the array.",
    "Drop points older than seconds plus a little, or the array grows for ever.",
    "time must be the time of the measurement. Do not use the position in the array, or lost values are not seen.",
    "Do not add null or 0 for lost values. The chart finds the gap from the times.",
    "The line is one step behind, so the next value is there before the line needs it. The large number is always the newest.",
    "Make a new array for each update. Pushing into the old one does not draw again.",
  ],
  related: ["line-chart", "sparkline", "stat-card", "uptime-status"],
};
