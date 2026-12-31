import type { ComponentDocs } from "./types";

export const cardStack: ComponentDocs = {
  name: "card-stack",
  whenToUse: ["Many quick yes or no answers, one at a time, such as places to visit or photos to keep.", "Going through what an AI found or suggested, before it counts."],
  whenNotToUse: ["People need to compare the cards. Use product-list or a table.", "One important decision. Use approval or dialog.", "Only looking through pictures. Use carousel.", "Payment cards to choose from. Use a credit card stack."],
  examples: [
    { title: "Choose together", description: "Drag a card to a side, press a button, or use the left and right arrow keys.", file: "examples/card-stack/basic.tsx" },
    { title: "Tasks an AI found", description: "With your own words on the buttons.", file: "examples/card-stack/tasks.tsx" },
  ],
  parts: [
    {
      name: "CardStack",
      props: [
        { name: "items", type: "Item[]", description: "All cards, the first one on top. Add more at the end when they arrive." },
        { name: "getKey", type: "(item: Item) => string", description: "What makes a card different from all others, usually its id." },
        { name: "getName", type: "(item: Item) => string", description: "What screen readers call a card." },
        { name: "children", type: "(item: Item) => ReactNode", description: "Draws one card." },
        { name: "label", type: "string", description: "What people decide on." },
        { name: "onDecide", type: '(item: Item, choice: "keep" | "skip") => void', description: "Called for each decision. Save it here." },
        { name: "onUndo", type: '(item: Item, choice: "keep" | "skip") => void', description: "Called with the card that comes back, and what it was." },
        { name: "keepLabel / skipLabel", type: "string", default: '"Keep" / "Skip"', description: "The words on the buttons, and on a card that is dragged to a side." },
        { name: "end", type: "(kept: Item[]) => ReactNode", description: "What shows when no card is left. It gets the cards people kept." },
      ],
    },
  ],
  keyboard: [
    { keys: "Right arrow", action: "Keeps the top card." },
    { keys: "Left arrow", action: "Skips the top card." },
    { keys: "Backspace, or Ctrl or Cmd + Z", action: "Brings the last card back." },
  ],
  accessibility: [
    "The buttons and the keys do everything that dragging does.",
    "The focus stays on the pile or the button, so the next card can be decided right away.",
    "After each decision it says what happened and the name of the next card.",
    "Cards under the top one cannot be reached and are not read out.",
    "With reduced motion the cards do not fly, they are gone at once.",
  ],
  aiNotes: [
    "Do not take a card out of items when it is decided. The stack remembers the decisions itself, and undo needs the card.",
    "To start again, give the stack a new key.",
    "Give all cards the same height, with a fixed picture shape and truncated text. Otherwise the buttons under the pile jump.",
    "Keep is always to the right and skip to the left, also in languages from right to left.",
    "Decisions are saved only if you do it in onDecide. Take them back in onUndo.",
    "Pictures inside a card need draggable={false}, or the browser drags the picture and not the card.",
  ],
  related: ["approval", "approval-queue", "carousel", "checklist", "credit-card-stack"],
};
