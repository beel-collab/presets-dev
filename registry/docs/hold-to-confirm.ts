import type { ComponentDocs } from "./types";

export const holdToConfirm: ComponentDocs = {
  name: "hold-to-confirm",
  whenToUse: [
    "One serious action that can't be undone, such as deleting a workspace or sending money.",
    "When a dialog would be in the way, but a single press is too easy.",
  ],
  whenNotToUse: [
    "Actions people can undo. Use a confirm button, or do it and show Undo.",
    "Actions people do many times a day. Holding gets tiring.",
    "When people must read a lot or choose something first. Use a dialog.",
  ],
  examples: [
    { title: "Basic", description: "Hold it. Or press once to confirm in two steps.", file: "examples/hold-to-confirm/basic.tsx" },
    { title: "When it fails", description: "The first try fails, and says why.", file: "examples/hold-to-confirm/problem.tsx" },
  ],
  parts: [
    {
      name: "HoldToConfirm",
      description: "The button, and the small box that asks after a short press.",
      props: [
        { name: "action", type: "string", description: 'What it does, such as "Delete workspace". Used on the button and in the box.' },
        { name: "onConfirm", type: "() => unknown", description: "Does it. Return a promise to show that it is working. Throw an Error when it fails." },
        { name: "description", type: "ReactNode", description: "What happens. Shown in the box after a short press." },
        { name: "done", type: "string", default: '"Done"', description: "The words on the button when it is done." },
        { name: "duration", type: "number", default: "1200", description: "How long to hold, in milliseconds." },
        { name: "variant", type: '"destructive" | "default"', default: '"destructive"', description: "Red for deleting, gray for the rest." },
        { name: "children", type: "ReactNode", default: '"Hold to ..."', description: "Other words on the button." },
      ],
    },
  ],
  keyboard: [
    { keys: "Hold Enter or Space", action: "Fills the button, then does it." },
    { keys: "Enter or Space, once", action: "Opens a small box that asks. Focus lands on Cancel." },
    { keys: "Esc", action: "Closes the box and goes back to the button." },
  ],
  accessibility: [
    "Nobody has to hold. A short press, a screen reader or voice control opens a box with Cancel and the action.",
    "Letting go early, or moving off the button, stops it. The fill runs back.",
    "Screen readers hear when it is working and when it is done. Focus stays on the button.",
    "With reduced motion on, the fill grows in four steps instead of moving.",
  ],
  aiNotes: [
    "Return the promise from onConfirm. Without it, the button says it is done before your server answers.",
    "When it fails, throw an Error with a message people can read. The box shows that message, so do not pass on raw server errors.",
    "Write a description that says what is lost. It is the only explanation people get when they press once.",
    "It stays done. Remove it from the page, or change its key to start over.",
    'Start action with a capital: "Delete workspace". The button makes it "Hold to delete workspace". In other languages, pass the words as children.',
    "Holding is not security. Check on the server that the person may do this.",
  ],
  related: ["confirm-button", "dialog", "button"],
};
