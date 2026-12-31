import type { ComponentDocs } from "./types";

export const budgetReport: ComponentDocs = {
  name: "budget-report",
  whenToUse: ["A budget with a plan for each month, where people ask how it will end and why.", "Projects, teams or whole companies that compare planned with spent."],
  whenNotToUse: ["Costs without a plan. Use a table or a bar chart.", "What changed in the income. Use revenue changes.", "How full one limit is. Use a usage meter."],
  examples: [
    {
      title: "Budget report",
      description: "One line is the plan of every area. Choose how the rest of the year goes, and open an area to see why it is off. Switch to 2025 for a year that is over.",
      file: "examples/budget-report/basic.tsx",
    },
  ],
  parts: [
    {
      name: "BudgetReport",
      props: [
        { name: "months", type: "string[]", description: 'Leave it out while you load. The months of the plan, such as "2026-01", oldest first. The year can start in any month.' },
        { name: "areas", type: "BudgetArea[]", description: "Leave it out while you load. The areas. Each has lines with a name, a planned amount for each month, a spent amount for each month that is over, an optional note that says why it is off, and once for costs that do not repeat." },
        { name: "title", type: "string", description: "The name at the top." },
        { name: "format", type: "Intl.NumberFormatOptions", default: "whole dollars", description: "How to write the money." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when months or areas are missing." },
        { name: "failed", type: "boolean", default: "false", description: "Says that loading did not work." },
        { name: "onRetry", type: "() => void", description: "Adds a button to try again when loading failed." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for money and dates." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the choice for the rest of the year, then through the areas and the months of the open one." },
    { keys: "Enter or Space", action: "Opens or closes an area." },
    { keys: "Left / Right arrow", action: "On the months, goes to the month before or after. The costs beside it follow." },
    { keys: "Escape", action: "On the months, goes back to the whole year." },
  ],
  accessibility: [
    "Over and under are words beside the red and green, and the part over the plan starts after the line of the plan.",
    "The months are a slider that says the month, what it cost and what was planned.",
    "With reduced motion the bars change at once.",
  ],
  aiNotes: [
    "Pass whole amounts. With cents, the rounded numbers on the screen may not add up. For cents, change format and round each amount to cents first.",
    "spent has one number for each month that is over, also when it is 0. The longest list decides how many months are over. Do not add a month before it is over.",
    "At this pace means: what is still planned, times how far the last three months of that line were off. Change it in budget-report-sums.ts. Set once on lines such as repairs, where one bad month says nothing about the next.",
    "The bars compare each area with its own plan. A long bar does not mean a lot of money.",
    "Write the note for a line when it is off. Without it people see how much, but not why.",
    "Nothing is saved. It only shows numbers.",
  ],
  related: ["revenue-changes", "metric-explorer", "goals", "bar-chart", "spend-alert"],
};
