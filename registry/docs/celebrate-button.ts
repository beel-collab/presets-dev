import type { ComponentDocs } from "./types";

export const celebrateButton: ComponentDocs = {
  name: "celebrate-button",
  whenToUse: ["A big step people take once, such as going live, sending a thesis or finishing a course."],
  whenNotToUse: ["Things people do every day, such as save or send. Use action-button.", "Payments and other serious moments. A calm message is better there.", "Something that can still fail later."],
  examples: [
    { title: "Go live", description: "The paper flies when the work is done, not when the button is pressed.", file: "examples/celebrate-button/basic.tsx" },
    { title: "The last task", description: "Call celebrate for anything that is not a button. Check the last task.", file: "examples/celebrate-button/last-task.tsx" },
  ],
  parts: [
    {
      name: "CelebrateButton",
      description: "An action-button that celebrates once. Takes all props of action-button.",
      props: [
        { name: "onAction", type: "() => unknown", description: "Does it. Return the promise. Throw an Error with a readable message when it fails, and nothing flies." },
        { name: "words", type: "{ working?: string; done?: string; failed?: string }", default: '"Working", "Done", "Try again"', description: "The words after the press." },
        { name: "resetAfter", type: "number", default: "0", description: "How long it says that it is done, in milliseconds. 0 keeps it, so it can only happen once." },
        { name: "status", type: '"idle" | "working" | "done" | "failed"', description: "Follows your own state in place of onAction. It celebrates when this becomes done." },
      ],
    },
    {
      name: "celebrate",
      description: "A function. Throws the paper from behind any element.",
      props: [
        { name: "from", type: "Element", description: "Where the paper comes from, such as a button or a row." },
        { name: "pieces", type: "number", default: "36", description: "How many pieces. More than 60 is too much for most pages." },
      ],
    },
  ],
  keyboard: [{ keys: "Enter or Space", action: "Starts it. After a failure, tries again." }],
  accessibility: [
    "The words say what happened. The paper is hidden from screen readers.",
    "Presses go through the paper, so nobody has to wait for it.",
    "With reduced motion there is no paper, and the button still turns green with a check.",
    "It plays for about one second and has no sound.",
  ],
  aiNotes: [
    "Return the promise from onAction. Without it the paper flies before the work is done.",
    "Throw when it failed. fetch does not throw for a 500, so check response.ok yourself.",
    "Call celebrate in an event handler or after a promise, never while rendering.",
    "Do not call celebrate when a page opens with something already done.",
    "If the page changes at once after onAction, the button is gone and nothing flies. Go to the next page a second later, or call celebrate there.",
  ],
  related: ["action-button", "button", "onboarding-checklist", "toast"],
};
