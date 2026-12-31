import type { ComponentDocs } from "./types";

export const planMatrix: ComponentDocs = {
  name: "plan-matrix",
  whenToUse: ["Every feature of your own two to four plans, below the prices.", "A page where people move to another plan and look for what changes."],
  whenNotToUse: [
    "Plans with a price, a few features and a button. Use pricing.",
    "Your product next to others, as a finished page section. Use a comparison table.",
    "What one person wins or loses when they change plans. Use plan comparison.",
    "Your own data in rows. Use a table.",
  ],
  examples: [
    { title: "Three plans", description: "The switch hides what is the same in all plans.", file: "examples/plan-matrix/basic.tsx" },
    { title: "With buttons and closed groups", file: "examples/plan-matrix/choose.tsx" },
  ],
  parts: [
    {
      name: "PlanMatrix",
      props: [
        { name: "label", type: "string", description: 'What the table compares, such as "Plans". Screen readers say it.' },
        { name: "plans", type: "{ name: string; price?: ReactNode; action?: ReactNode }[]", description: "The columns. action is a small button or link to choose the plan." },
        {
          name: "groups",
          type: "{ title: string; closed?: boolean; rows: { label: string; hint?: string; values: (string | boolean)[] }[] }[]",
          description: "The features. Each row has one value for each plan. true and false show a check and a dash.",
        },
        { name: "highlight", type: "string", description: "The name of the plan with a color behind it." },
        { name: "highlightLabel", type: "string", description: "A few letters above that plan that say why it has a color, such as Most chosen or Your plan." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the switch, the plan buttons and the groups." },
    { keys: "Space", action: "Turns the switch on or off." },
    { keys: "Enter or Space", action: "Opens or closes a group." },
  ],
  accessibility: [
    "It is a real table with row and column headers, also on a phone.",
    "Check marks and dashes are read as Yes and No.",
    "Rows that are hidden are skipped, and screen readers hear that the switch hides them.",
  ],
  aiNotes: [
    "Every row needs exactly as many values as there are plans, in the same order.",
    "Values are the same only when they are written the same. Write No limit everywhere, not Unlimited in one place.",
    "Titles of groups and names of plans must be different from each other. They are used as keys.",
    "The names stick to the top of the page while people scroll. That does not work inside a parent with overflow hidden or auto. Use overflow-clip there.",
    "Under a sticky site header, set the CSS variable --header-height on a parent to the height of that header.",
    "With more than four plans the columns get too narrow on a phone.",
  ],
  related: ["pricing", "comparison-table", "plan-comparison", "billing-toggle", "table"],
};
