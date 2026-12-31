import type { ComponentDocs } from "./types";

export const redaction: ComponentDocs = {
  name: "redaction",
  whenToUse: ["Texts with names, cards or health data that go to an AI of another company.", "People who paste letters or emails from customers into an AI."],
  whenNotToUse: [
    "Private data that must never leave. Remove it on the server without asking.",
    "Hiding a password or key on the screen. Use a password field.",
    "Pictures and PDF files. This works with text only.",
  ],
  examples: [
    { title: "A message with private parts", description: "Press a colored part, use the list, or select words in the text. The answer has the real names again.", file: "examples/redaction/basic.tsx" },
    { title: "Nothing found", description: "People can still hide words on their own. Sending fails the first time.", file: "examples/redaction/nothing-found.tsx" },
  ],
  parts: [
    {
      name: "Redaction",
      props: [
        { name: "text", type: "string", description: "What the person wrote. Give the block a new key when it changes." },
        { name: "defaultParts", type: "PrivatePart[]", description: "The private parts your app found." },
        { name: "onSend", type: "(safe: SafeText) => void | Promise", description: "Gets { text, originals }. Send only text to the AI. Throw an error when it was not sent." },
        { name: "onBack", type: "() => void", description: "Goes back to writing. Without it there is no button." },
        { name: "to", type: "string", default: '"the AI"', description: "Who gets the text." },
        { name: "ownKind", type: "string", default: '"Private"', description: "The kind of words people hide on their own." },
        { name: "...props", type: 'ComponentProps<"div">', description: "Everything else is passed through." },
      ],
    },
    {
      name: "PrivatePart",
      description: "A type, from redaction-text. One place in the text.",
      props: [
        { name: "from, to", type: "number", description: "Where it starts and ends, counted like text.slice(from, to)." },
        { name: "kind", type: "string", description: "What it is, such as “Name”. The AI reads [Name 1] instead of the words." },
        { name: "hidden", type: "boolean", default: "true", description: "False for a part that was found, but is sent as it is." },
        { name: "always", type: "boolean", default: "false", description: "People cannot show it, for example card numbers." },
      ],
    },
    {
      name: "putBack(answer, originals)",
      description: "A function, from redaction-text. Puts the hidden words back into the answer of the AI.",
      props: [],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Goes through the parts in the text, then through the list." },
    { keys: "Enter or Space on a part", action: "Hides it, or sends it as it is." },
    { keys: "Enter in “Hide more words”", action: "Hides these words in every place." },
  ],
  accessibility: [
    "Every part says if it is hidden. In the text it has a label with its kind, or a dashed line, so nothing depends on color.",
    "Words can be hidden without selecting them, with the field under the list.",
    "Changes and failures are read out.",
  ],
  aiNotes: [
    "Find the private parts on your own server or in the browser, not with the AI they are hidden from.",
    "Send only safe.text to the AI. Never send originals, and do not write them to a log.",
    "Tell the AI in your prompt to keep labels like [Name 1] exactly as they are. Then use putBack on the answer.",
    "Give every place of the same words its own part. The block gives them the same number, so the AI knows it is one person.",
    "For streaming, use putBack on the whole text so far, not on each piece. A label can be cut in two.",
    "Check always on the server too. The block is only for people who want to do it right.",
  ],
  related: ["prompt-input", "approval", "chat-thread"],
};
