import type { ComponentDocs } from "./types";

export const numberField: ComponentDocs = {
  name: "number-field",
  whenToUse: [
    "Amounts people change in small steps, such as seats, guests or a price.",
  ],
  whenNotToUse: [
    "Phone numbers, card numbers, codes and years. Use an input with inputMode=\"numeric\".",
    "Large ranges where the exact number does not matter. A slider is easier.",
  ],
  examples: [
    { title: "Seats and price", file: "examples/number-field/basic.tsx" },
    { title: "Price", description: "Shows the number as money.", file: "examples/number-field/price.tsx" },
    { title: "Disabled", file: "examples/number-field/disabled.tsx" },
  ],
  parts: [
    {
      name: "NumberField",
      props: [
        { name: "defaultValue", type: "number", description: "The number at first." },
        { name: "value", type: "number | null", description: "The number, when you control it. null means empty." },
        { name: "onValueChange", type: "(value: number | null) => void", description: "Called when the number changes." },
        { name: "min / max", type: "number", description: "The lowest and highest number allowed." },
        { name: "step", type: "number", default: "1", description: "How much each press changes the number." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How the number looks, such as money or percent." },
        { name: "locale", type: "string", description: "The language used for the format, such as \"en-US\"." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims the field and blocks changes." },
        { name: "...props", type: "Base UI NumberField.Root props", description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [
    { keys: "Up / Down arrow", action: "Changes the number by one step." },
    { keys: "Shift + Up / Down arrow", action: "Changes the number by 10." },
    { keys: "Home / End", action: "Goes to the lowest or highest number, if set." },
  ],
  accessibility: [
    "People can always type the number instead of pressing the buttons.",
    "The plus and minus buttons have names for screen readers. They are skipped by Tab, because the arrow keys do the same.",
    "Phones show a number keyboard.",
  ],
  aiNotes: [
    "Put it inside a Field with a FieldLabel, or give it an aria-label.",
    "onValueChange gives a number or null, not text. Handle null, which means the box is empty.",
    "Set min and max when there are real limits, and say what they are in a FieldDescription.",
    "When you use format, set locale too, so the server and the browser show the same text.",
  ],
  related: ["quantity-stepper", "money-input", "slider", "scrub-input", "field"],
};
