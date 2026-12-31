import type { ComponentDocs } from "./types";

export const funnelChart: ComponentDocs = {
  name: "funnel-chart",
  whenToUse: ["Showing how many people get through steps that follow each other, such as from visit to live app.", "Finding the step where most people leave."],
  whenNotToUse: ["Things without a fixed order. Use a bar chart.", "People who can go different ways. Use a sankey chart.", "One rate, such as visitors who buy. Use a stat card."],
  examples: [
    { title: "From visit to live app", description: "The largest loss stands out in the last line. The dots are the people: they go along once, and those who drop out sink on the way. Switch the device and the columns move to its numbers.", file: "examples/funnel-chart/basic.tsx" },
    { title: "In little room", description: "One row for each step.", file: "examples/funnel-chart/narrow.tsx" },
  ],
  parts: [
    {
      name: "FunnelChart",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "steps", type: "{ label, value }[]", description: "The steps in order, each with the number of people who reached it." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the counts." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
        { name: "run", type: "number", description: "Small dots move along the chart once when it comes into view, and again each time this number goes up. Start with 1. Without it nothing moves." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chart and reads the first step." },
    { keys: "Arrow keys", action: "Move to the step before or after." },
    { keys: "Home / End", action: "Moves to the first or last step." },
    { keys: "Esc", action: "Hides the number box." },
  ],
  accessibility: ["Screen readers say the count, both shares and the loss of each step. All of it is also in a hidden table.", "The counts and shares are visible text, so nothing has to be read from a height."],
  aiNotes: [
    "value is how many people reached the step, not how many dropped out. The chart works out the losses.",
    "Count the same people in every step. If a later step can have more people than the one before, it is not a funnel, and the share goes over 100%.",
    "Three to six steps read best in columns. Below 36rem of width it changes to rows by itself.",
    "The step that loses the largest share gets the bold line. That is not always the one that loses the most people.",
    "The dots of run are only there to show the flow. They never repeat by themselves, so offer a Replay button, and people who want less movement do not get them.",
    "Give it a visible title that names the time and the group of people.",
  ],
  related: ["bar-chart", "sankey-chart", "stat-card"],
};
