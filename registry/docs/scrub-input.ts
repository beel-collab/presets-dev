import type { ComponentDocs } from "./types";

export const scrubInput: ComponentDocs = {
  name: "scrub-input",
  whenToUse: [
    "Numbers people try out and tune while they look at the result, such as sizes, spacing or angles.",
    "Side panels in editors, where many numbers sit close together.",
  ],
  whenNotToUse: [
    "Simple counts in a form. Use a number field or a quantity stepper.",
    "Money. Use a money input.",
    "A rough value on a known range. Use a slider.",
  ],
  examples: [
    { title: "Size panel", file: "examples/scrub-input/size-panel.tsx" },
    { title: "In a form", file: "examples/scrub-input/in-a-form.tsx" },
  ],
  parts: [
    {
      name: "ScrubInput",
      props: [
        { name: "label", type: "ReactNode", description: "The part people drag: a letter, a short word or an icon." },
        { name: "defaultValue", type: "number", description: "The number at first." },
        { name: "value", type: "number | null", description: "The number, when you control it." },
        { name: "onValueChange", type: "(value: number | null) => void", description: "Called on every change, also many times during a drag." },
        { name: "onValueCommitted", type: "(value: number | null) => void", description: "Called once per change: after a drag, a key or a typed number. Use it to save or for undo." },
        { name: "unit", type: "string", description: "Shown after the number, such as \"px\"." },
        { name: "units", type: "Record<string, number>", description: "Other units people can type, and how many of unit each one is, such as { rem: 16 }." },
        { name: "min / max", type: "number", description: "The limits. Numbers outside go to the nearest limit." },
        { name: "step", type: "number", default: "1", description: "The change for each pixel and each arrow key." },
        { name: "decimals", type: "number", default: "2", description: "How many decimals a result keeps." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims the field and blocks changes." },
        { name: "...props", type: "Base UI NumberField.Root props", description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [
    { keys: "Up / Down arrow", action: "Changes the number by one step." },
    { keys: "Shift + Up / Down arrow", action: "Changes it by ten steps. Shift does the same while dragging." },
    { keys: "Alt + Up / Down arrow", action: "Changes it by a tenth of a step, if decimals allow it. Alt does the same while dragging." },
    { keys: "Enter", action: "Works out what was typed. When nothing was typed, sends the form." },
    { keys: "Esc", action: "Puts back the number from before typing, or from before the drag." },
  ],
  accessibility: [
    "Dragging is extra. The arrow keys and typing do the same.",
    "The result of a sum shows next to it while people type, and the input holds the result after Enter.",
    "When Enter is pressed on something that is not a sum, a message is read out and the text stays.",
  ],
  aiNotes: [
    "When label is a letter or an icon, set aria-label too, or put it in a Field with a FieldLabel.",
    "Save on onValueCommitted, not on onValueChange, which runs on every pixel of a drag.",
    "Sums use + - * / and brackets. A sum that starts with +, * or / goes on from the current number, so *2 doubles it. -5 is the number minus five.",
    "The text is read by a small parser in the file. Do not replace it with eval.",
    "Clearing the box and leaving it puts the last number back. Use a number field when empty must be possible.",
    "The drag stops at the edge of the screen, because it does not lock the pointer. Shift covers long distances.",
  ],
  related: ["number-field", "slider", "money-input", "color-picker"],
};
