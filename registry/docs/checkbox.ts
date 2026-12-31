import type { ComponentDocs } from "./types";

export const checkbox: ComponentDocs = {
  name: "checkbox",
  whenToUse: [
    "Agreeing to something, such as terms.",
    "Choosing any number of options from a short list.",
  ],
  whenNotToUse: [
    "A setting that changes right away. Use a switch.",
    "Choosing only one option. Use a radio group.",
  ],
  examples: [
    { title: "List of choices", file: "examples/checkbox/basic.tsx" },
    { title: "Group", description: "The first box ticks or clears all the others.", file: "examples/checkbox/group.tsx" },
    { title: "Required", file: "examples/checkbox/required.tsx" },
    { title: "Disabled", file: "examples/checkbox/disabled.tsx" },
  ],
  parts: [
    {
      name: "Checkbox",
      props: [
        { name: "defaultChecked", type: "boolean", default: "false", description: "Ticked at first." },
        { name: "checked", type: "boolean", description: "Ticked or not, when you control it." },
        { name: "onCheckedChange", type: "(checked) => void", description: "Called when it changes." },
        { name: "indeterminate", type: "boolean", default: "false", description: "Shows a dash, for when only some options are ticked." },
        { name: "value", type: "string", description: "Its name inside a CheckboxGroup." },
        { name: "parent", type: "boolean", default: "false", description: "Makes it tick or clear the whole group. The group needs allValues." },
        { name: "required", type: "boolean", default: "false", description: "Must be ticked to submit the form." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims the box and blocks changes." },
        { name: "...props", type: "Base UI Checkbox.Root props", description: "Everything else is passed through." },
      ],
    },
    {
      name: "CheckboxGroup",
      description: "Holds related checkboxes and keeps the list of ticked values.",
      props: [
        { name: "defaultValue", type: "string[]", description: "The values ticked first." },
        { name: "value", type: "string[]", description: "The ticked values, when you control them." },
        { name: "onValueChange", type: "(value) => void", description: "Called with the new list." },
        { name: "allValues", type: "string[]", description: "Every value in the group. Needed for a parent checkbox." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks the whole group." },
      ],
    },
    {
      name: "CheckboxGroupLabel",
      description: "The name of the group.",
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the next checkbox." },
    { keys: "Space", action: "Ticks or clears the checkbox." },
  ],
  accessibility: [
    "Screen readers hear ticked, not ticked or partly ticked.",
    "The group label is read out with the checkboxes.",
    "The area you can press is larger than the box.",
  ],
  aiNotes: [
    "Put each Checkbox inside a <label>, or in a FieldItem with a FieldLabel. It needs one of them.",
    "Use onCheckedChange, not onChange.",
    "Do not tick marketing emails or terms for people.",
    "For a required checkbox, use Form, Field and FieldError, so the message shows on the page.",
  ],
  related: ["radio-group", "switch", "field"],
};
