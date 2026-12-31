import type { ComponentDocs } from "./types";

export const login: ComponentDocs = {
  name: "login",
  whenToUse: ["A sign-in page with a passkey first, then Google or GitHub, then an email and password."],
  whenNotToUse: [
    "Creating an account. Use the sign up block.",
    "Signing in with only Google, GitHub or a passkey. Use sign-in options in its list layout.",
  ],
  examples: [
    {
      title: "Login",
      description: "The passkey comes first. The example always says no, so press any way to see how an error looks.",
      file: "examples/login/basic.tsx",
    },
  ],
  parts: [
    {
      name: "Login",
      props: [
        { name: "onSignIn", type: "(credentials: Credentials) => Promise<string | null | void>", description: "Gets { email, password }. Return a message to show an error, or nothing when it worked. When it throws, a general error shows." },
        { name: "onSignInWith", type: "(provider: string) => Promise<string | null | void>", description: "Optional. Starts Google or GitHub. Gets google or github, and answers like onSignIn. Without it, both buttons are not there." },
        { name: "passkeys", type: "PasskeySignIn", description: "Optional. Two calls to your server: { getOptions, verify }. With it, the passkey is the first and strongest button. Without it, and in browsers without passkeys, the password form has the strong button." },
        { name: "title", type: "string", default: '"Sign in"', description: "The title, such as “Sign in for teachers”." },
        { name: "text", type: "string", description: "The line below the title. Without it, it says how to sign in." },
        { name: "logo", type: "ReactNode", description: "Your logo, above the title." },
        { name: "forgotHref", type: "string", description: "The page for a new password. Without it, the link is not there." },
        { name: "signUpHref", type: "string", description: "The page to create an account. Without it, the line is not there." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the passkey, Google and GitHub, then the form." },
    { keys: "Enter", action: "Submits the form from any field." },
  ],
  accessibility: [
    "Errors are read out by screen readers. For empty or wrong fields, focus moves to the first one.",
    "Password managers can fill in both fields.",
    "The other ways to sign in are groups with the names “Passkey” and “Sign in with”. The pressed button keeps the focus while it is busy, and the rest waits.",
    "While signing in, the button keeps focus and cannot be pressed twice.",
  ],
  aiNotes: [
    "Connect onSignIn to the auth the project already uses. Check the password on the server, never in the browser, and never log or store it.",
    "Google and GitHub: in onSignInWith, go to a route on your server with window.location.assign, and return new Promise(() => {}) so the button stays busy until the page is gone. The server sends people on with a random state, and checks it when they come back.",
    "Passkeys: getOptions gets a new challenge from your server, never one made in the browser. verify sends the answer to your server, which checks it with a WebAuthn library and starts the session. Return null when it worked.",
    "With passkeys, saved ones also show in the suggestions of the email field. That asks your server for a challenge each time the page opens, so let it work for some minutes and only once.",
    "To offer only Google or only GitHub, change the options in the file.",
    "Send people to the next page inside onSignIn and verify, when they work. The block does not do this for you.",
    "Use one message for a wrong email or password. Do not say which one was wrong.",
    "For a page only for the team, leave out signUpHref, and say in the title whom it is for.",
    'To center it on its own page, wrap it in <main className="grid min-h-svh place-items-center">.',
  ],
  related: ["sign-in-options", "sign-up", "one-time-code", "password-field", "field"],
};
