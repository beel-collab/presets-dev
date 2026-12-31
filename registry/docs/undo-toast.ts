import type { ComponentDocs } from "./types";

export const undoToast: ComponentDocs = {
  name: "undo-toast",
  whenToUse: ["Right after people archive, remove or move something, so they can take it back.", "Instead of asking \"Are you sure?\" before a step that can be undone."],
  whenNotToUse: [
    "Messages without Undo, such as \"Changes saved\". Use a toast.",
    "Several messages at once. Use a toast stack.",
    "Steps that cannot be undone, such as sending money. Ask first, with a confirm button or a dialog.",
  ],
  examples: [
    { title: "Basic", description: "Remove a receipt. The time waits while you point at the message.", file: "examples/undo-toast/basic.tsx" },
    { title: "Many things at once", description: "At the lower edge of the screen, with more time.", file: "examples/undo-toast/many.tsx" },
  ],
  parts: [
    {
      name: "UndoToast",
      props: [
        { name: "item", type: "{ id, message } | null", description: "The last thing people did. null hides the message. A new id starts the time again." },
        { name: "onUndo", type: "(item) => void", description: "Brings it back. Set item to null here too." },
        { name: "onClose", type: "(item) => void", description: "The time is over, or people pressed Esc. Set item to null here." },
        { name: "duration", type: "number", default: "8000", description: "How long people can undo, in milliseconds." },
        { name: "label", type: "string", default: "\"Undo\"", description: "The word on the button." },
        { name: "className", type: "string", description: "Use \"absolute\" to keep it inside a box with \"relative\". It stands at the lower edge of the screen otherwise." },
      ],
    },
  ],
  keyboard: [
    { keys: "Ctrl + Z or Cmd + Z", action: "Undoes, from anywhere on the page except inside a text field." },
    { keys: "Tab", action: "Moves to Undo. The time waits while it has the focus." },
    { keys: "Esc", action: "Closes the message when the focus is on Undo." },
  ],
  accessibility: [
    "Screen readers say the message without moving the focus.",
    "The time waits while people point at it, focus it, or look at another tab.",
    "The seconds are written as a number, so the ring is not the only sign. With reduced motion only the number changes.",
  ],
  aiNotes: [
    "Keep item in state and set it to null in both onUndo and onClose. The message does not go away by itself.",
    "Do the step on the server at once, and reverse it in onUndo. Do not wait for onClose: it is not called when another item takes the place, or when people leave the page.",
    "Render it once, always, next to the list. Do not put it inside the row that goes away, and do not wrap it in a condition, or it cannot fade out.",
    "Say what happened with its name: \"Desk lamp removed\". Not \"Success\".",
    "It is fixed to the screen. Inside an element with a transform, move it to the end of the page.",
  ],
  related: ["toast", "toast-stack", "confirm-button"],
};
