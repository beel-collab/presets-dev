import type { ComponentDocs } from "./types";

export const quantityStepper: ComponentDocs = {
  name: "quantity-stepper",
  whenToUse: [
    "Adding a product and changing how many, in a shop, a menu or a cart.",
    "Lists where most rows are at zero.",
  ],
  whenNotToUse: [
    "Large numbers, or numbers people type. Use a number field.",
    "Yes or no. Use a switch or a checkbox.",
  ],
  examples: [
    { title: "Order", file: "examples/quantity-stepper/order.tsx" },
    { title: "In a form", file: "examples/quantity-stepper/in-a-form.tsx" },
  ],
  parts: [
    {
      name: "QuantityStepper",
      props: [
        { name: "aria-label", type: "string", description: "What is counted, such as the product name. Not needed inside a Field with a FieldLabel." },
        { name: "defaultValue", type: "number", default: "0", description: "The count at first." },
        { name: "value", type: "number", description: "The count, when you control it." },
        { name: "onValueChange", type: "(value: number) => void", description: "Called when the count changes. 0 means removed." },
        { name: "max", type: "number", default: "99", description: "The highest count, such as what is in stock." },
        { name: "label", type: "string", default: "\"Add\"", description: "The text of the button at zero." },
        { name: "required", type: "boolean", default: "false", description: "At least one is needed to submit the form." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims it and blocks both buttons." },
        { name: "className", type: "string", description: "The size stays the same in every state. Set a width such as w-36 for a longer label." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Adds the first one, then one more. On minus, takes one away." },
    { keys: "Tab", action: "Moves between minus and plus." },
  ],
  accessibility: [
    "The Add button and the plus button are the same button, so focus stays on it.",
    "Taking away the last one moves focus to the Add button.",
    "The new count is read out. So is reaching the limit and removing.",
    "Holding plus or minus keeps counting. Holding minus stops at one, so nothing is removed by accident.",
    "On touch screens the buttons are 44px.",
  ],
  aiNotes: [
    "Give each one an aria-label with the product name. Without it, every button in a list is only “Add”.",
    "onValueChange can run many times while a button is held. Update the screen at once, and wait a moment before you save to a server.",
    "Set max to what is in stock, and check the stock again on the server.",
    "In a form it sends the count as text, such as \"2\". Turn it into a number.",
    "At 0 the row can stay in the list. If you take it out, move focus to the next row or the title yourself.",
  ],
  related: ["number-field", "button", "field"],
};
