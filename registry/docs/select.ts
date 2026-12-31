import type { ComponentDocs } from "./types";

export const select: ComponentDocs = {
  name: "select",
  whenToUse: [
    "Choosing one option when there is no room to show them all, such as a role or status.",
  ],
  whenNotToUse: [
    "Two to four options with room to show them all. Use a radio group.",
    "Long lists that need search. Use a combobox.",
    "Status or priority in a table row or a card. Use an expanding select, a small pill.",
  ],
  examples: [
    { title: "Basic", description: "An icon and a short line say what each choice means.", file: "examples/select/basic.tsx" },
    { title: "Only names", file: "examples/select/names.tsx" },
    { title: "Groups", file: "examples/select/groups.tsx" },
    { title: "Disabled", file: "examples/select/disabled.tsx" },
  ],
  parts: [
    {
      name: "Select",
      description: "Holds everything and keeps the value.",
      props: [
        { name: "items", type: "{ value, label }[]", description: "All options. Needed to show the chosen label instead of its value." },
        { name: "value", type: "string", description: "The chosen value, when you control it." },
        { name: "defaultValue", type: "string", description: "The value chosen first." },
        { name: "onValueChange", type: "(value) => void", description: "Called when the choice changes." },
        { name: "name", type: "string", description: "The form field name." },
        { name: "...props", type: "Base UI Select.Root props", description: "Everything else is passed through." },
      ],
    },
    { name: "SelectTrigger", description: "The box people press." },
    {
      name: "SelectValue",
      props: [
        { name: "placeholder", type: "string", description: "Shown when nothing is chosen." },
        { name: "children", type: "(value) => ReactNode", description: "Draws the chosen value yourself, such as with its icon." },
      ],
    },
    { name: "SelectContent", description: "The list that opens." },
    {
      name: "SelectItem",
      description: "One option.",
      props: [
        { name: "value", type: "string", description: "Matches a value in items." },
        { name: "icon", type: "ReactNode", description: "A small icon before the name." },
        { name: "description", type: "ReactNode", description: "One short line under the name that says what the choice means." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks the option." },
      ],
    },
    { name: "SelectGroup", description: "A set of related options." },
    { name: "SelectGroupLabel", description: "The name of the group. Goes inside SelectGroup." },
  ],
  keyboard: [
    { keys: "Enter, Space or Down arrow", action: "Opens the list." },
    { keys: "Up / Down arrow", action: "Moves between options." },
    { keys: "A letter", action: "Jumps to an option that starts with it." },
    { keys: "Enter", action: "Picks the option." },
    { keys: "Esc", action: "Closes the list." },
  ],
  accessibility: [
    "Works like a native select for screen readers and keyboards.",
    "The chosen option has a check mark as well as a color.",
  ],
  aiNotes: [
    "Pass the same array to items and to the SelectItems. Without items, the box shows the raw value.",
    "Add a description when the names do not explain themselves, such as roles or who can see something. Leave it out for cities or months.",
    "Label it with a FieldLabel, or an aria-label on SelectTrigger.",
    "Use onValueChange, not onChange.",
  ],
  related: ["expanding-select", "radio-group", "combobox", "field"],
};
