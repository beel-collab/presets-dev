import type { ComponentDocs } from "./types";

export const loginSplit: ComponentDocs = {
  name: "login-split",
  fullPage: true,
  whenToUse: ["A sign-in page of its own, with a password, Google, GitHub or a passkey, when you want new visitors to see and try what is behind it."],
  whenNotToUse: [
    "Signing in inside a dialog or a narrow place. Use login.",
    "Signing in without a password. Use email link login.",
  ],
  examples: [
    {
      title: "Login split",
      description: "The second half works. Answer the question and watch the number and the last bar.",
      file: "examples/login-split/basic.tsx",
    },
  ],
  parts: [
    {
      name: "LoginSplit",
      props: [
        { name: "onSignIn", type: "(credentials: Credentials) => Promise<string | null | void>", description: "Gets { email, password }. Return a message to show an error, or nothing when it worked. When it throws, a general error shows." },
        { name: "onSignInWith", type: "(provider: string) => Promise<string | null | void>", description: "Optional. Starts Google or GitHub. Gets google or github, and answers like onSignIn. Without it, both buttons are not there." },
        { name: "passkeys", type: "PasskeySignIn", description: "Optional. Two calls to your server: { getOptions, verify }. Without it, the Passkey button is not there." },
        { name: "title", type: "string", default: '"Sign in"', description: "The title above the form." },
        { name: "logo", type: "ReactNode", description: "Your logo, in the corner. Without it, the name shows in words." },
        { name: "company", type: "string", description: "The name of your product, for the logo." },
        { name: "homeHref", type: "string", default: '"/"', description: "Where the logo goes." },
        { name: "forgotHref", type: "string", description: "The page for a new password. Without it, the link is not there." },
        { name: "signUpHref", type: "string", description: "The page to create an account. Without it, the line is not there." },
        { name: "children", type: "ReactNode", description: "What fills the second half: one small working piece of your product." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Goes through the form first, then the other ways to sign in, then the second half." },
    { keys: "Enter", action: "Submits the form from any field." },
    { keys: "Y or N", action: "Answers the question, while the focus is inside it." },
  ],
  accessibility: [
    "Errors are read out. For empty or wrong fields, the focus moves to the first one.",
    "The other ways to sign in are a group with the name “Sign in with”. The pressed button keeps the focus while it is busy, and the rest waits.",
    "The form comes first in the page, so nobody has to go through the second half to sign in.",
    "Where there is no room, the second half is gone for the keyboard and screen readers too.",
  ],
  aiNotes: [
    "Connect onSignIn to the auth the project already uses. Check the password on the server, never in the browser, and never log or store it.",
    "Google and GitHub: in onSignInWith, go to a route on your server with window.location.assign, and return new Promise(() => {}) so the button stays busy until the page is gone. The server sends people on with a random state, and checks it when they come back.",
    "Passkeys: getOptions gets a new challenge from your server, never one made in the browser. verify sends the answer to your server, which checks it with a WebAuthn library and starts the session. Return null when it worked.",
    "With passkeys, saved ones also show in the suggestions of the email field. That asks your server for a challenge each time the page opens, so let it work for some minutes and only once.",
    "To offer only Google or only GitHub, change the options in the file.",
    "Return it as the whole page. It already has a <main>, so do not put it inside another one.",
    "Send people to the next page inside onSignIn and verify, when they work. The block does not do this for you.",
    "The servers are only in the example. Pass your own children, built with pieces the product really uses. One small thing that people can press is better than a picture.",
    "Never show real customer data in the second half. People see it before they sign in.",
    "Two halves need 56rem of width. Below that only the form shows.",
    "Pass your name and logo, and forgotHref and signUpHref if you have those pages.",
  ],
  related: ["sign-in-options", "login", "sign-up", "email-link-login", "approval", "bar-chart"],
};
