import type { ComponentDocs } from "./types";

export const codeField: ComponentDocs = {
  name: "code-field",
  whenToUse: [
    "Short codes sent by email or text, or shown in an authenticator app.",
    "Invite codes with a fixed length.",
  ],
  whenNotToUse: [
    "Passwords. Use a password field.",
    "Amounts. Use a number field.",
    "Codes that can have different lengths. Use an input.",
  ],
  examples: [
    { title: "Basic", description: "Full boxes have a fill, and the next one has a dark edge.", file: "examples/code-field/basic.tsx" },
    { title: "Letters and numbers", description: "Turns small letters into capitals.", file: "examples/code-field/letters.tsx" },
    { title: "Disabled", file: "examples/code-field/disabled.tsx" },
  ],
  parts: [
    {
      name: "CodeField",
      props: [
        { name: "length", type: "number", default: "6", description: "How many characters the code has." },
        { name: "value", type: "string", description: "The code, when you control it." },
        { name: "onValueChange", type: "(value: string) => void", description: "Called when the code changes." },
        { name: "onValueComplete", type: "(value: string) => void", description: "Called when every box is filled." },
        { name: "autoSubmit", type: "boolean", default: "false", description: "Submits the form when every box is filled." },
        { name: "validationType", type: "\"numeric\" | \"alpha\" | \"alphanumeric\" | \"none\"", default: "\"numeric\"", description: "Which characters are allowed." },
        { name: "mask", type: "boolean", default: "false", description: "Hides the characters, like a password." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims the boxes and blocks typing." },
        { name: "...props", type: "Base UI OTPField.Root props", description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [
    { keys: "A character", action: "Fills the box and moves to the next one." },
    { keys: "Backspace", action: "Clears the box, then moves back." },
    { keys: "Left / Right arrow", action: "Moves between boxes." },
    { keys: "Paste", action: "Fills all the boxes at once." },
  ],
  accessibility: [
    "Each box says its place, such as “Character 2 of 6”.",
    "Phones can offer the code from a text message.",
    "Numeric codes open the number keyboard.",
  ],
  aiNotes: [
    "Put it inside a Field with a FieldLabel, or give it an aria-label.",
    "The value is text, so a code such as 012345 keeps its first zero. Do not turn it into a number.",
    "Set length to match the codes you send.",
    "Say where the code went, and offer a way to send a new one.",
    "If you use autoSubmit, keep a submit button too.",
  ],
  related: ["one-time-code", "field", "password-field"],
};
