import type { ComponentDocs } from "./types";

export const promoCode: ComponentDocs = {
  name: "promo-code",
  whenToUse: ["A discount code in a checkout or on a billing page.", "A code from an invitation, a partner or a school."],
  whenNotToUse: ["A code that people get by email or phone to sign in. Use a code field.", "A discount everybody gets. Take it off the price at once."],
  examples: [
    { title: "Basic", description: "A code that works turns into a ticket. A wrong one says why.", file: "examples/promo-code/basic.tsx" },
    { title: "States", description: "Closed, with a discount from before, and with one that people cannot remove themselves.", file: "examples/promo-code/states.tsx" },
  ],
  parts: [
    {
      name: "PromoCode",
      props: [
        { name: "onApply", type: "(code, signal) => Promise<PromoDiscount>", description: "Checks the code on your server. Throw an error with words that help when it does not work." },
        { name: "onRemove", type: "(discount) => Promise<unknown>", description: "Takes the discount off on your server. Throw an error when it did not work." },
        { name: "value", type: "PromoDiscount | null", description: "The discount that counts now, when you control it: { code, label, saving }." },
        { name: "defaultValue", type: "PromoDiscount | null", default: "null", description: "A discount from before." },
        { name: "onValueChange", type: "(value) => void", description: "Called when a code works, and when it is removed. Use it to write the new total." },
        { name: "defaultOpen", type: "boolean", default: "false", description: "Shows the field from the start, in place of a quiet button." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter", action: "Checks the code." },
    { keys: "Tab", action: "Moves from the field to Apply, or to the button that removes the discount." },
  ],
  accessibility: [
    "The answer is said out loud, and the field knows its error.",
    "After a wrong code the focus goes back to the field. After a right one it goes to the button that removes it.",
    "With reduced motion nothing shakes.",
  ],
  aiNotes: [
    "Always check the code on the server, and work out the total there too. saving is only text.",
    "Throw errors with the reason in them, such as an end date. The words of the error are shown as they are.",
    "Keep it closed in a checkout. An open field makes people leave to look for a code.",
    "It has a form of its own, so do not put it inside another form element. Put it next to that form.",
  ],
  related: ["order-summary", "checkout", "code-field", "ticket"],
};
