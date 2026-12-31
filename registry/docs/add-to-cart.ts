import type { ComponentDocs } from "./types";

export const addToCart: ComponentDocs = {
  name: "add-to-cart",
  whenToUse: ["Buttons in a shop, when people stay on the page after adding something."],
  whenNotToUse: ["A button that goes to the checkout. Use a button.", "Choosing how many. Use quantity-stepper.", "Saving a favorite. Use a toggle."],
  examples: [
    { title: "A small shop", description: "The picture flies to the cart, and the number changes when it arrives. Undo brings it back.", file: "examples/add-to-cart/basic.tsx" },
    { title: "When it fails", description: "The picture comes back, and the button says why.", file: "examples/add-to-cart/sold-out.tsx" },
  ],
  parts: [
    {
      name: "AddToCart",
      description: "The button at the product. Takes the other props of button too.",
      props: [
        { name: "name", type: "string", description: "The name of the product. Screen readers say it with the button." },
        { name: "onAdd", type: "() => unknown", description: "Puts one in the cart. Return the promise, and throw an Error with a readable message when it fails." },
        { name: "onUndo", type: "() => unknown", description: "Takes that one out again. Called once for each press on Undo." },
        { name: "undoFor", type: "number", default: "5000", description: "How long people can undo, in milliseconds. The time stands still while they point at it or have focus on it." },
        { name: "words", type: "{ added?: string; undo?: string }", default: '"Added", "Undo"', description: "The words after the press." },
        { name: "children", type: "ReactNode", default: '"Add to cart"', description: "The label." },
      ],
    },
    {
      name: "CartButton",
      description: "The cart, with its number. Pictures fly to the closest one people can see. Takes the other props of button too.",
      props: [
        { name: "count", type: "number", description: "How many things are in the cart." },
        { name: "label", type: "string", default: '"Cart"', description: "Its name for screen readers. The number is added." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter / Space", action: "Adds one. Press again to add another one." },
    { keys: "Tab", action: "Moves on to Undo, while it is there." },
  ],
  accessibility: [
    "Screen readers hear that the product is in the cart, or out of it again.",
    "Undo stays as long as it has focus or people point at it. After it, focus goes back to the button.",
    "The name of the cart always has the real number, also while a picture is on its way.",
    "With reduced motion nothing flies, and the number changes at once.",
  ],
  aiNotes: [
    "Put data-product on the element around the photo and the button. The first img in it is the one that flies. Without it, a small square flies from the button.",
    "Render one CartButton anywhere on the page. No provider is needed.",
    "The cart itself is yours: change your state in onAdd and take it back in onUndo. The number waits for the picture by itself, so do not delay it.",
    "When onAdd fails, take the change to your count back yourself, then throw.",
    "Use a function in the state setter, setCart((now) => ...). People press quickly, and the old value would be wrong.",
  ],
  related: ["quantity-stepper", "action-button", "product-list", "toast"],
};
