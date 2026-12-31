import type { ComponentDocs } from "./types";

export const creditCardStack: ComponentDocs = {
  name: "credit-card-stack",
  whenToUse: ["Two to six saved payment cards, where people choose the one to use.", "The cards of one person on an account page or in a banking app."],
  whenNotToUse: [
    "Typing in a new card. Use the checkout.",
    "Money, transfers and cards together. Use the wallet.",
    "Cards to keep or skip, one after the other. Use a card stack.",
    "A plain list in a small form. Use radio cards.",
  ],
  examples: [
    { title: "Four cards", description: "Press a card and it comes to the front, and the light moves over it.", file: "examples/credit-card-stack/basic.tsx" },
    { title: "Choose how to pay", file: "examples/credit-card-stack/pay.tsx" },
  ],
  parts: [
    {
      name: "CreditCardStack",
      description: "It also takes the props of a Base UI radio group, such as name and disabled.",
      props: [
        {
          name: "cards",
          type: "CreditCard[]",
          description: 'Each has id, name and last4, and may have holder, expires, logo and color. The metals are "steel", "graphite", "brass" and "ink". The dyed ones are "blue", "teal", "green", "purple", "orange" (copper), "yellow" (gold) and "pink" (rose gold).',
        },
        { name: "value", type: "string", description: "The id of the card in front, when you keep it yourself." },
        { name: "defaultValue", type: "string", default: "The last card", description: "The card in front at first." },
        { name: "onValueChange", type: "(id: string) => void", description: "Runs when another card comes to the front." },
        { name: "aria-label", type: "string", default: '"Payment cards"', description: "The name that screen readers say." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the card in front." },
    { keys: "Arrow keys", action: "Bring the next or the one before to the front." },
  ],
  accessibility: ["The cards are radio buttons. Each one is named by its name and last four digits.", "With reduced motion the cards change places at once."],
  aiNotes: [
    "Never pass, store or log a whole card number. Your payment service gives you the last four digits and the date.",
    "The card in front is the chosen one. Do not add a check mark or a radio dot.",
    "Give a card a fixed color when cards can be added or removed. Without one, the color comes from its place in the list.",
    "Write on the button which card is used, as in the second example.",
    "logo is your own mark, an svg in currentColor. Do not draw logos of banks or card companies unless you may use them.",
    "Two or three metals in one stack look best. The cards look the same in light and dark on purpose.",
  ],
  related: ["wallet", "checkout", "radio-cards", "card-stack"],
};
