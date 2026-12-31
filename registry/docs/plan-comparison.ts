import type { ComponentDocs } from "./types";

export const planComparison: ComponentDocs = {
  name: "plan-comparison",
  whenToUse: ["Letting a customer change to a bigger or smaller plan, or pay for a year at once.", "Showing the exact amount of today before people agree to it."],
  whenNotToUse: ["A price page for people who are not customers yet. Use pricing.", "Comparing yourself with other companies. Use a comparison table.", "Ending a plan. Use cancel plan."],
  examples: [
    {
      title: "Plan comparison",
      description: "Go from Business to Starter and see the lines turn around. Then try Yearly.",
      file: "examples/plan-comparison/basic.tsx",
    },
  ],
  parts: [
    {
      name: "PlanComparison",
      props: [
        { name: "plans", type: "Plan[]", description: "Leave it out while you load. The smallest first. Each has an id, a name, and a price for a month and for a year, without tax." },
        { name: "features", type: "PlanFeature[]", description: "Leave it out while you load. One line for each difference: true or false, a limit, or null for no limit. With used and tooMany it warns when a smaller plan does not fit." },
        { name: "current", type: "CurrentPlan", description: "Leave it out while you load. The plan of today, how often it is paid, and the first and last day of the time that is paid." },
        { name: "waiting", type: "{ plan: string; period: Period }", description: "A smaller plan people chose before, that starts when the paid time is over." },
        { name: "today", type: "string", description: 'The day of today, such as "2026-12-23". It decides how much of the old plan is left.' },
        { name: "taxRate", type: "number", description: "In hundredths of a percent, so 8.25% is 825." },
        { name: "onChangePlan", type: "(change: PlanChange) => Promise<unknown>", description: "Makes the change, with the plan, the period, the day it starts and the amount of today. Throw an error when it did not work." },
        { name: "onKeepPlan", type: "() => Promise<unknown>", description: "Takes back a change that has not started yet. Throw an error when it did not work." },
        { name: "currency", type: "string", default: '"USD"', description: "Three letters. It also decides how many decimals there are." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for money, numbers and dates." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when plans, features or current are missing." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves from the period to the plans and to the button." },
    { keys: "Arrow keys", action: "Choose another period or another plan. Nothing changes until people press the button." },
  ],
  accessibility: [
    "Each line starts with You get or You lose for screen readers. For everybody else it is a plus or a minus, so it does not need color.",
    "After a change the focus goes to the result, because the button is gone.",
    "Things that stay the same are in one sentence, so nobody has to compare two long lists.",
  ],
  aiNotes: [
    "onChangePlan and onKeepPlan have to change the plan on your server. The page says so only after they are done.",
    "When a smaller plan is still to come, pass it in waiting, or people cannot take it back after a reload.",
    "Work out today on your server, in the time zone of your company. The amounts depend on it.",
    "The rule is in getQuote in plan-comparison-sums.ts: a bigger plan or a change to yearly starts today, and the unused days of the old plan are taken off. A smaller plan starts when the paid time is over, and costs nothing today.",
    "Your payment provider may count in seconds and not in days, so its amount can differ by some cents. Ask it for the real amount and show that, or use the same rule on your server.",
    "Plans have to go from small to big. The order decides what counts as bigger, not the price.",
    "Use the ids of the plans as keys in values of each feature, for every plan.",
    "Prices are whole cents without tax. The amount of today and the next one are shown with tax.",
  ],
  related: ["billing-overview", "cancel-plan", "pricing", "comparison-table", "radio-cards", "upgrade-prompt", "pricing-calculator"],
};
