import type { ComponentDocs } from "./types";

export const webhooks: ComponentDocs = {
  name: "webhooks",
  whenToUse: ["The page where people enter the addresses that your product tells about events, and see why one did not arrive."],
  whenNotToUse: [
    "The keys that people use to call you. Use API keys.",
    "Messages to people. Use notification settings.",
  ],
  examples: [
    {
      title: "Webhooks",
      description: "One failed delivery is open, with what was sent and answered. Send it again, and choose above what the other server answers.",
      file: "examples/webhooks/basic.tsx",
    },
  ],
  parts: [
    {
      name: "Webhooks",
      props: [
        { name: "addresses", type: "WebhookAddress[]", description: "Leave it out while you load. The addresses, each with its events, secret and recent deliveries, the newest first." },
        { name: "events", type: "string[]", description: "What people can listen to, such as deploy.finished." },
        { name: "calls", type: "WebhookServer", description: "Your server calls: add, change, remove, sendAgain and test. Throw an error when one did not work." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when addresses is missing." },
        { name: "defaultDelivery", type: "string", description: "The id of a delivery that is open from the start, for example from a link in an email about a failed one." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Opens and closes an address or a delivery." },
    { keys: "Escape", action: "Closes the form, or the question before removing." },
  ],
  accessibility: [
    "The bars are hidden from screen readers. The words next to them say the same.",
    "After an address is added, the focus moves to it. After it is removed, it moves to the title.",
    "When all failed messages got through, their button goes away and the focus moves to the title of the list.",
    "What happened after a test, a change or sending again is read out.",
  ],
  aiNotes: [
    "Pass all five functions in calls. add makes the secret on your server and returns it with the id.",
    "sendAgain returns null when nobody answered in time. Throw only when your own server failed.",
    "Send the same id again when a message is repeated, so the other side can skip it when it has it already.",
    "Your server has to check the address too, also after it is looked up: https only, and never an address inside your own network.",
    "Sign each message with the secret. Never write a secret into your code: send it only to people who may read it.",
    "In a delivery, sent is plain words from your server.",
    "New deliveries do not come in by themselves. Pass addresses again with the new ones in it. The same content in a new array changes nothing.",
  ],
  related: ["api-keys", "json-viewer", "code-block", "table", "connect-apps", "webhook-tester"],
};
