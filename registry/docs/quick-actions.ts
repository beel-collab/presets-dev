import type { ComponentDocs } from "./types";

export const quickActions: ComponentDocs = {
  name: "quick-actions",
  whenToUse: [
    "Three to five things people often add or start on a page, such as a photo, a cost or a note.",
    "On phones, where the corner is easy to reach with the thumb.",
  ],
  whenNotToUse: [
    "One action. Use a button that says what it does.",
    "Actions for one row in a list. Use a dropdown menu in that row.",
    "Moving between the main pages of an app. Use a bar with links.",
  ],
  examples: [
    { title: "On a list", description: "Press the round button and add something. Switch to “It fails” to see what the page says then.", file: "examples/quick-actions/basic.tsx" },
    { title: "Links on a photo", description: "With its own icon. Each action goes to a page.", file: "examples/quick-actions/links.tsx" },
  ],
  parts: [
    {
      name: "QuickActions",
      description: "The round button and its actions.",
      props: [
        { name: "label", type: "string", description: 'What the button is for, such as "Add". Screen readers say it.' },
        { name: "actions", type: "QuickAction[]", description: "label and icon, with onSelect or href, and disabled if you need it." },
        { name: "icon", type: "ReactNode", default: "a plus", description: "Another icon. It turns into a cross while the actions are open." },
        { name: "className", type: "string", description: 'For the place of the button. "absolute" puts it in the corner of the box around it.' },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Opens the actions." },
    { keys: "Arrow up", action: "Opens them and goes to the one closest to the button." },
    { keys: "Arrow keys, or the first letters", action: "Move between the actions." },
    { keys: "Esc", action: "Closes them and goes back to the button." },
  ],
  accessibility: [
    "The actions are a menu, and every one shows its name. Nobody has to guess an icon.",
    "The button is 56 pixels wide and the actions are 44 pixels high.",
    "It stays above the bar at the bottom of new phones.",
    "With reduced motion, the actions appear at once.",
  ],
  aiNotes: [
    "It is fixed to the corner of the screen. For the corner of a card, pass className=\"absolute\" and give the card relative and overflow-hidden, or the dark layer covers the whole page.",
    "Put it once on a page, outside of lists that scroll.",
    "Leave room at the end of the page, such as pb-24, so the button never covers the last row.",
    "The order matters: the last action is closest to the thumb.",
    "Give every action an icon and a label. The label is also its key, so do not use the same one twice.",
    "When the page has a bar at the bottom, move the button above it with a class such as bottom-20.",
  ],
  related: ["dropdown-menu", "button", "context-menu", "command-menu"],
};
