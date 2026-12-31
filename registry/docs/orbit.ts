import type { ComponentDocs } from "./types";

export const orbit: ComponentDocs = {
  name: "orbit",
  whenToUse: ["Apps that work with your product, to look at one by one.", "The people around a project, the closest ones in the first ring."],
  whenNotToUse: ["A list to search or to compare. Use connect-apps or a table.", "More than about 30 things. Nobody finds one in there.", "Logos that only have to be seen. Use logos."],
  examples: [
    { title: "Apps to connect", description: "Choose one. Its ring turns the short way, and the text below follows. The filter lets the others step back.", file: "examples/orbit/basic.tsx" },
    { title: "A team", description: "Each person has a ring of their own choice.", file: "examples/orbit/team.tsx" },
  ],
  parts: [
    {
      name: "Orbit",
      description: "A group of radio buttons in rings. The chosen one comes to the top.",
      props: [
        { name: "items", type: "{ value: string; label: string; icon: ReactNode; mark?: string; ring?: number; faded?: boolean }[]", description: "The things around the center. mark is one word that shows as a check, such as Connected. ring 0 is next to the center. faded lets an item step back, such as when a filter leaves it out." },
        { name: "center", type: "ReactNode", description: "What everything belongs to, such as your logo or a short name." },
        { name: "value", type: "string", description: "The chosen item. Use it with onValueChange." },
        { name: "defaultValue", type: "string", description: "The item that is chosen first, when you do not keep the value yourself." },
        { name: "onValueChange", type: "(value: string) => void", description: "Called when people choose another item." },
        { name: "aria-label", type: "string", description: "What the items are, such as Apps that work with Presets." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chosen item." },
    { keys: "Arrow keys", action: "Choose the next or the previous item. The ring turns along." },
  ],
  accessibility: [
    "Items are real radio buttons with a name. A mark is part of the name.",
    "The name of a sign shows on hover and focus. The name of the chosen one belongs in the text beside it, so it is there on a phone too.",
    "The chosen item has a ring and a line to the center, not only a color.",
    "With reduced motion the rings are in place at once, and nothing turns by itself in any case.",
  ],
  aiNotes: [
    "It only shows what is chosen. Put the name and the text for it beside or below, as in the examples, with aria-live on them.",
    "Always give it an aria-label.",
    "Give it a chosen item from the start. An orbit without one says nothing.",
    "Do not add a loop that keeps the rings turning. People cannot press what moves.",
    "Set its size with max-w on className. It is always a square.",
    "icon is decoration. Do not put text for screen readers in it, because label is already the name.",
  ],
  related: ["connect-apps", "logos", "avatar-group", "radio-cards"],
};
