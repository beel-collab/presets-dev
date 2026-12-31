import type { ComponentDocs } from "./types";

export const textarea: ComponentDocs = {
  name: "textarea",
  whenToUse: [
    "Longer answers, such as a message, feedback or a description.",
    "Put it inside a Field when it needs a visible label, a hint or an error.",
  ],
  whenNotToUse: [
    "Short answers that fit on one line. Use an input.",
    "Text with bold, lists or links. Use a text editor.",
  ],
  examples: [
    { title: "Basic", description: "Grows as you type.", file: "examples/textarea/basic.tsx" },
    { title: "Disabled", file: "examples/textarea/disabled.tsx" },
  ],
  parts: [
    {
      name: "Textarea",
      props: [
        { name: "name", type: "string", description: "The name sent with the form. A Field's name works too." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims the box and blocks typing." },
        { name: "aria-invalid", type: "boolean", description: "Shows the error color. Field sets this for you." },
        { name: "...props", type: "textarea props", description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves focus to the box, then on to the next control." },
    { keys: "Enter", action: "Starts a new line. It does not submit the form." },
  ],
  accessibility: [
    "Renders a real <textarea>.",
    "Inside a Field, the label, hint and error are connected to it.",
    "Text is 16px on phones, so iOS does not zoom in.",
  ],
  aiNotes: [
    "Every textarea needs a name: a FieldLabel, or an aria-label if there is no visible label. A placeholder is not a label.",
    "Set the starting height with a min-h class, such as min-h-32.",
    "It grows with the text in browsers that support field-sizing. Elsewhere it scrolls.",
    "To stop it growing forever, add a max-h class.",
  ],
  related: ["field", "input", "text-editor", "inline-edit", "mention-input"],
};
