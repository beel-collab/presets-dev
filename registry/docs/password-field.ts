import type { ComponentDocs } from "./types";

export const passwordField: ComponentDocs = {
  name: "password-field",
  whenToUse: [
    "Signing in, signing up or changing a password.",
  ],
  whenNotToUse: [
    "One-time codes sent by email or text. Use a code field.",
    "Other private text that is not a password, such as a note.",
  ],
  examples: [
    { title: "Sign in", file: "examples/password-field/basic.tsx" },
    { title: "New password", file: "examples/password-field/new-password.tsx" },
  ],
  parts: [
    {
      name: "PasswordField",
      props: [
        { name: "autoComplete", type: "string", description: "\"current-password\" to sign in, \"new-password\" to create one." },
        { name: "minLength", type: "number", description: "The shortest password allowed." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks typing and the show button." },
        { name: "...props", type: "Input props", description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the box, then to the show button." },
    { keys: "Enter or Space", action: "Shows or hides the password, when the button is focused." },
  ],
  accessibility: [
    "Screen readers hear if “Show password” is on or off.",
    "Password managers and pasting work.",
  ],
  aiNotes: [
    "Put it inside a Field with a FieldLabel. PasswordField is only the box and its button.",
    "Always set autoComplete, so password managers know what to do.",
    "Do not block pasting, and do not ask people to type a new password twice. They can press the show button.",
    "Check the password on the server. Never store or log it as plain text.",
  ],
  related: ["password-strength", "login", "sign-up", "input", "field"],
};
