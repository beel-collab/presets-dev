import type { ComponentDocs } from "./types";

export const usageBilling: ComponentDocs = {
  name: "usage-billing",
  whenToUse: ["Products where the price depends on use, such as messages, minutes, storage or requests.", "Showing early in the month what the bill will be, and what makes it grow."],
  whenNotToUse: ["A fixed price every month. Use billing overview.", "How full a limit is, without money. Use a usage meter.", "Exploring many numbers over months. Use the metric explorer."],
  examples: [
    {
      title: "Usage billing",
      description: "Move through the days: every number follows. Choose a row to see its cost alone in the chart.",
      file: "examples/usage-billing/basic.tsx",
    },
  ],
  parts: [
    {
      name: "UsageBilling",
      props: [
        { name: "month", type: "string", description: 'Year and month, such as "2026-12".' },
        { name: "base", type: "number", description: "What the month costs before anyone uses anything, in cents. Use 0 when there is no fixed price." },
        { name: "baseName", type: "string", default: '"Plan"', description: "The name of that fixed price, such as the name of the plan." },
        { name: "parts", type: "UsedPart[]", description: "Leave it out while you load. What people pay for: name, unit, price for one pack, size of a pack, how many are free, and how many were used each day up to today." },
        { name: "limit", type: "number | null", default: "null", description: "The amount where you warn people, or stop, in cents. null when there is none." },
        { name: "currency", type: "string", default: '"USD"', description: "Three letters. It also decides how many decimals there are." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for money, numbers and dates." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when parts is missing." },
        { name: "failed", type: "boolean", default: "false", description: "Says that loading did not work." },
        { name: "onRetry", type: "() => void", description: "Adds a button to try again when loading failed." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chart, then through the rows." },
    { keys: "Arrow keys", action: "In the chart: one day back or forward. Home and End go to the first and the last day." },
    { keys: "Escape", action: "In the chart: back to today." },
    { keys: "Enter or Space", action: "On a row: shows its cost alone in the chart. Press again to go back." },
  ],
  accessibility: [
    "The chart is a slider that says the day, the cost until then and what caused the most on that day.",
    "Days that are still a guess have a line with dots and the word about, not only a lighter color.",
  ],
  aiNotes: [
    "Prices and limits are whole cents. For a price below one cent, make the pack bigger: 1.2 cents each is price 1200 and pack 1000.",
    "daily has one number for each day from the first day of the month to today, also when it is 0. Its length decides which day is today.",
    "The cost of each part is rounded to whole cents once, and the total is the sum of those. Round in the same way on your server, or the two will differ.",
    "The guess is the average of the last seven days. It needs at least three days. Change it in usage-billing-sums.ts if your use has another rhythm.",
    "limit only draws a line and says when it is passed. It does not stop anything.",
    "Amounts are without tax. Say so near the block if your prices need it.",
    "Pass base={0} when there is no fixed price, and leave out limit when there is none.",
  ],
  related: ["usage-meter", "billing-overview", "metric-explorer", "line-chart", "spend-alert", "pricing-calculator"],
};
