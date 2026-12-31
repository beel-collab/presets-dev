import type { ComponentDocs } from "./types";

export const emailLinkLogin: ComponentDocs = {
  name: "email-link-login",
  whenToUse: ["Signing in with a link by email, without a password.", "The page people land on when such a link is too old."],
  whenNotToUse: [
    "Signing in with a password. Use login.",
    "Codes that people type. Use the one-time code block. It is better when people read email on another device.",
  ],
  examples: [
    {
      title: "Email link login",
      description: "Any address works here. An address that starts with wrong@ shows an error.",
      file: "examples/email-link-login/basic.tsx",
    },
  ],
  parts: [
    {
      name: "EmailLinkLogin",
      description: "It asks for the address, waits, and lets people send the link again or change the address.",
      props: [
        { name: "app", type: "string", description: "The name of your product, for the title: Sign in to Presets." },
        { name: "logo", type: "ReactNode", description: "Your logo, above the title." },
        { name: "email", type: "string", default: '""', description: "Fills in the address, for example when an old link was opened." },
        { name: "expired", type: "boolean", default: "false", description: "Starts by saying that the link no longer works, and offers a new one." },
        { name: "minutes", type: "number", description: "For how many minutes a link works. Without it, the page does not say." },
        { name: "onSend", type: "(email: string) => Promise<string | null | void>", description: "Sends the email. Return a message to show an error, or nothing when it is on its way. When it throws, a general error shows." },
        { name: "onOpened", type: "(email: string, signal: AbortSignal) => Promise<unknown>", description: "Optional. Resolves when the link was opened, maybe on another device. The block then says that people are signed in." },
        { name: "children", type: "ReactNode", description: "Other ways to sign in, such as SignInOptions. Shown below the form until the link is sent." },
        { name: "footer", type: "ReactNode", description: "One line at the end of the card, such as a link for people without an account, or your terms." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter", action: "Sends the link from the field." },
    { keys: "Tab", action: "Moves to Send again and Use another email." },
  ],
  accessibility: [
    "After the link is sent, the focus goes to the title Check your email.",
    "Send again keeps the focus while it counts down. The seconds are not read out one by one.",
    "After Use another email, the address is selected, so people can type over it.",
  ],
  aiNotes: [
    "onSend has to send the email from your server. The block only asks for the address.",
    "The countdown is only for people. Limit how often a link is sent on your server too.",
    "Make links on the server that work once and for a short time, such as 15 minutes. Pass the same number as minutes.",
    "When someone opens an old link, send them to this page with expired, and with email if you know it.",
    "Some mail programs open links to check them. Let the link open a page with a button, and sign people in when they press it.",
    "Show the same page for addresses without an account, so nobody can find out who has one.",
    "onOpened is optional. Keep the function the same between renders, and stop asking your server when the signal says so.",
    "Google, GitHub and the passkey are only in the example. Leave children out when the link is the only way in.",
    "Send people to the next page after they are signed in. The block does not do this for you.",
  ],
  related: ["login", "one-time-code", "sign-up", "sign-in-options"],
};
