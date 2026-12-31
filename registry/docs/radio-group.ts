import type { ComponentDocs } from "./types";

export const radioGroup: ComponentDocs = {
  name: "radio-group",
  whenToUse: [
    "Choosing one option from two to five, when people should see them all.",
  ],
  whenNotToUse: [
    "More options than fit well. Use a select, or a combobox if people need to search.",
    "Turning one thing on or off. Use a switch.",
    "Choosing more than one. Use checkboxes.",
  ],
  examples: [
    { title: "Build machine", file: "examples/radio-group/basic.tsx" },
    { title: "With descriptions", file: "examples/radio-group/descriptions.tsx" },
    { title: "Required", file: "examples/radio-group/required.tsx" },
  ],
  parts: [
    {
      name: "RadioGroup",
      description: "Holds the options and keeps the value.",
      props: [
        { name: "defaultValue", type: "string", description: "The option chosen first." },
        { name: "value", type: "string", description: "The chosen option, when you control it." },
        { name: "onValueChange", type: "(value) => void", description: "Called when the choice changes." },
        { name: "required", type: "boolean", default: "false", description: "One option must be chosen to submit the form." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks the whole group." },
        { name: "...props", type: "Base UI RadioGroup props", description: "Everything else is passed through." },
      ],
    },
    {
      name: "RadioGroupLabel",
      description: "The question or name of the group.",
    },
    {
      name: "Radio",
      description: "One option.",
      props: [
        { name: "value", type: "string", description: "The value of this option." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks this option." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chosen option, then out of the group." },
    { keys: "Arrow keys", action: "Move between options and choose them." },
    { keys: "Space", action: "Chooses the focused option." },
  ],
  accessibility: [
    "Screen readers hear the group name and how many options there are.",
    "Descriptions are read out with their option.",
    "The area you can press is larger than the circle.",
  ],
  aiNotes: [
    "Always add a RadioGroupLabel. If the design has no visible label, give it the sr-only class.",
    "Give each Radio a label. Inside a Field, put it in a FieldItem with a FieldLabel. Anywhere else, a <label> around it is enough.",
    "Set defaultValue when one option is right for most people. Leave it out when people must decide.",
    "Use onValueChange, not onChange.",
  ],
  related: ["checkbox", "select", "field"],
};
