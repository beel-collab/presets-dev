import type { ComponentDocs } from "./types";

export const slopeChart: ComponentDocs = {
  name: "slope-chart",
  whenToUse: [
    "Comparing before and after for three to about fifteen things.",
    "Showing which one went against the others, and where the order changed.",
  ],
  whenNotToUse: [
    "More than two moments. Use a line chart.",
    "Only the size of each one matters, not the change. Use a bar chart.",
    "One thing before and after. Use a stat card.",
  ],
  examples: [
    { title: "One in focus", description: "The chart is about one of them. Point at another to compare it.", file: "examples/slope-chart/basic.tsx" },
    { title: "Change in percent, and one that is new", file: "examples/slope-chart/teams.tsx" },
    { title: "Many close numbers", description: "The names move apart, and a thin line leads to the point.", file: "examples/slope-chart/many.tsx" },
  ],
  parts: [
    {
      name: "SlopeChart",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "data", type: "{ label, before, after }[]", description: "One entry for each thing, in any order. Use null for a side that does not exist." },
        { name: "names", type: "{ before, after }", description: "The two moments, such as \"2025\" and \"2026\"." },
        { name: "focus", type: "string", description: "The label of the one the chart is about." },
        { name: "change", type: "\"difference\" | \"percent\"", default: "\"difference\"", description: "How to say the change. Percents always change by points." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the numbers, such as { style: \"currency\", currency: \"USD\" }." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
        { name: "className", type: "string", description: "Set the height here, such as h-96. It starts at h-80 and grows when the names need more." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chart, to the one in focus." },
    { keys: "Up / Down arrow", action: "Moves to the one above or below, by the number before." },
    { keys: "Home / End", action: "Moves to the first or last one." },
    { keys: "Esc", action: "Goes back to the one in focus." },
  ],
  accessibility: [
    "Screen readers say both numbers and the change. All numbers are also in a hidden table.",
    "The one in focus is thicker and bold, not only in color. The change has a plus or a minus.",
  ],
  aiNotes: [
    "Give focus and say the same in the title above the chart, such as \"AI assistants nearly tripled\".",
    "The label is the key of a line, so every label must be different.",
    "Height shows the numbers, but the scale does not start at zero. Read the size of a change from its number.",
    "Do not color rising lines green and falling lines red. More is not always better.",
    "Use null, not 0, for something that did not exist yet.",
  ],
  related: ["line-chart", "bar-chart", "stat-card"],
};
