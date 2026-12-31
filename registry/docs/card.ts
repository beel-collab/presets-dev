import type { ComponentDocs } from "./types";

export const card: ComponentDocs = {
  name: "card",
  whenToUse: [
    "Items in a grid, such as plans, projects or posts.",
    "A group of details that belongs together on a busy page.",
  ],
  whenNotToUse: [
    "Wrapping every section of a page. Use spacing and headings.",
    "A card inside another card.",
  ],
  examples: [
    { title: "Basic", file: "examples/card/basic.tsx" },
    { title: "Title and text only", file: "examples/card/simple.tsx" },
    { title: "The whole card is a link", description: "The link covers the card, so there is still only one link.", file: "examples/card/link.tsx" },
  ],
  parts: [
    { name: "Card", description: "The box. Its parts are spaced for you, and you can leave any of them out." },
    { name: "CardHeader", description: "Holds the title and description." },
    {
      name: "CardTitle",
      props: [
        { name: "as", type: "\"h1\" | \"h2\" | \"h3\" | \"h4\" | \"p\"", default: "\"h3\"", description: "The heading level that fits your page." },
      ],
    },
    { name: "CardDescription", description: "One line under the title." },
    { name: "CardContent", description: "The main content." },
    { name: "CardFooter", description: "Actions. It stays at the bottom when cards in a row have different heights." },
  ],
  keyboard: [],
  accessibility: [
    "The title is a real heading. Pick the level with as.",
    "A card is not focusable by itself. Put a link or button inside.",
  ],
  aiNotes: [
    "Set as on CardTitle so headings go in order: h2, then h3, then h4.",
    "Do not put onClick on a Card. Use the link pattern from the examples.",
    "Do not change the padding for each card. Keep cards in a group the same.",
  ],
  related: ["badge", "button"],
};
