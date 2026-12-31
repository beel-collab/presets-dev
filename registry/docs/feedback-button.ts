import type { ComponentDocs } from "./types";

export const feedbackButton: ComponentDocs = {
  name: "feedback-button",
  whenToUse: ["Asking what people think of a page or a new part, without taking them away from it.", "One open question that is answered in a sentence or two."],
  whenNotToUse: [
    "Feedback on one answer of an AI. Use response feedback, with a thumb up and down.",
    "Stars for a product or a stay. Use a rating.",
    "A report with several fields or a file. Use a dialog with fields.",
  ],
  examples: [
    { title: "On a help page", description: "Choose if sending works, then write something and press Send. When it fails, the text stays.", file: "examples/feedback-button/basic.tsx" },
    { title: "In a header", description: "Small, with its own words.", file: "examples/feedback-button/header.tsx" },
  ],
  parts: [
    {
      name: "FeedbackButton",
      props: [
        { name: "onSend", type: "(text: string) => Promise | void", description: "Gets the text without spaces around it. When the promise fails, the text stays and people can try again." },
        { name: "question", type: "string", default: '"What could be better?"', description: "Stands above the text box." },
        { name: "placeholder", type: "string", description: "A hint in the empty text box." },
        { name: "thanks", type: "string", default: '"Thank you"', description: "What the button says for four seconds after sending." },
        { name: "align", type: '"start" | "end"', default: '"start"', description: "The side of the button that stays in place. Use end at the right edge of a page." },
        { name: "children", type: "ReactNode", default: '"Send feedback"', description: "What the button says." },
        { name: "...props", type: "Button props", description: "Such as variant, size and disabled." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter, Space", action: "Opens the form and goes into the text box." },
    { keys: "Cmd + Enter, Ctrl + Enter", action: "Sends." },
    { keys: "Esc", action: "Closes. What people wrote is still there when they open it again." },
  ],
  accessibility: [
    "The question is the label of the text box and the name of the form.",
    "A failure and the thank-you are read out.",
    "Focus goes back to the button when the form closes.",
  ],
  aiNotes: [
    "onSend must return the promise of your request, and that must fail when the server says no. fetch does not do this by itself: check response.ok and throw.",
    "It only gives you the text. Add the address of the page and the person in onSend.",
    "Keep thanks as short as the button, because the button is as wide as the longer one.",
    "One question only. Do not add fields, that is a dialog.",
    "It opens over the page and flips up near the bottom, so it can stand in a footer.",
  ],
  related: ["response-feedback", "popover", "textarea", "rating", "dialog"],
};
