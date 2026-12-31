import type { ComponentDocs } from "./types";

export const billingToggle: ComponentDocs = {
  name: "billing-toggle",
  whenToUse: ["Above prices that people can pay by the month or by the year.", "In a checkout, to change how often people pay."],
  whenNotToUse: [
    "A whole pricing section with plans. Use pricing.",
    "Another choice, or more than two periods. Use a segmented control.",
    "Turning something on or off. Use a switch.",
  ],
  examples: [
    { title: "With prices", description: "The prices roll to the new number.", file: "examples/billing-toggle/basic.tsx" },
    { title: "In a checkout", description: "Full width, with the saving in dollars.", file: "examples/billing-toggle/checkout.tsx" },
    { title: "Your own words", description: "In another language, and as a form field.", file: "examples/billing-toggle/words.tsx" },
  ],
  parts: [
    {
      name: "BillingToggle",
      description: "It also takes the props of SegmentedControl, such as name, disabled and className.",
      props: [
        { name: "value", type: '"monthly" | "yearly"', description: "The chosen period, when you keep it yourself." },
        { name: "defaultValue", type: '"monthly" | "yearly"', default: '"monthly"', description: "The first period, when it keeps the choice by itself." },
        { name: "onValueChange", type: '(period: "monthly" | "yearly") => void', description: "Runs when people choose." },
        { name: "saving", type: "ReactNode", description: 'What people save when they pay yearly, such as "Save 20%". Leave it out if they save nothing.' },
        { name: "labels", type: "{ monthly: string; yearly: string }", default: '"Monthly" and "Yearly"', description: "Your own words, for example in another language." },
        { name: "aria-label", type: "string", default: '"Billing period"', description: "The name that screen readers say." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chosen period." },
    { keys: "Arrow keys", action: "Choose the other period." },
  ],
  accessibility: ["It is a group of two radio buttons with a name.", "The saving is part of the name of the yearly choice, so everyone hears it."],
  aiNotes: [
    "It does not know your prices. Keep the period in state and show the price that belongs to it.",
    "Work the saving out from your real prices. If plans save different amounts, write \"Save up to 20%\".",
    "Show both prices per month, and say below what is really paid: \"$288 billed once a year\".",
    "The values are monthly and yearly. If your payment service says month and year, translate them when you send the order.",
    "Use AnimatedCounter for the price if it should roll to the new number.",
  ],
  related: ["segmented-control", "pricing", "pricing-calculator", "animated-counter"],
};
