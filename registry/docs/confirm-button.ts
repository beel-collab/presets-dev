import type { ComponentDocs } from "./types";

export const confirmButton: ComponentDocs = {
  name: "confirm-button",
  whenToUse: ["Deleting or removing one thing in a list or a table row.", "Small actions where a dialog is too much, but one press is too easy."],
  whenNotToUse: [
    "A question that needs its own words, or a step that is not in a tight row. Use an inline confirm.",
    "Losing a lot at once, such as a whole workspace. Use hold to confirm or a dialog.",
    "When people need a sentence or more to decide. Use a dialog.",
    "Actions that are easy to undo. Do them at once and show a toast with Undo.",
  ],
  examples: [
    { title: "Basic", description: "Delete a file, then undo it. Switch to “It fails” to see what people read then.", file: "examples/confirm-button/basic.tsx" },
    { title: "As an icon", description: "With its own words. The first try fails.", file: "examples/confirm-button/problem.tsx" },
  ],
  parts: [
    {
      name: "ConfirmButton",
      description: "The button, the question and what comes after. Other Button props go to the first button.",
      props: [
        { name: "onConfirm", type: "() => unknown", description: "Does it. Return a promise to show that it is working. A rejected promise shows the problem and Try again." },
        { name: "onUndo", type: "() => unknown", description: "Brings it back. Adds an Undo button when it is done." },
        { name: "aria-label", type: "string", description: 'Names what it acts on, such as "Delete Budget.xlsx".' },
        { name: "action", type: "string", default: '"Delete"', description: "One word, used on both buttons and in the question." },
        { name: "done", type: "string", default: '"Deleted"', description: "Shown when it is done." },
        { name: "problem", type: "string", default: '"Not deleted"', description: "Shown when it failed." },
        { name: "align", type: '"start" | "end"', default: '"end"', description: "The side that stays in place. Use start when the button is at the left edge." },
        { name: "children", type: "ReactNode", default: "action", description: "What the first button shows, such as an icon." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Asks. Focus lands on Cancel." },
    { keys: "Tab", action: "Moves from Cancel to the action. Leaving the question cancels it." },
    { keys: "Esc", action: "Cancels and goes back to the button." },
  ],
  accessibility: [
    "Focus lands on Cancel, then on Undo when it is done. Without Undo it lands on the result.",
    "Screen readers hear the question, the result and any problem.",
    "A double click does not confirm. The second click is ignored.",
  ],
  aiNotes: [
    "Return the promise from onConfirm, and let it reject when the request fails. If you catch the error yourself, the button says it is done.",
    "In a list, give each one an aria-label with the name of the thing. It is also used in the question that screen readers hear.",
    "It stays on the result until you remove it. Do not remove the row at once when you pass onUndo, or the Undo button goes with it.",
    "On a phone only Cancel and the action show, without the question in front of them.",
    "The question covers what is next to it for a moment. Leave about 14rem of room on the side it grows to, and no overflow-hidden close around it. When it is done, hide what it still covers, as the examples do.",
    "For another word, change action, done and problem together: Remove, Removed, Not removed.",
  ],
  related: ["inline-confirm", "hold-to-confirm", "dialog", "toast", "button"],
};
