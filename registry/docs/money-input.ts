import type { ComponentDocs } from "./types";

export const moneyInput: ComponentDocs = {
  name: "money-input",
  whenToUse: [
    "An exact amount of money, such as a price, a refund, a budget or a transfer.",
  ],
  whenNotToUse: [
    "Small counts, such as seats or guests. Use a number field or a quantity stepper.",
    "A rough price range in a filter. Use a slider.",
  ],
  examples: [
    { title: "Send money", description: "The large size, with a currency people can change.", file: "examples/money-input/send.tsx" },
    { title: "Refund", file: "examples/money-input/refund.tsx" },
    { title: "Currencies", description: "Separators, symbol and decimals come from the currency and the language.", file: "examples/money-input/currencies.tsx" },
  ],
  parts: [
    {
      name: "MoneyInput",
      props: [
        { name: "currency", type: "string", default: "\"USD\"", description: "Three letters. Decides the symbol and the number of decimals." },
        { name: "currencies", type: "string[]", description: "Adds a list to change the currency, such as [\"USD\", \"EUR\"]." },
        { name: "onCurrencyChange", type: "(currency: string) => void", description: "Called when people pick another currency. Save it and pass it back as currency." },
        { name: "currencyLabel", type: "string", default: "\"Currency\"", description: "The name of the currency list for screen readers." },
        { name: "size", type: "\"default\" | \"lg\"", default: "\"default\"", description: "Use lg when the amount is the main thing on the page." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "Decides the separators and the side of the symbol." },
        { name: "defaultValue", type: "number", description: "The amount at first, in the smallest unit. 1250 is $12.50." },
        { name: "value", type: "number | null", description: "The amount in the smallest unit, when you control it. null means empty." },
        { name: "onValueChange", type: "(value: number | null) => void", description: "Called when the amount changes, in the smallest unit." },
        { name: "min / max", type: "number", default: "0 / none", description: "The limits, in the smallest unit. A min below 0 allows a minus sign." },
        { name: "required", type: "boolean", default: "false", description: "An amount is needed to submit the form." },
        { name: "placeholder", type: "string", default: "\"0.00\"", description: "Shown when it is empty. Written in the right format by itself." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims the field and blocks changes." },
        { name: "...props", type: "Base UI NumberField.Root props", description: "Everything else is passed through, but not format and step." },
      ],
    },
  ],
  keyboard: [
    { keys: "Up / Down arrow", action: "Changes the amount by 1, such as one dollar." },
    { keys: "Shift + Up / Down arrow", action: "Changes the amount by 10." },
    { keys: ". or ,", action: "Adds the decimal point. When the point is already next, the caret steps over it." },
    { keys: "Backspace", action: "Skips separators, and steps over the decimal point when there are decimals after it." },
    { keys: "Tab", action: "Moves to the amount, then to the currency list when there is one." },
    { keys: "Ctrl or ⌘ + Z", action: "Undoes the last change." },
  ],
  accessibility: [
    "The currency is read out by name, such as “US dollars”, after the label.",
    "Phones show a number keyboard with a decimal key.",
    "An amount over the limit stays as typed and shows an error, so nobody sends an amount they did not type.",
  ],
  aiNotes: [
    "Every number is in the smallest unit: cents for USD, but whole yen for JPY, which has no decimals. Never multiply by 100 for every currency.",
    "The form sends the whole number too, such as 125050 for $1,250.50. FormData gives it as text, onFormSubmit as a number.",
    "Changing the currency keeps the number and does not convert it. When you go from a currency with cents to one without, such as JPY, set a new value too.",
    "The form does not send the currency. You have it from onCurrencyChange.",
    "Handle null, which means the box is empty. It is not the same as 0.",
    "min and max do not change what people typed. Show a FieldError with match=\"rangeOverflow\" and match=\"rangeUnderflow\".",
    "Check the amount and the currency again on the server.",
    "It holds up to 15 digits, and writes numbers with the digits 0 to 9 in every language.",
  ],
  related: ["number-field", "slider", "scrub-input", "field", "wallet"],
};
