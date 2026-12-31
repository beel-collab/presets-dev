import type { ComponentDocs } from "./types";

export const usageMeter: ComponentDocs = {
  name: "usage-meter",
  whenToUse: ["How much of a plan or a limit is used, such as storage, seats or agent runs.", "What takes up the space, so people know what to clean up."],
  whenNotToUse: [
    "Work that is going on. Use a progress bar.",
    "A number that has no limit. Use a stat card.",
    "How a number changes over time. Use a line chart.",
  ],
  examples: [
    { title: "Storage", description: "Large, for a card that is about it. Point at a row to find its part in the bar.", file: "examples/usage-meter/basic.tsx" },
    { title: "Close to the limit, and over it", description: "It says so in words. Only over the limit is red.", file: "examples/usage-meter/limits.tsx" },
    { title: "Making room", file: "examples/usage-meter/change.tsx" },
  ],
  parts: [
    {
      name: "UsageMeter",
      props: [
        { name: "label", type: "string", description: "What is being used, such as \"Storage\"." },
        { name: "parts", type: "{ label, value }[]", description: "What fills it, in the order you want. The list is left out for one part. More than five are added up as \"Other\"." },
        { name: "limit", type: "number", description: "The most people can use." },
        { name: "near", type: "number", default: "0.8", description: "From which share it says that it is almost full." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the numbers, such as { style: \"unit\", unit: \"gigabyte\" }." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for the numbers." },
        { name: "size", type: "\"default\" | \"lg\"", default: "\"default\"", description: "lg makes the used amount the largest thing. Use it when the card or page is about this limit." },
        { name: "action", type: "ReactNode", description: "A button, such as the one to get more." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "A meter that says the amount, the limit and what is left in words.",
    "Each part has its own shade of one color, with a gap in between, and its name and number are in the list in the same order. Pointing at a part shows nothing that is not written.",
  ],
  aiNotes: [
    "All values and the limit use the same unit. Turn bytes into gigabytes before you pass them.",
    "Labels must be different from each other. They are used as keys.",
    "Put the largest part first. The shades always go from strong to pale, so the strongest one is what matters most.",
    "Values can go over the limit. Do not cap them, the meter shows how much it is over.",
    "The words such as \"left\" and \"over the limit\" are English and live in the component. Change them there.",
    "For an unlimited plan, use a stat card. limit is needed.",
  ],
  related: ["progress", "stat-card", "card", "spend-alert"],
};
