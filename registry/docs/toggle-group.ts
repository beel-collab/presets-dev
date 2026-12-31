import type { ComponentDocs } from "./types";

export const toggleGroup: ComponentDocs = {
  name: "toggle-group",
  whenToUse: ["Turning a few related things on or off in a toolbar, such as bold and italic.", "A short set where several can be on, such as days of the week."],
  whenNotToUse: [
    "Picking one option in a form. Use a segmented control. It can be required and shows errors.",
    "Showing another panel. Use tabs.",
    "Buttons that do something once, such as copy. Use a button group.",
    "One setting that is on or off. Use a switch.",
  ],
  examples: [
    { title: "Basic", description: "The first group can have several on. In the second, one always stays on.", file: "examples/toggle-group/basic.tsx" },
    { title: "Text in a form", file: "examples/toggle-group/text.tsx" },
  ],
  parts: [
    {
      name: "ToggleGroup",
      description: "Holds the toggles and keeps the value.",
      props: [
        { name: "multiple", type: "boolean", default: "false", description: "Several can be on at the same time." },
        { name: "defaultValue", type: "string[]", default: "[]", description: "The toggles that are on first." },
        { name: "value", type: "string[]", description: "The toggles that are on, when you control them." },
        { name: "onValueChange", type: "(value: string[]) => void", description: "Called when a toggle changes." },
        { name: "required", type: "boolean", default: "false", description: "One toggle always stays on." },
        { name: "name", type: "string", description: "The form field name. The form gets one entry for each toggle that is on." },
        { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Which way the toggles go." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks the whole group." },
        { name: "...props", type: "Base UI ToggleGroup props", description: "Everything else is passed through." },
      ],
    },
    {
      name: "ToggleGroupItem",
      description: "One toggle, with an icon or a word.",
      props: [
        { name: "value", type: "string", description: "The value of this toggle." },
        { name: "aria-label", type: "string", description: "Its name, when it only has an icon." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks this toggle." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves into the group, then out of it." },
    { keys: "Arrow keys", action: "Move between the toggles without changing them." },
    { keys: "Home / End", action: "Moves to the first or last toggle." },
    { keys: "Enter or Space", action: "Turns the toggle on or off." },
  ],
  accessibility: ["Each toggle is a button that says whether it is pressed.", "The group has a name, so people hear what the toggles are for."],
  aiNotes: [
    "value is always an array, also when only one can be on.",
    "Give ToggleGroup an aria-label or aria-labelledby. A FieldLabel does not name it.",
    "Every toggle with only an icon needs an aria-label.",
    "required here means one stays on. It does not check the form.",
    "Inside a toolbar with its own border, add className=\"border-transparent\" to the group.",
    "The toggles only keep their state. Connect onValueChange to your editor.",
  ],
  related: ["segmented-control", "button-group", "tabs", "chip-group"],
};
