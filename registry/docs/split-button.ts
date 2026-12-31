import type { ComponentDocs } from "./types";

export const splitButton: ComponentDocs = {
  name: "split-button",
  whenToUse: [
    "One action that most people want, and a few close variants of it, such as sending now or tomorrow.",
    "When each person keeps using the same variant. Turn on remember.",
  ],
  whenNotToUse: [
    "Actions that have nothing to do with each other. Use a dropdown menu.",
    "Two actions that matter the same. Show two buttons.",
    "Picking a value in a form. Use a select.",
  ],
  examples: [
    { title: "Send", description: "The button sends now. The menu has two other ways, and each runs at once.", file: "examples/split-button/basic.tsx" },
    { title: "Remembers the last choice", description: "The menu only changes the button. Pressing the button runs it.", file: "examples/split-button/remember.tsx" },
    { title: "Looks and sizes", file: "examples/split-button/looks.tsx" },
  ],
  parts: [
    {
      name: "SplitButton",
      description: "The button, the small arrow button and its menu.",
      props: [
        { name: "actions", type: "SplitAction[]", description: "id, label, and if you like description, icon and disabled. The first one starts on the button." },
        { name: "onRun", type: "(id: string) => void", description: "Does the action." },
        { name: "remember", type: "boolean", default: "false", description: "Picking in the menu puts the action on the button and does not run it." },
        { name: "value, defaultValue", type: "string", description: "The id of the action on the button. Only with remember." },
        { name: "onValueChange", type: "(id: string) => void", description: "Called when people pick another action. Save it for the next visit." },
        { name: "loading", type: "boolean", default: "false", description: "Shows a spinner and blocks both buttons. The width stays." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks both buttons." },
        { name: "variant", type: '"default" | "secondary" | "outline" | "destructive"', default: '"default"', description: "The look, as in the button." },
        { name: "size", type: '"sm" | "default" | "lg"', default: '"default"', description: "The size, as in the button." },
        { name: "menuLabel", type: "string", default: '"More options"', description: "What screen readers say for the arrow button." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "On the main button, runs the action. On the arrow, opens the menu." },
    { keys: "Arrow down", action: "Opens the menu, from both buttons." },
    { keys: "Arrow keys, or the first letters", action: "Move in the menu." },
    { keys: "Esc", action: "Closes the menu and goes back to the button you came from." },
  ],
  accessibility: [
    "The two buttons are one group with the name of the main action. The arrow has its own name from menuLabel.",
    "With remember, screen readers hear which action is on the button now.",
    "While loading, focus stays where it is.",
  ],
  aiNotes: [
    "Without remember, an action in the menu runs at once. With remember, it only moves to the button. Say which one you want, and do not run anything in onValueChange.",
    "onRun gets the id. Look at it, because the menu calls the same function as the main button.",
    "The component does not wait for a promise. Set loading while your server works, and say in words when it failed.",
    "remember only lasts until the page closes. Save the id in onValueChange and pass it back as value.",
    "Put the safest and most used action first. Never put a deleting action in the menu of a harmless one.",
    'Write labels that stand alone: "Send tomorrow at 9:00", not "Tomorrow".',
  ],
  related: ["button", "button-group", "dropdown-menu", "action-button"],
};
