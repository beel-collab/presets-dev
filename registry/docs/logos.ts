import type { ComponentDocs } from "./types";

export const logos: ComponentDocs = {
  name: "logos",
  whenToUse: [
    "Showing which companies use the product, or which tools it works with, often right under the hero.",
  ],
  whenNotToUse: [
    "You have fewer than three customers to show. Use one testimonial.",
    "Companies that have not agreed to be shown.",
    "Logos that lead to a story. Use a logo grid.",
  ],
  examples: [
    { title: "Logos", file: "examples/logos/basic.tsx" },
  ],
  parts: [
    {
      name: "Logos",
      description: "Shows one row for up to six companies on a wide screen, and two in a row on a phone. With no companies it shows nothing.",
      props: [
        { name: "companies", type: "LogoCompany[]", description: "Each one: { name, mark?, logo? }. mark is the path of a 24 × 24 filled icon. logo is the drawn logo, an svg or img, shown instead of both. It is made to fit. Required." },
        { name: "title", type: "string", description: "The small line above the logos. Required." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "The logos are a list, and each one has its name as text or as the text of its picture.",
    "The small line above them is a real heading.",
  ],
  aiNotes: [
    "Never invent customers or show a company as a customer that has not agreed. The example shows tools that an app works with. Ask the user for the real list, or leave this block out.",
    "Use the real logo files in one color. Names in plain letters look like a placeholder.",
    "For logos from files, set logo to an img with the company name as alt text. An inline svg needs role img and an aria-label.",
    "Draw svg logos with currentColor, so they can be seen in both dark and light.",
    "Give every logo about the same height, 32 to 40 pixels, and cut away the empty space around it.",
  ],
  related: ["logo-grid", "testimonials", "hero"],
};
