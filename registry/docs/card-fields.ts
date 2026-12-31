import type { ComponentDocs } from "./types";

export const cardFields: ComponentDocs = {
  name: "card-fields",
  whenToUse: ["Building a payment page before a payment provider is connected.", "Taking a card in a page of your own, next to other fields."],
  whenNotToUse: [
    "A finished page that takes real cards. Use the fields of your payment provider in its place.",
    "Paying for things that get delivered. Use checkout, it has these fields.",
    "Choosing one of the saved cards. Use a credit card stack.",
  ],
  examples: [{ title: "Basic", description: "4242 4242 4242 4242 works with any later date. A number that ends in 0002, such as 4000 0000 0000 0002, is declined.", file: "examples/card-fields/basic.tsx" }],
  parts: [
    {
      name: "CardFields",
      description: "The number, the date and the security code. Put it in a Form.",
      props: [{ name: "...props", type: "div props", description: "The box around the fields. Pass a ref to give the box to your payment provider." }],
    },
    {
      name: "CardPicture",
      description: "A small drawing of a card in your color, without a logo or a number.",
      props: [
        { name: "declined", type: "boolean", default: "false", description: "Adds a red mark on the corner." },
        { name: "className", type: "string", description: "Changes its size." },
      ],
    },
  ],
  keyboard: [{ keys: "Tab", action: "Moves through the three fields." }],
  accessibility: [
    "The fields have the names that browsers know, so people can fill them in with one press.",
    "A mistake is read out with its field, and says what to do.",
    "The spaces in the number come by themselves, and the caret stays where people type.",
  ],
  aiNotes: [
    "It is a stand-in. Replace the whole file with the card fields of your payment provider before anybody pays. Those load from the provider, so a card number never touches your page.",
    "Never send, store or log a card number or a security code. The inputs have no name on purpose, so a form does not include them.",
    "Give the box to a function such as onSaveCard. It saves the card at the provider and gives back a SavedCard: { id, last4, expires, logo }. Only the id goes to your server.",
    "It needs Form from field, so mistakes show below the fields and not in a popup of the browser.",
  ],
  related: ["checkout", "booking", "credit-card-stack", "field", "promo-code", "billing-overview"],
};
