import type { ComponentDocs } from "./types";

export const slideToConfirm: ComponentDocs = {
  name: "slide-to-confirm",
  whenToUse: [
    "One serious step at the end of a flow, such as sending money, placing an order or unlocking a door.",
    "On phones, where a thumb slides easily and a pocket could press a button.",
  ],
  whenNotToUse: [
    "Deleting something on a page with a mouse. Use hold to confirm or a confirm button.",
    "Steps people can undo. Use a button, and show Undo.",
    "More than one on a page. It would lose its weight.",
  ],
  examples: [
    { title: "Send money", description: "Slide to the end and let go. Or press the knob to confirm in two steps.", file: "examples/slide-to-confirm/basic.tsx" },
    { title: "When it fails", description: "The first try fails, and says why.", file: "examples/slide-to-confirm/problem.tsx" },
  ],
  parts: [
    {
      name: "SlideToConfirm",
      description: "The way with its knob, and the small box that asks after a press. It is as wide as its place.",
      props: [
        { name: "action", type: "string", description: 'What it does, such as "Send $240". Used on the way, in the box and for screen readers.' },
        { name: "onConfirm", type: "() => unknown", description: "Does it. Return a promise to show that it is working. Throw an Error when it fails." },
        { name: "description", type: "ReactNode", description: "What happens. Shown in the box after a press." },
        { name: "working", type: "string", default: '"One moment"', description: "The words while it works." },
        { name: "done", type: "string", default: '"Done"', description: "The words when it is done." },
        { name: "slideLabel, releaseLabel", type: "string", default: '"Slide to ...", "Let go to ..."', description: "The words before and at the end of the way, for another language." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks it, for example until people chose an amount." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Opens a small box that asks. Focus lands on Cancel." },
    { keys: "Esc", action: "Closes the box, or sends the knob back while you slide." },
  ],
  accessibility: [
    "Nobody has to slide. A press, a screen reader or voice control opens a box with Cancel and the action.",
    "Nothing happens until people let go at the end, so they can still change their mind and slide back.",
    "Screen readers hear when it is working and when it is done. Focus stays on the knob.",
    "On touch screens, the page still scrolls when the finger moves up or down.",
  ],
  aiNotes: [
    "Return the promise from onConfirm. Without it, it says that it is done before your server answers.",
    "When it fails, throw an Error with a message people can read, and say what did not happen: \"No money was sent.\"",
    'Start action with a capital: "Send $240". It becomes "Slide to send $240". In other languages, pass slideLabel and releaseLabel.',
    "It stays done. Go to the next page, or change its key to start over.",
    "Give it at least 240 pixels, better the whole width of the card. The action has to fit in one or two short lines.",
    "Sliding is not security. Check on the server that the person may do this, and that it does not happen twice.",
  ],
  related: ["hold-to-confirm", "confirm-button", "action-button", "dialog"],
};
