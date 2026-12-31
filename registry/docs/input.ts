import type { ComponentDocs } from "./types";

export const input: ComponentDocs = {
  name: "input",
  whenToUse: [
    "Short answers, such as a name, email or search.",
    "Put it inside a Field when it needs a visible label, a hint or an error.",
  ],
  whenNotToUse: [
    "Choosing from a short list. Use a select.",
    "Turning something on or off. Use a switch.",
  ],
  examples: [
    { title: "Basic", description: "Field connects the label and the hint to the input.", file: "examples/input/basic.tsx" },
    { title: "Text or an icon in the box", description: "Use start and end. Pressing them moves focus to the input.", file: "examples/input/sides.tsx" },
    { title: "Error", file: "examples/input/error.tsx" },
    { title: "File", file: "examples/input/file.tsx" },
    { title: "Disabled", file: "examples/input/disabled.tsx" },
  ],
  parts: [
    {
      name: "Input",
      props: [
        { name: "type", type: "string", default: "\"text\"", description: "The kind of value, such as \"email\", \"password\" or \"number\"." },
        { name: "start", type: "ReactNode", description: "Text or an icon before the value, such as \"https://\" or \"$\"." },
        { name: "end", type: "ReactNode", description: "Text, an icon or a small button after the value, such as \"kg\"." },
        { name: "onValueChange", type: "(value: string) => void", description: "Called with the new text. onChange works too." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims the input and blocks typing." },
        { name: "aria-invalid", type: "boolean", description: "Shows the error color. Field sets this for you." },
        { name: "...props", type: "Base UI Input props", description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves focus to the input." },
  ],
  accessibility: [
    "Renders a real <input>.",
    "Focus shows a clear outline around the whole box, for keyboard and mouse.",
    "Text is 16px on phones, so iOS does not zoom in.",
  ],
  aiNotes: [
    "Every input needs a name: a FieldLabel, or an aria-label if there is no visible label. A placeholder is not a label.",
    "Set the right type and autoComplete, so phones show the right keyboard and browsers can fill it in.",
    "start and end are not part of the value. Add them yourself when you save, if you need them.",
    "Do not repeat what the label says with an icon. Use start and end for a unit, a currency or a fixed part of an address.",
    "With start or end, className goes on the box around the input.",
    "Set the width on the input or its parent. It fills its container by default.",
  ],
  related: ["field", "password-field", "search-field", "number-field", "textarea", "inline-edit"],
};
