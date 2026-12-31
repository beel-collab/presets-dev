import type { ComponentDocs } from "./types";

export const switchDocs: ComponentDocs = {
  name: "switch",
  whenToUse: [
    "A setting that takes effect as soon as it changes, such as notifications.",
  ],
  whenNotToUse: [
    "Agreeing to terms, or choices saved with a submit button. Use a checkbox.",
    "Choosing between two named options, such as Monthly and Yearly. Use tabs.",
  ],
  examples: [
    { title: "Settings", file: "examples/switch/basic.tsx" },
    { title: "Controlled", description: "Keep the value in your own state.", file: "examples/switch/controlled.tsx" },
    { title: "Disabled", file: "examples/switch/disabled.tsx" },
  ],
  parts: [
    {
      name: "Switch",
      props: [
        { name: "checked", type: "boolean", description: "Whether it is on, when you control it." },
        { name: "defaultChecked", type: "boolean", default: "false", description: "Whether it starts on." },
        { name: "onCheckedChange", type: "(checked: boolean) => void", description: "Called when it changes." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims the switch and blocks changes." },
        { name: "name", type: "string", description: "The form field name." },
        { name: "...props", type: "Base UI Switch.Root props", description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves focus to the switch." },
    { keys: "Space or Enter", action: "Turns it on or off." },
  ],
  accessibility: [
    "Screen readers announce it as a switch that is on or off.",
    "The area you can press is larger than the switch itself.",
    "On and off differ by position as well as color.",
  ],
  aiNotes: [
    "Wrap it in a <label> with its text, or put it in a Field with a FieldLabel.",
    "The label names the setting and does not change: “Public profile”, not “On”.",
    "Use onCheckedChange, not onChange.",
  ],
  related: ["checkbox", "field"],
};
