import type { ComponentDocs } from "./types";

export const pricing: ComponentDocs = {
  name: "pricing",
  whenToUse: [
    "A pricing page, or the pricing part of a landing page.",
    "Two to four plans that people compare side by side.",
    "Menus, classes or packages with one price each.",
  ],
  whenNotToUse: [
    "One product with one price. Use a card.",
    "Comparing dozens of features. Add a plan matrix below it.",
  ],
  examples: [
    { title: "By month or year", file: "examples/pricing/basic.tsx" },
    { title: "One price for each", description: "For a dinner, a class or a tour, where nothing comes back every month.", file: "examples/pricing/once.tsx" },
    { title: "Two plans", description: "Without yearly prices there is no switch. A plan can say something in place of a price.", file: "examples/pricing/two.tsx" },
  ],
  parts: [
    {
      name: "Pricing",
      props: [
        { name: "title", type: "string", description: "The title above the plans." },
        { name: "text", type: "ReactNode", description: "One or two sentences below the title." },
        { name: "plans", type: "PricingPlan[]", description: "The smallest first. Two to four is best, and the columns follow the number." },
        { name: "currency", type: "string", default: '"USD"', description: "Three letters. It also decides how many decimals there are." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language the prices are written in." },
        { name: "children", type: "ReactNode", description: "Shown below the plans, such as a word about tax." },
        { name: "id", type: "string", default: '"pricing"', description: "For links to this part of the page." },
      ],
    },
    {
      name: "PricingPlan",
      description: "The type of one plan.",
      props: [
        { name: "name", type: "string", description: "The name of the plan." },
        { name: "description", type: "string", description: "One line about who it is for." },
        { name: "monthly", type: "number", description: "The price for one month in the smallest unit, so 3000 is $30. 0 is free." },
        { name: "yearly", type: "number", description: "The price for one month when people pay for a year. The total and what it saves are worked out for you. The switch only shows when a plan has it." },
        { name: "amount", type: "number", description: "One price that does not come every month, in the smallest unit. Use it in place of monthly." },
        { name: "per", type: "string", description: "What the amount is for, such as “per person”." },
        { name: "price", type: "string", description: "Words in place of a number, such as “Let’s talk”. Leave monthly and amount out then." },
        { name: "features", type: "string[]", description: "What is included." },
        { name: "action", type: "{ label, href }", description: "The link of the plan." },
        { name: "highlight", type: "string", description: "Marks this plan, such as “Most popular”." },
      ],
    },
  ],
  keyboard: [
    { keys: "Left / Right arrow", action: "Moves between Monthly and Yearly." },
    { keys: "Enter or Space", action: "Shows the prices for that period." },
    { keys: "Tab", action: "Moves through the plan links." },
  ],
  accessibility: [
    "The plans are a list, and each plan name is a heading.",
    "The recommended plan is marked with words, not only with a color.",
    "It adjusts to the space it is in, so it also works in a narrow column.",
  ],
  aiNotes: [
    "Pass only real plans, prices, features and links. Ask the user if you do not know them.",
    "Prices are whole numbers in the smallest unit: 3000 is $30. The note about what a year saves comes from them, so do not write your own.",
    "Use highlight, such as “Most popular”, only if it is true, and on one plan at most.",
    "Start each plan label with a verb, such as “Choose Team”, so the links make sense on their own.",
    "If there are only monthly prices, leave yearly out. The switch goes away by itself.",
    "The title is an h2. Keep one h1 above it on the page.",
  ],
  related: ["card", "tabs", "badge", "button", "billing-toggle", "plan-matrix", "pricing-calculator"],
};
