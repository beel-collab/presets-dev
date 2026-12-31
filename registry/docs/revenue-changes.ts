import type { ComponentDocs } from "./types";

export const revenueChanges: ComponentDocs = {
  name: "revenue-changes",
  whenToUse: ["Income that comes back every month, such as subscriptions, rent, memberships or fixed orders.", "Meetings where people ask who is behind a better or worse month."],
  whenNotToUse: ["Single sales. There is no customer to compare with the month before. Use the metric explorer.", "Following one number over a long time. Use a line chart."],
  examples: [
    {
      title: "Revenue changes",
      description: "Choose a step to see its accounts. Point at an account to find its piece in the bar.",
      file: "examples/revenue-changes/basic.tsx",
    },
  ],
  parts: [
    {
      name: "RevenueChanges",
      props: [
        { name: "months", type: "string[]", description: 'Leave it out while you load. Year and month, such as "2026-12", oldest first. It needs at least two.' },
        { name: "accounts", type: "RevenueAccount[]", description: "Leave it out while you load. Name, one amount for each month, and notes that say why it changed. An amount is 0 when the account was no customer." },
        { name: "title", type: "string", default: '"Monthly income"', description: "What the total is." },
        { name: "format", type: "Intl.NumberFormatOptions", default: "dollars without cents", description: "How to write the money." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when months or accounts are missing." },
        { name: "failed", type: "boolean", default: "false", description: "Says that loading did not work." },
        { name: "onRetry", type: "() => void", description: "Adds a button to try again when loading failed." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for money and months." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the month buttons, the steps and the list." },
    { keys: "Left / Right arrow", action: "On the steps, moves to the next one." },
    { keys: "Enter or Space", action: "Opens the accounts of the step." },
  ],
  accessibility: [
    "The steps are tabs. Each one is read with its name and its amount.",
    "The four changes have a name, a direction and a plus or minus sign, so nobody needs the green, orange and red.",
    "The new total and its change are read out when the month changes.",
  ],
  aiNotes: [
    "You only pass what each account paid. The block decides by itself what is new, more, less or lost, and all totals come from the same amounts.",
    "Every amounts list must be as long as months. Use 0 for a month without income, never leave it out.",
    "Pass amounts for a month. Divide yearly contracts by twelve first.",
    "Someone who left and came back counts as new again. Say it in notes when that matters.",
    "When the changes are small next to the totals, the scale does not start at zero. The two totals then show a cut, so do not remove it.",
    "Amounts below zero, such as refunds, are not meant for this. Take them off the amount of the month.",
  ],
  related: ["metric-explorer", "bar-chart", "stat-card", "retention", "account-health", "revenue-explorer"],
};
