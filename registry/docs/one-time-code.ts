import type { ComponentDocs } from "./types";

export const oneTimeCode: ComponentDocs = {
  name: "one-time-code",
  whenToUse: [
    "Checking that an email belongs to the person, after sign up.",
    "A second step when signing in.",
  ],
  whenNotToUse: [
    "Creating a password or signing in with one. Use the sign up or login block.",
    "Links that sign people in with one click. No code is needed.",
  ],
  examples: [
    { title: "One-time code", description: "In the example every code is wrong. Type six numbers to see it. Send a new code works.", file: "examples/one-time-code/basic.tsx" },
  ],
  parts: [
    {
      name: "OneTimeCode",
      props: [
        { name: "email", type: "string", description: "The address the code was sent to." },
        { name: "onVerify", type: "(code: string) => Promise<string | null | void>", description: "Checks the code. Return a message to show an error, or nothing when it worked. When it throws, a general error shows and the code stays." },
        { name: "onSendNew", type: "(email: string) => Promise<string | null | void>", description: "Optional. Sends a new code, and answers like onVerify. Without it, the button is not there." },
      ],
    },
  ],
  keyboard: [
    { keys: "Typing or pasting", action: "Fills the boxes. The form submits when all six are filled." },
    { keys: "Tab", action: "Moves to the buttons." },
    { keys: "Enter", action: "Submits the form." },
  ],
  accessibility: [
    "Errors are read out by screen readers. After a wrong code, the boxes are cleared and focus goes back to the first one.",
    "Phones can offer the code from a text message.",
    "While checking, the code cannot be changed or sent twice.",
  ],
  aiNotes: [
    "Check the code on the server, never in the browser. Codes should work once and stop working after about 10 minutes.",
    "Limit wrong tries and new codes on the server. Without a limit, a 6-digit code can be guessed.",
    "Send people to the next page inside onVerify, when it works. This block does not do it for you.",
    "For codes sent by text, change “Check your email” and pass the phone number to email, or rename the prop.",
  ],
  related: ["code-field", "sign-up", "login"],
};
