import type { ComponentDocs } from "./types";

export const responseFeedback: ComponentDocs = {
  name: "response-feedback",
  whenToUse: ["Asking whether an AI answer was good, right under it.", "Finding out what is wrong with bad answers."],
  whenNotToUse: ["Rating a product or a stay. Use a rating.", "A longer form with several questions. Use a dialog with fields.", "Feedback on a page or a product, not on an answer. Use a feedback button."],
  examples: [
    { title: "Basic", description: "Someone is about to say what was wrong. Press the filled thumb to take it back, or the other one to change it.", file: "examples/response-feedback/basic.tsx" },
    { title: "On its own", description: "Here sending always fails, so you can see what people see then.", file: "examples/response-feedback/alone.tsx" },
  ],
  parts: [
    {
      name: "ResponseFeedback",
      props: [
        { name: "onSend", type: "(feedback: { rating, reasons, note } | null) => unknown", description: "Called for a choice, for reasons, and with null when people take it back." },
        { name: "defaultValue", type: "{ rating, reasons, note }", description: "What people said before." },
        { name: "defaultOpen", type: "boolean", default: "false", description: "Starts with the reasons open, when the rating before was bad." },
        { name: "reasons", type: "string[]", description: "What can be wrong. It starts with five common reasons." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Chooses good or bad. Again on the same one takes it back." },
    { keys: "Arrow keys", action: "Moves through the reasons." },
    { keys: "Esc", action: "Closes the box and keeps what people wrote." },
  ],
  accessibility: [
    "The two buttons say whether they are pressed. A pressed thumb is also filled, not only darker.",
    "The thank-you and problems with sending are read out.",
    "When the box closes, focus goes to the button that opens it again.",
  ],
  aiNotes: [
    "onSend is called more than once for one answer. Save by the id of the answer and replace the earlier rating.",
    "A bad rating is sent at once, without reasons. It comes again when people send reasons.",
    "null means people took the rating back. Delete it.",
    "Return the promise of your request, and let it fail when it was not saved.",
    "In a message, pass it as actions. The box then opens below the whole row of buttons.",
    "Pass the saved rating as defaultValue when the page loads, so the thumb stays filled.",
  ],
  related: ["message", "feedback-button", "chip-group", "rating"],
};
