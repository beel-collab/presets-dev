import type { ComponentDocs } from "./types";

export const approval: ComponentDocs = {
  name: "approval",
  whenToUse: [
    "An AI agent needs a yes before it changes, sends, pays or deletes something.",
    "Showing later what was allowed, and what was not.",
  ],
  whenNotToUse: [
    "Something the person started. Use a dialog to make sure.",
    "A question with other answers than yes or no. Ask it in the chat.",
  ],
  examples: [
    { title: "Basic", description: "After the answer it shrinks to a short record. Click inside it to use the keys.", file: "examples/approval/basic.tsx" },
    { title: "Cannot be undone", description: "No always, and no key that allows it.", file: "examples/approval/destructive.tsx" },
    { title: "Answered", file: "examples/approval/answered.tsx" },
  ],
  parts: [
    {
      name: "Approval",
      props: [
        { name: "title", type: "string", description: "What the agent wants to do." },
        { name: "agent", type: "{ name, icon? }", description: "Who asks, with its logo. Use it when several agents can ask." },
        { name: "description", type: "ReactNode", description: "Why, in one line." },
        { name: "children", type: "ReactNode", description: "Exactly what will change: a command, a message, a code diff, or ApprovalChanges." },
        { name: "onDecide", type: "(decision: { answer, reason? }) => void | Promise<void>", description: 'Called with "once", "always" or "no". A promise shows a spinner, and an error lets people try again.' },
        { name: "decision", type: "{ answer, reason? }", description: "The answer that was given. Use it for old requests." },
        { name: "allowLabel", type: "string", default: '"Allow once"', description: "The words on the main button." },
        { name: "alwaysLabel", type: "string | null", default: '"Always allow"', description: "Say what will always be allowed. null leaves the button out." },
        { name: "destructive", type: "boolean", default: "false", description: "For things that cannot be undone. Red, without always and without the Y key." },
        { name: "autoFocus", type: "boolean", default: "false", description: "Moves the focus here when it shows up, unless someone is typing." },
      ],
    },
    {
      name: "ApprovalChanges",
      description: "A list of values, from old to new.",
      props: [{ name: "changes", type: "{ label, before?, after? }[]", description: "Without after, the value goes away. Without before, it is new." }],
    },
  ],
  keyboard: [
    { keys: "Y", action: "Allows it once. Not for things that cannot be undone." },
    { keys: "A", action: "Always allows it." },
    { keys: "N", action: "Asks what it should do instead. Enter sends the no, Esc goes back." },
  ],
  accessibility: [
    "The keys only work while the focus is inside the card and not in a text field. Held keys do nothing.",
    "Presses and keys in the first half second do nothing, because they were meant for something else.",
    "Screen readers hear that it waits for an answer, and then the answer.",
    "After the answer, the focus moves to the card.",
  ],
  aiNotes: [
    "This is only the question. Your server must stop the agent until the answer arrives, and check the answer itself.",
    "It does not remember always. Save that choice yourself, and do not ask again for the same thing.",
    "Show the real command, message or values in children, not a summary of them. People decide by what they see.",
    "Say what always covers, such as Always allow npm test. A bare Always allow is hard to judge.",
    "Give the reason to the agent as a message, so it can try another way.",
    "Set autoFocus on one card at a time, and only when the request just came in.",
    "Pass decision when you show an old chat, or it asks again.",
  ],
  related: ["tool-call", "code-diff", "agent-status", "dialog"],
};
