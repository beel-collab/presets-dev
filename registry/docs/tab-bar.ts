import type { ComponentDocs } from "./types";

export const tabBar: ComponentDocs = {
  name: "tab-bar",
  whenToUse: ["The three to five main places of an app on a phone, close to the thumb."],
  whenNotToUse: [
    "Parts of one page. Use tabs.",
    "Choosing how something looks, such as list or grid. Use a segmented control.",
    "The menu of a website on a computer. Use a navigation menu or the top bar block.",
  ],
  examples: [
    { title: "Basic", description: "Press a place. The mark glides there and shows its word.", file: "examples/tab-bar/basic.tsx" },
    { title: "With links", file: "examples/tab-bar/links.tsx" },
  ],
  parts: [
    {
      name: "TabBar",
      props: [
        { name: "items", type: "{ value, label, icon, href?, count? }[]", description: "Three to five places. With href it is a link, without it a button. count shows how many things wait there." },
        { name: "value", type: "string", description: "The value of the open place." },
        { name: "onValueChange", type: "(value: string) => void", description: "Called when people press a place." },
        { name: "className", type: "string", description: "Where it stands, such as \"fixed inset-x-4 bottom-4 mx-auto\"." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab / Shift + Tab", action: "Moves between the places." },
    { keys: "Enter or Space", action: "Opens the place. A link opens with Enter." },
  ],
  accessibility: [
    "Every place has its word for screen readers, also when only the icon shows.",
    "The open place is marked with aria-current. It also shows its word, so color is not the only sign.",
    "The number is read as \"2 new\".",
    "With reduced motion the mark is there at once.",
  ],
  aiNotes: [
    "You hold value. The bar does not change by itself: set it in onValueChange or take it from the router.",
    "It has no place of its own. Add \"fixed inset-x-4 bottom-4 mx-auto\", and room under your page so the last lines are not behind it.",
    "Keep labels to one short word. Longer ones are cut.",
    "Hide it on wide screens, such as with md:hidden, and show a sidebar or a top bar there.",
  ],
  related: ["tabs", "segmented-control", "navigation-menu", "top-bar"],
};
