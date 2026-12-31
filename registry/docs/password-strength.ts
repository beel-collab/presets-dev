import type { ComponentDocs } from "./types";

export const passwordStrength: ComponentDocs = {
  name: "password-strength",
  whenToUse: [
    "Under a password field where people make a new password, when they sign up or change it.",
  ],
  whenNotToUse: [
    "Signing in with a password that exists. It only shows other people how strong it is.",
    "One-time codes. Use a code field.",
  ],
  examples: [
    { title: "Create account", description: "The list fills in while people type. The button suggests five random words.", file: "examples/password-strength/create-account.tsx" },
    { title: "Compare", description: "Only the bar and one tip. A symbol and a number do not save a common word. Length does more.", file: "examples/password-strength/compare.tsx" },
  ],
  parts: [
    {
      name: "PasswordStrength",
      props: [
        { name: "password", type: "string", description: "What people typed so far." },
        { name: "avoid", type: "string[]", description: "Things others know, such as the name, the email and your product. They count as very weak." },
        { name: "checklist", type: "boolean", default: "false", description: "Shows what makes a password hard to guess, and ticks off what this one has. It takes the place of the tip." },
        { name: "onSuggest", type: "(password: string) => void", description: "Shows a button that suggests a password. Called when people take it. Put it in your field." },
        { name: "...props", type: "div props", description: "Everything else is passed through." },
      ],
    },
    {
      name: "checkPassword",
      description: "The check on its own, in password-strength-check.ts: checkPassword(password, avoid) returns { level, tries, tip, checks }. level goes from 0, weak, to 3, strong. Use it in the validate prop of Field.",
    },
  ],
  keyboard: [{ keys: "Enter or Space", action: "On “Suggest one”, shows a password and goes to the button that takes it." }],
  accessibility: [
    "The strength is a word next to the bar, not only a length or a color.",
    "Screen readers hear the strength and the tip after a short pause in typing, not on every key.",
    "Each line of the list says if it is done. The sign is not only a color.",
    "The tip never repeats a part of the password, so nobody reads it on the screen or hears it.",
  ],
  aiNotes: [
    "It only informs. To refuse weak passwords, use checkPassword in Field's validate, as in the first example, and check again on the server.",
    "Pass avoid with the name and email from the same form.",
    "With onSuggest, keep autoComplete=\"new-password\" on the field, so the password manager offers to save it.",
    "The suggestion comes from crypto.getRandomValues and 256 words, five at a time. Do not use fewer than five.",
    "Do not add rules such as one capital and one symbol. They lead to Password1! and lower the real strength.",
    "It is an estimate with a short list of mostly English words. It can rate a word from another language too high. For more, use a full library or ask a service for leaked passwords on the server.",
    "The check runs in the browser. Do not log or send the password to show the strength.",
    "Texts are in the three files. Change them there for another language, also the words of the suggestions.",
  ],
  related: ["password-field", "sign-up", "field"],
};
