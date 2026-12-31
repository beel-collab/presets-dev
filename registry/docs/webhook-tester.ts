import type { ComponentDocs } from "./types";

export const webhookTester: ComponentDocs = {
  name: "webhook-tester",
  whenToUse: ["Letting developers send a test event to their own server, and see exactly what went out and what came back.", "Finding out why a webhook does not work, one change at a time."],
  whenNotToUse: [
    "The list of addresses, with everything that was sent to them. Use webhooks.",
    "The keys people use to call you. Use API keys.",
    "Only showing data or code. Use the JSON viewer or a code block.",
  ],
  examples: [
    {
      title: "Webhook tester",
      description: 'Try 1 failed because shipTo is null. Write {"city": "Hamburg"} there, send it again, and compare the two.',
      file: "examples/webhook-tester/basic.tsx",
    },
  ],
  parts: [
    {
      name: "WebhookTester",
      props: [
        { name: "url", type: "string", default: '""', description: "The address the page starts with." },
        { name: "events", type: "WebhookEvent[]", description: "The events people can send: name, when in a few words, and data as an example that people can change." },
        { name: "tries", type: "WebhookTry[]", default: "[]", description: "Tries from before, the oldest first. They are read once, so load them before you show the block." },
        { name: "onSend", type: "(request: WebhookRequest) => Promise<Omit<WebhookTry, \"number\">>", description: "Sends the message from your server and returns what happened: what was sent, times for each part of the way, and the answer or the place where it stopped. Throw an error only when your own server failed: then the page says that it is not their fault." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for times and numbers." },
      ],
    },
    { name: "verdictOf", description: "In webhook-tester-words.ts. Turns a result into a clear reason and one thing to do." },
  ],
  keyboard: [
    { keys: "Enter", action: "In the address or a header: sends the event." },
    { keys: "Tab", action: "In the data, moves on to the next field. It does not write a tab." },
    { keys: "Arrow keys", action: "Move between what came back and what went out." },
  ],
  accessibility: [
    "The reason is read out when a try is over. The picture of the way says the same.",
    "When the address or the data is wrong, the focus moves to it, and the reason is read out.",
    "A broken place on the way has a cross, and every result has its number or words, so nothing depends on color.",
    "The focus stays on the button after sending, so people can send again at once.",
  ],
  aiNotes: [
    "In onSend, call your own server. It signs and sends the message, and returns what happened. The number of the try is added by the block.",
    "Never send from the browser and never pass the secret to this block. The secret stays on your server.",
    "Your server must refuse addresses inside your own network, also after looking up the name and after each redirect. Otherwise people can use this page to look around in there.",
    "Return in sent the very headers and body that went out, not a copy that was formatted again. One other space makes another signature.",
    "Send the time of each part you can measure in times. When it got stuck, set stopped to that part and leave answer out.",
    "Use your real way to sign, and change checkCode in webhook-tester-words.ts to match it.",
    "With wrongSignature, sign with a random secret. A server that answers 200 then gets a warning, not praise.",
    "Limit how often one person can send, and how much of a long answer you return.",
    "In the example, the names slow.presets.example and old.presets.example show a late answer and a bad certificate. Any other name is not found.",
  ],
  related: ["webhooks", "api-keys", "code-block", "code-diff", "json-viewer"],
};
