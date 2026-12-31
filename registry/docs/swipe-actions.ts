import type { ComponentDocs } from "./types";

export const swipeActions: ComponentDocs = {
  name: "swipe-actions",
  whenToUse: [
    "A list people clear one by one, such as messages, tasks or alerts.",
    "One or two actions that people do often, mostly on a phone.",
  ],
  whenNotToUse: [
    "An action on many rows at once. Use bulk actions.",
    "Changing the order of the rows. Use a sortable list.",
    "A delete that cannot be undone. Use a confirm button.",
  ],
  examples: [
    { title: "Inbox", description: "A short swipe shows the actions. A long one does the first. The menu has the same ones.", file: "examples/swipe-actions/basic.tsx" },
    { title: "When it fails", description: "Delete the second task. The server refuses, so the row comes back.", file: "examples/swipe-actions/failure.tsx" },
  ],
  parts: [
    { name: "SwipeActions", description: "The list. It needs an aria-label. One row is open at a time." },
    {
      name: "SwipeActionsRow",
      description: "One row, with its menu at the end.",
      props: [
        { name: "label", type: "string", description: "Required. Names the row in its menu, such as \"the message from Lena Hoff\"." },
        { name: "start", type: "SwipeAction[]", description: "Behind the start of the row. The first one is at the edge, and a long swipe does it." },
        { name: "end", type: "SwipeAction[]", description: "These come over the end of the row, so its start stays in view. The first one is at the edge, and a long swipe does it." },
        { name: "defaultOpen", type: '"start" | "end"', description: "Starts open, to show people that the row can move." },
      ],
    },
    {
      name: "SwipeAction",
      description: "What you pass in start and end.",
      props: [
        { name: "label", type: "string", description: "One short word, such as Archive." },
        { name: "icon", type: "ReactNode", description: "A small svg." },
        { name: "tone", type: '"gray" | "blue" | "green" | "yellow" | "red"', default: '"gray"', description: "The color behind the row." },
        { name: "keepsRow", type: "boolean", default: "false", description: "The row stays, such as after marking it as read." },
        { name: "onAction", type: "() => unknown", description: "Called after the row has left. When it returns a promise that fails, the row comes back." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Goes to the menu of each row." },
    { keys: "Enter or Space", action: "Opens the menu, with the same actions." },
    { keys: "Esc", action: "Closes an open row." },
  ],
  accessibility: [
    "Everything a swipe does is also in the menu of the row, for the mouse, the keyboard and screen readers.",
    "After a row has left, the focus goes to the menu of the next one.",
    "Each action has a word next to its color.",
    "With reduced motion the row leaves at once. It still follows the finger.",
  ],
  aiNotes: [
    "The row does not delete anything. Remove the item from your data in onAction, or the row stays folded away.",
    "Give every row a stable key, such as its id. With the index as the key, the wrong row disappears.",
    "Always offer Undo, with toast(\"Message archived\", { action: { label: \"Undo\", onClick } }). A row you put back grows into its place.",
    "To bring a row back after a failure, let the promise of onAction fail. Say what went wrong in a toast before you throw.",
    "Put the action that is easy to undo first. A long swipe does the first one without asking.",
    "Do not add your own menu button to the row. It has one.",
  ],
  related: ["dropdown-menu", "toast", "sortable-list", "bulk-actions"],
};
