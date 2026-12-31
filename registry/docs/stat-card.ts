import type { ComponentDocs } from "./types";

export const statCard: ComponentDocs = {
  name: "stat-card",
  whenToUse: [
    "The few numbers people check first, at the top of a dashboard.",
  ],
  whenNotToUse: [
    "More than about four numbers. Use a table.",
    "Showing exactly how a number moved over time. Use a line chart.",
  ],
  examples: [
    { title: "Basic", file: "examples/stat-card/basic.tsx" },
    { title: "A row of them", file: "examples/stat-card/row.tsx" },
  ],
  parts: [
    {
      name: "StatCard",
      props: [
        { name: "label", type: "string", description: "What the number is." },
        { name: "value", type: "ReactNode", description: "The number, written the way people should read it." },
        { name: "change", type: "number", description: "How much it changed, in percent. Below zero shows an arrow down, and 0 shows \"No change\"." },
        { name: "lessIsBetter", type: "boolean", default: "false", description: "Shows a fall in green and a rise in red. For refunds, errors or waiting time." },
        { name: "period", type: "string", description: "What the change is measured against, such as \"from last month\"." },
        { name: "trend", type: "number[]", description: "The last few values, oldest first. Draws a small line." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "The arrow is also said as \"Up\" or \"Down\".",
    "The small line is hidden from screen readers, because the number and the change say the same.",
  ],
  aiNotes: [
    "Write the value yourself, with a unit: \"$48,200\", \"312\" or \"4.2%\".",
    "Always give period when you give change. A percentage alone means nothing.",
    "Use real numbers. If there is no earlier number, leave change out.",
    "A rise is green and a fall is red. Set lessIsBetter when a smaller number is the good news.",
  ],
  related: ["sparkline", "gauge", "animated-counter", "line-chart"],
};
