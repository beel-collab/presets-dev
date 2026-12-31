import type { ComponentDocs } from "./types";

export const retention: ComponentDocs = {
  name: "retention",
  whenToUse: ["Products people pay for or use again and again, such as a subscription, a gym or an app.", "Finding out if a change or an offer made people stay longer."],
  whenNotToUse: ["How the income changed this month. Use revenue changes.", "One number over time. Use a line chart.", "Steps that people go through once, such as a purchase. Use a funnel chart."],
  examples: [
    {
      title: "Retention",
      description: "Point at a month: its line moves against all other months, right above the columns of the table.",
      file: "examples/retention/basic.tsx",
    },
  ],
  parts: [
    {
      name: "Retention",
      props: [
        { name: "groups", type: "StartMonth[]", description: "Leave it out while you load. One for each month, oldest first: how many started, then how many of them were still there after one month, two months and so on. An optional note says what was special." },
        { name: "title", type: "string", default: '"Who stays"', description: "The name at the top." },
        { name: "most", type: "number", default: "12", description: "How many of the newest months to show, and how many months later to follow them." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when groups are missing." },
        { name: "failed", type: "boolean", default: "false", description: "Says that loading did not work." },
        { name: "onRetry", type: "() => void", description: "Adds a button to try again when loading failed." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for numbers and dates." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the table. It is one stop." },
    { keys: "Arrow keys", action: "Move to the month above or below, or to one month earlier or later. The chart follows." },
    { keys: "Home / End", action: "Go to the first or the newest number of the month." },
    { keys: "Enter or Space", action: "Keeps this month in the chart." },
  ],
  accessibility: [
    "The table is a grid. Each cell says the percentage, how many people that is and how far it is from the other months.",
    "The tones are steps of one color, and the numbers are written on them. On a phone only every second month has a tile, so each number has room. The newest number of the chosen month always has one.",
    "The two lines differ by color and dash.",
    "With reduced motion the line changes at once.",
  ],
  aiNotes: [
    "people counts people, not percentages. The first number is how many started. All percentages come from these counts.",
    "The dashed line and the last row take all people of the shown months together. Do not replace it with an average of the percentages, or a small month counts as much as a big one.",
    "Leave out the last number of each month until that month is over. Half a month makes the newest numbers look too good.",
    "Decide once what still here means, such as paid this month, and count it in the same way every month. People who come back count again.",
    "At the start it shows the month with the most people more or less than the others. After a click it stays at the chosen month.",
    "The line of the other months can go up at the right end: only the oldest months are in it there. That is not a mistake, and a line below the table says so.",
    "With more than 12 months the numbers in the cells get tight. Give the block more width or show fewer.",
  ],
  related: ["revenue-changes", "metric-explorer", "activity-heatmap", "funnel-chart"],
};
