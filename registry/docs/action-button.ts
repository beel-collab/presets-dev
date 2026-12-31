import type { ComponentDocs } from "./types";

export const actionButton: ComponentDocs = {
  name: "action-button",
  whenToUse: [
    "A button that starts something on your server, such as send, save, export or publish.",
    "When the result is only visible in the button itself.",
  ],
  whenNotToUse: [
    "Actions that are done at once, such as opening something. Use a button.",
    "Actions that can't be undone. Use hold to confirm or slide to confirm.",
    "Work that takes minutes. Start it, let people go on, and tell them later.",
    "Copying a text. Use a copy button.",
  ],
  examples: [
    { title: "Send and download", description: "Sending works. The download fails the first time and says why.", file: "examples/action-button/basic.tsx" },
    { title: "In a form", description: "The form keeps the state, so Enter in the field works too.", file: "examples/action-button/form.tsx" },
    { title: "The four states", description: "All have the same width.", file: "examples/action-button/states.tsx" },
  ],
  parts: [
    {
      name: "ActionButton",
      description: "A button that follows its task. Takes all props of the button, except loading and onClick.",
      props: [
        { name: "onAction", type: "() => unknown", description: "Does it. Return the promise. Throw an Error with a readable message when it fails." },
        { name: "words", type: "{ working?: string; done?: string; failed?: string }", default: '"Working", "Done", "Try again"', description: "The words after the press." },
        { name: "resetAfter", type: "number", default: "2000", description: "How long it says that it is done, in milliseconds. 0 keeps it." },
        { name: "status", type: '"idle" | "working" | "done" | "failed"', description: "Follows your own state in place of onAction, such as that of a form." },
        { name: "problem", type: "string", description: "Why it failed. Only with status." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Starts it. After a failure, tries again." },
    { keys: "Esc", action: "Closes the message about a failure." },
  ],
  accessibility: [
    "Focus stays on the button the whole time.",
    "Screen readers hear when it works, when it is done, and why it failed.",
    "Each state has its own icon and words, not only a color.",
    "With reduced motion, the words change without moving.",
  ],
  aiNotes: [
    "Return the promise from onAction. A function that does not return it, such as () => { save(); }, says it is done at once.",
    "Throw when it failed. fetch does not throw for a 500, so check response.ok yourself.",
    "Only the message of a plain Error is shown. Other errors, such as a lost connection, show a general sentence, so catch them and throw your own words.",
    "In a form, use type=\"submit\" with status, and set the status in onSubmit. onAction would miss the Enter key in a field.",
    "Give words that fit the label: Save, Saving, Saved. The longest one sets the width of the button.",
    "With status, going back to idle is your job, for example when people change the form again.",
  ],
  related: ["button", "split-button", "slide-to-confirm", "toast"],
};
