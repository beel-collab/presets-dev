import type { ComponentDocs } from "./types";

export const signUp: ComponentDocs = {
  name: "sign-up",
  whenToUse: [
    "A page where people create an account with an email and password, or with Google, GitHub or a passkey.",
  ],
  whenNotToUse: [
    "Signing in. Use the login block.",
    "Joining a newsletter. Ask only for an email.",
  ],
  examples: [
    { title: "Sign up", description: "The example always says no. Submit it or press Google to see how an error looks.", file: "examples/sign-up/basic.tsx" },
  ],
  parts: [
    {
      name: "SignUp",
      props: [
        { name: "onSignUp", type: "(account: Account) => Promise<string | null | void>", description: "Gets { name, email, password }. Return a message to show an error, or nothing when it worked. When it throws, a general error shows." },
        { name: "onSignUpWith", type: "(provider: string) => Promise<string | null | void>", description: "Optional. Starts Google or GitHub. Gets google or github, and answers like onSignUp. Without it, both buttons are not there." },
        { name: "passkeys", type: "(account: { name: string; email: string }) => PasskeySignUp", description: "Optional. Gives two calls to your server for this name and email: { getOptions, verify }. Without it, the Passkey button is not there." },
        { name: "termsHref", type: "string", description: "Your terms. Without this and privacyHref, the line about them is not there." },
        { name: "privacyHref", type: "string", description: "Your privacy policy." },
        { name: "signInHref", type: "string", description: "The page for people who have an account. Without it, the line is not there." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the form first, then the other ways to sign up." },
    { keys: "Enter", action: "Submits the form from any field." },
  ],
  accessibility: [
    "Errors are read out by screen readers. For empty or wrong fields, focus moves to the first one.",
    "Password managers can suggest and save a password.",
    "The other ways to sign up are a group with the name “Sign up with”. The pressed button keeps the focus while it is busy, and the rest waits.",
    "Passkey without a name or email moves the focus to the first field that needs something.",
    "While the account is being created, the button keeps focus and cannot be pressed twice.",
  ],
  aiNotes: [
    "Connect onSignUp to the auth the project already uses. Check every value again on the server, and never log the password.",
    "Google and GitHub: in onSignUpWith, go to a route on your server with window.location.assign, and return new Promise(() => {}) so the button stays busy until the page is gone. The server sends people on with a random state, and checks it when they come back.",
    "Passkeys: getOptions sends the name and email, and gets a new challenge from your server, never one made in the browser. verify sends the answer to your server, which checks it with a WebAuthn library. Create the account only then, and check the email address too.",
    "A passkey takes the place of the password, so it needs only the name and email. If you remove the name field, remove it in choose too.",
    "To offer only Google or only GitHub, change the options in the file.",
    "Send people to the next page inside onSignUp and verify, when they work, such as the one-time code block. This block does not do it for you.",
    "Ask only for what you need. Remove the name field if you do not use it.",
    "Do not say that an email already has an account. Send an email that explains it.",
    "Pass termsHref, privacyHref and signInHref for the pages you have. Many countries ask for a privacy policy when people create an account.",
    "If your server allows shorter passwords, change minLength, the hint and the server rule together.",
  ],
  related: ["sign-in-options", "login", "one-time-code", "password-field", "field"],
};
