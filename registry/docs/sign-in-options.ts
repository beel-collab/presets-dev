import type { ComponentDocs } from "./types";

export const signInOptions: ComponentDocs = {
  name: "sign-in-options",
  whenToUse: [
    "Signing in or up with Google, GitHub, a passkey or a company account, next to an email form.",
    "The only ways to sign in, when there is no email form. Use the list layout.",
  ],
  whenNotToUse: [
    "A whole sign-in page. Use login, login split or sign up. This component is already inside them.",
    "Choosing between plans or settings. Use radio cards.",
  ],
  examples: [
    { title: "Basic", description: "Under an email form. While one is busy, the others and the form wait.", file: "examples/sign-in-options/basic.tsx" },
    {
      title: "With a company account",
      description: "The list layout with a way of your own. Each one ends differently: cancelled, refused, and no connection.",
      file: "examples/sign-in-options/company.tsx",
    },
  ],
  parts: [
    {
      name: "SignInOptions",
      props: [
        {
          name: "options",
          type: '("google" | "github" | "passkey" | { id, name, icon, phrase? })[]',
          default: '["google", "github", "passkey"]',
          description: "What to show, in this order. phrase is the name inside a sentence, such as “a passkey”.",
        },
        {
          name: "onSelect",
          type: "(id: string) => Promise<string | null>",
          description: "Starts it. Return a message to show an error, or null. The button is busy until the promise ends.",
        },
        { name: "action", type: "string", default: '"Sign in with"', description: "The words before the names, such as “Sign up with”." },
        { name: "layout", type: '"row" | "list"', default: '"row"', description: "Short names side by side, or one wide button for each with the whole sentence." },
        { name: "form", type: '"above" | "below" | "none"', default: '"above"', description: "Where the email form is. The “or” line goes on that side." },
        { name: "disabled", type: "boolean", default: "false", description: "Set it while the email form is sending." },
        { name: "onPendingChange", type: "(pending: boolean) => void", description: "Tells the page when one of them is busy, so its form can wait." },
        { name: "...props", type: "div props", description: "Everything else is passed through." },
      ],
    },
    {
      name: "signInWithPasskey",
      description:
        "In sign-in-options-passkey.ts. Takes { getOptions, verify }, your two server calls, and opens the passkey window of the browser between them. Resolves to null only when verify did. Throws when people cancel.",
    },
    { name: "signUpWithPasskey", description: "In the same file. The same, but it makes a new passkey." },
    {
      name: "usePasskeySuggestions",
      description: 'In the same file. Shows saved passkeys in the suggestions of a field with autoComplete="username webauthn". Takes the two server calls and { paused, onPick }.',
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the buttons." },
    { keys: "Enter or Space", action: "Starts that way to sign in." },
  ],
  accessibility: [
    "The buttons are a group with the name “Sign in with”, so a short name like Google is clear.",
    "The pressed button keeps the focus while it is busy. The others can be reached, but not pressed.",
    "Errors are read out at once. A cancelled window gives only a calm note.",
  ],
  aiNotes: [
    "Nothing is connected. onSelect gets the id, and you start the real sign-in there.",
    "Google, GitHub and company accounts: go to a route on your server with window.location.assign, then return new Promise(() => {}) so the button stays busy until the page is gone. The server adds a random state (and PKCE), sends people to the provider, and checks the state when they come back.",
    "Passkeys: getOptions must get a new challenge from your server each time, as JSON. Never make one in the browser. verify sends the answer to your server, which checks the challenge, the address and the signature with a WebAuthn library, and then starts the session.",
    "Send people on only after your server said yes: inside verify, or after signInWithPasskey resolved to null. null from onSelect only means that there is no error to show.",
    "Let the error of a cancelled passkey pass through. If you catch it, people see a problem that is none.",
    "Passkeys need https or localhost. Elsewhere, and in browsers without them, the passkey button is not shown.",
    "Show only the ways your server supports. Two or three are enough. Read Google’s rules for its button before you launch.",
  ],
  related: ["login", "sign-up", "login-split", "email-link-login", "button", "field"],
};
