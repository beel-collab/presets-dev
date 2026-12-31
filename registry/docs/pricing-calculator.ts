import type { ComponentDocs } from "./types";

export const pricingCalculator: ComponentDocs = {
  name: "pricing-calculator",
  whenToUse: [
    "A price that depends on how much people use, where visitors ask what they would pay.",
    "Showing at which number the next plan becomes the cheaper one.",
  ],
  whenNotToUse: [
    "Plans with one fixed price. Use pricing.",
    "Customers who already have a plan and want another. Use plan comparison.",
    "What somebody has used this month. Use usage billing.",
    "Buying one more seat. Use the seat manager.",
  ],
  examples: [
    {
      title: "Pricing calculator",
      description: "Move the drivers past 26 and another plan takes over. The map under each slider shows where that happens, and it moves with the other slider.",
      file: "examples/pricing-calculator/basic.tsx",
    },
  ],
  parts: [
    {
      name: "PricingCalculator",
      props: [
        { name: "uses", type: "Use[]", description: "What people have more or less of: name, one, min, max, step, the number to start with, and metered when it is paid each month even with yearly payment. One or two is best." },
        { name: "plans", type: "CalculatorPlan[]", description: "The smallest first: the price of a month when paid monthly or yearly, and for each use how many are included, what a pack more costs, how many are in a pack, and the most people can have." },
        { name: "signUpHref", type: "string", description: "Where people sign up. The plan, the period and the numbers are added, such as ?plan=Crew&period=year&drivers=8." },
        { name: "contactHref", type: "string", description: "For people who need more than the largest number. Without it, that line is not there." },
        { name: "currency", type: "string", default: '"USD"', description: "Three letters. It also decides how many decimals there are." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for money and numbers." },
      ],
    },
    { name: "getCost, getBest and getZones", description: "In pricing-calculator-sums.ts. All sums, in whole cents. Use getCost on your server too, so the bill is what the page said." },
  ],
  keyboard: [
    { keys: "Tab", action: "Goes to the period, then for each use to the number, the slider and the link to the next plan." },
    { keys: "Arrow keys", action: "On a slider or in a number: one step more or less. In the period: monthly or yearly." },
    { keys: "Page up, Page down, Home, End", action: "On a slider: ten steps, or the smallest or largest number." },
    { keys: "Enter", action: "On the name of a plan under a slider: goes to the nearest number where it is cheapest." },
  ],
  accessibility: [
    "Each part of the map is a button. Its name says from which number that plan is cheapest.",
    "When another plan becomes the cheapest, its name is read out. The price is not, because it changes with every step.",
    "Each plan has its name next to its color.",
  ],
  aiNotes: [
    "All prices are whole cents for one month, year too. For $64 a month, paid once a year, write year: 6400, not 76800.",
    "plan.uses has one entry for each entry in uses, in the same order. A missing one breaks the page.",
    "A pack that is started costs the whole price: 1,501 more deliveries with a pack of 100 are 16 packs. If you charge for each single one, set pack to 1. Prices under one cent are not possible, so make the pack larger.",
    "With yearly payment, the plan and everything that is not metered is paid at once for 12 months. Set metered for things you count at the end of a month.",
    "The last plan must have no most, because it is shown when no other plan is possible.",
    "Prices are without tax, and the page does not say so. Add a sentence if your visitors pay tax on top.",
    "Read the plan and the numbers from the address on your sign up page, and work out the price again there.",
  ],
  related: ["pricing", "plan-comparison", "usage-billing", "seat-manager", "slider", "number-field"],
};
