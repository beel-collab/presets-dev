import type { ComponentDocs } from "./types";

export const segmentedControl: ComponentDocs = {
  name: "segmented-control",
  whenToUse: [
    "Picking one of two to five close options, when the result shows at once, such as monthly or yearly.",
    "A setting with short names, such as a theme or a row height.",
  ],
  whenNotToUse: [
    "Showing another panel of the same page. Use tabs.",
    "Turning one thing on or off. Use a switch.",
    "More than five options, or long names. Use a select or a radio group.",
    "Options that need a description or a price. Use radio cards.",
    "Monthly or yearly prices, with a saving. Use a billing toggle.",
  ],
  examples: [
    { title: "Basic", file: "examples/segmented-control/basic.tsx" },
    { title: "Settings", description: "With icons only, and next to a label.", file: "examples/segmented-control/settings.tsx" },
    { title: "Required in a form", description: "Nothing is chosen first, so people must decide.", file: "examples/segmented-control/form.tsx" },
  ],
  parts: [
    {
      name: "SegmentedControl",
      props: [
        { name: "options", type: "{ value, label, icon?, disabled? }[]", description: "Two to five options, in reading order." },
        { name: "defaultValue", type: "string", description: "The option chosen first." },
        { name: "value", type: "string", description: "The chosen option, when you control it." },
        { name: "onValueChange", type: "(value) => void", description: "Called once when the choice changes, also after a drag." },
        { name: "iconOnly", type: "boolean", default: "false", description: "Shows only the icons. Screen readers still hear the labels." },
        { name: "required", type: "boolean", default: "false", description: "One option must be chosen to submit the form." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks the whole control." },
        { name: "...props", type: "Base UI RadioGroup props", description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chosen option, then out of the control." },
    { keys: "Arrow keys", action: "Choose the next or previous option. They go around at the ends." },
    { keys: "Space", action: "Chooses the focused option, when nothing is chosen yet." },
  ],
  accessibility: [
    "It is a radio group, so screen readers say the name, the option and how many there are.",
    "Dragging is extra. Every option can also be clicked or reached with the arrow keys.",
    "With reduced motion the background moves at once.",
  ],
  aiNotes: [
    "Name it with a FieldLabel inside a Field, or with an aria-label.",
    "All segments are as wide as the longest one, so keep labels to one or two words. Long ones are cut off.",
    "Add className=\"w-full\" to fill the width, for example in a form on a phone.",
    "Each label is in the page twice. The second copy is hidden from screen readers. In tests, find options by role, not by text.",
    "To save on change, use onValueChange. It is not called while people are still dragging.",
  ],
  related: ["tabs", "radio-group", "radio-cards", "toggle-group", "layout-switch", "billing-toggle"],
};
