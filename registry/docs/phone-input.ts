import type { ComponentDocs } from "./types";

export const phoneInput: ComponentDocs = {
  name: "phone-input",
  whenToUse: [
    "Asking for a phone number from people in more than one country.",
  ],
  whenNotToUse: [
    "A code that was sent by text message. Use a code field.",
    "Numbers from one country only, where an input with type=\"tel\" is enough.",
  ],
  examples: [
    { title: "Contact", description: "Paste a number that starts with +49 and the country changes too.", file: "examples/phone-input/contact.tsx" },
    { title: "Saved number", file: "examples/phone-input/saved-number.tsx" },
    { title: "Your own countries", file: "examples/phone-input/few-countries.tsx" },
  ],
  parts: [
    {
      name: "PhoneInput",
      props: [
        { name: "defaultCountry", type: "string", default: "\"US\"", description: "The country at first, as two letters." },
        { name: "defaultValue", type: "string", description: "An international number, such as \"+12125550134\". It also sets the country." },
        { name: "value", type: "string", description: "The international number, when you control it. Empty text means none." },
        { name: "onValueChange", type: "(value: string) => void", description: "Called on every change with the international number, also when it is not complete yet." },
        { name: "countries", type: "PhoneCountry[]", default: "phoneCountries", description: "The countries in the list, in this order." },
        { name: "commonCountries", type: "string[]", default: "[]", description: "Two letters each. These countries come first in the list, with a line below them." },
        { name: "required", type: "boolean", default: "false", description: "A number is needed to submit the form." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims the field and blocks changes." },
        { name: "...props", type: "Input props", description: "Everything else goes to the input." },
      ],
    },
    {
      name: "phoneCountries",
      description: "The built-in list, in phone-input-countries.ts. Each entry has code, name, dial, formats, digits, trunk and main.",
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves from the country to the number." },
    { keys: "Enter, Space or Down arrow", action: "Opens the list of countries, when the country is focused." },
    { keys: "Typing", action: "Searches the open list by name, letters or code, such as “49”." },
    { keys: "Enter", action: "Picks the highlighted country and moves to the number." },
    { keys: "+", action: "In front of a number, picks the country from its code." },
  ],
  accessibility: [
    "The label belongs to the number. The country button has its own name, such as “Country, Germany +49”.",
    "When a number changes the country, the new country is read out.",
    "Phones show the phone keyboard, and browsers can fill in the number.",
    "The list always writes the name of the country. Flags are only for the eye, and Windows shows two letters in their place.",
  ],
  aiNotes: [
    "Set commonCountries to where most of your people are from, so they do not have to search.",
    "Save the value as it is, such as +491711234567. Do not save the text people see.",
    "The check only looks at the length. It does not know if a number exists or can get messages. Send a code to be sure.",
    "The list has common countries and groups digits like mobile numbers, so some landlines look different. Add a country by passing countries, or use a full library such as libphonenumber on the server.",
    "Extensions are not supported. Use a second input for them.",
    "For countries that share a code, such as the United States and Canada, a pasted number keeps the country already chosen, or takes the one marked as main. The saved number is the same.",
    "Show FieldError with match=\"patternMismatch\" for a wrong length and match=\"valueMissing\" for an empty one.",
  ],
  related: ["input", "code-field", "combobox", "field"],
};
