import type { ComponentDocs } from "./types";

export const spendAlert: ComponentDocs = {
  name: "spend-alert",
  whenToUse: [
    "An app that costs more the more people use it, where somebody wants to set the most for one month.",
    "Showing on which day a limit will be reached, who hears about it, and what stops.",
  ],
  whenNotToUse: [
    "What the month is made of. Use usage billing.",
    "How full a limit is, in one line. Use a usage meter.",
    "Planned costs of many areas over a year. Use a budget report.",
    "The next payment, the card and the invoices. Use the billing overview.",
  ],
  examples: [
    {
      title: "Spend alert",
      description: "Drag the limit in the chart. The days on the right move with it. Then choose Stop spending and see the line go flat.",
      file: "examples/spend-alert/basic.tsx",
    },
  ],
  parts: [
    {
      name: "SpendAlert",
      props: [
        { name: "month", type: "string", description: "Year and month, such as 2026-12." },
        { name: "daily", type: "number[]", description: "Leave it out while you load. What each day of the month cost, up to today, in the smallest unit, such as cents." },
        { name: "rules", type: "SpendRules", description: "Leave it out while you load. What is saved now: limit (or null), warnAt in percent of the limit, tell with the ids of people, and stop." },
        { name: "people", type: "{ id: string; name: string }[]", description: "Everyone who can get the email." },
        { name: "stopNote", type: "string", default: '"Nothing more is charged until next month."', description: "What stops at the limit, and what happens with the work that waits." },
        { name: "onSave", type: "(rules: SpendRules) => Promise<unknown>", description: "Saves all rules at once. Throw an error when it did not work." },
        { name: "currency", type: "string", default: '"USD"', description: "Three letters. It also decides how many decimals there are." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for money and dates." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when daily or rules are missing." },
      ],
    },
    { name: "addUpSpending, dayOf and partOf", description: "In spend-alert-sums.ts. The guess for the month, the day an amount is reached, and what a percent of the limit is, in whole cents." },
  ],
  keyboard: [
    { keys: "Tab", action: "Goes to the limit in the chart, then to the settings, and to Go back and Save." },
    { keys: "Arrow up and down", action: "On the limit in the chart: a little more or less. Page up and Page down take ten steps." },
    { keys: "Space or Enter", action: "Switches a warning or a person on and off." },
  ],
  accessibility: [
    "The chart is a picture. The day of each warning and of the limit is in the list next to the settings, in words.",
    "The limit can be set by dragging, with the arrow keys, or as a number in the field.",
    "When the day changes, the new day is read out.",
    "After Go back, the focus goes to the title. After saving, it stays on the button.",
  ],
  aiNotes: [
    "onSave has to save the rules on your server. The block does not send emails and does not stop anything: your server has to compare the spending with the rules each time it grows.",
    "daily has one amount for each day from the first of the month, also 0 for days without spending. The last one is today.",
    "The guess is the average of the last seven days, and there is none in the first two days of a month. Change addUpSpending if you know better.",
    "The page says that an email was sent when the day is over and the rule was already saved with this limit. Send each warning once a month.",
    "A stop is never exact when work is already running. Say in stopNote what waits and what goes on, and change goOnNote in the file too.",
    "When rules change on the server, pass the new ones. They replace what people are changing.",
  ],
  related: ["usage-billing", "billing-overview", "budget-report", "usage-meter", "money-input"],
};
