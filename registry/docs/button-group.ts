import type { ComponentDocs } from "./types";

export const buttonGroup: ComponentDocs = {
  name: "button-group",
  whenToUse: [
    "Two to five buttons that do one job together, such as previous, today and next.",
    "A split button: one main action, and a menu with close alternatives.",
  ],
  whenNotToUse: [
    "Switching between views. Use tabs.",
    "Picking one value in a form. Use a radio group.",
    "Buttons that do unrelated things, such as Save and Cancel. Leave space between them.",
  ],
  examples: [
    { title: "Moving through weeks", description: "Three buttons that do one job, next to what they change.", file: "examples/button-group/basic.tsx" },
    { title: "Split button", description: "The main action next to a dropdown menu.", file: "examples/button-group/split.tsx" },
    { title: "Vertical", file: "examples/button-group/vertical.tsx" },
  ],
  parts: [
    {
      name: "ButtonGroup",
      description: "Joins the buttons inside it.",
      props: [
        { name: "aria-label", type: "string", description: "Names the group for screen readers." },
        { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Whether the buttons sit in a row or a column." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the next button. Each one is its own stop." },
    { keys: "Enter or Space", action: "Presses the button. On the arrow of a split button, opens the menu." },
  ],
  accessibility: [
    "The buttons are a group with the name you give in aria-label.",
    "The focus outline is drawn above the neighboring buttons, so it is never cut off.",
  ],
  aiNotes: [
    "Always pass an aria-label. Icon-only buttons inside need their own aria-label too.",
    "Put each Button directly inside ButtonGroup. A wrapper div around one button breaks the join. DropdownMenu is fine, because it adds no element.",
    'Use the same variant and size for all buttons. The line between them has the color of their text.',
    "In a split button, the main button does the usual thing at once. Put only close alternatives in the menu, not unrelated actions.",
    "Do not add rounded or margin classes to the buttons. The group sets the corners and the lines.",
  ],
  related: ["button", "dropdown-menu", "tabs"],
};
