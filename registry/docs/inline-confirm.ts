import type { ComponentDocs } from "./types";

export const inlineConfirm: ComponentDocs = {
  name: "inline-confirm",
  whenToUse: ["A step that needs one short question, such as stopping or deleting something, on a settings page or a card.", "You want to ask without a dialog that covers the page."],
  whenNotToUse: [
    "Many tight rows with a small Delete each. Use a confirm button, which asks with one word, covers its neighbors and has Undo.",
    "Losing a lot at once, or a text to read first. Use hold to confirm or a dialog.",
    "Steps that are easy to undo. Do them at once and show a toast with Undo.",
  ],
  examples: [
    { title: "On a settings page", description: "The second question is open already.", file: "examples/inline-confirm/basic.tsx" },
    { title: "In a list", description: "Here the first try fails, so you can see what people see then.", file: "examples/inline-confirm/list.tsx" },
  ],
  parts: [
    {
      name: "InlineConfirm",
      props: [
        { name: "onConfirm", type: "() => Promise | void", description: "Does it. When the promise fails, people can try again." },
        { name: "question", type: "string", description: "One short question that names the thing." },
        { name: "confirm", type: "string", description: "What the yes button does, as a verb, such as “Delete”." },
        { name: "cancel", type: "string", default: '"Cancel"', description: "What the no button says, such as “Keep it”." },
        { name: "done", type: "string", description: "The button says it for three seconds when it is done. Leave it out when the thing goes away." },
        { name: "problem", type: "string", default: '"That did not work."', description: "Shown in place of the question when it failed." },
        { name: "tone", type: '"danger" | "default"', default: '"danger"', description: "Use default for a step that is not harmful." },
        { name: "defaultOpen", type: "boolean", default: "false", description: "Starts with the question open." },
        { name: "children", type: "ReactNode", description: "What the button says." },
        { name: "...props", type: "Button props", description: "Such as variant, size and disabled." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter, Space", action: "Opens the question. The focus goes to the no button." },
    { keys: "Tab", action: "Moves between the two answers. Leaving them closes the question." },
    { keys: "Esc", action: "Closes the question and goes back to the button." },
  ],
  accessibility: [
    "The two answers are a group named by the question, so screen readers read it.",
    "Focus starts on the no button. A double click never confirms.",
    "A failure and the done text are read out.",
  ],
  aiNotes: [
    "confirm is a verb, not “Yes”. People read the button and not always the question.",
    "It takes its own space in the row. Put it at the end of a flex row with flex-wrap, so it can go to its own line on a phone.",
    "onConfirm must return the promise of your request, and that must fail when the server says no. With fetch, check response.ok and throw.",
    "Do not open a dialog from onConfirm to ask again. One question is enough.",
    "When the thing disappears from the list, move the focus to a place that makes sense, such as the heading.",
  ],
  related: ["confirm-button", "hold-to-confirm", "slide-to-confirm", "dialog", "action-button"],
};
