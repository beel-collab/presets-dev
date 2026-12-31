import type { ComponentDocs } from "./types";

export const chipGroup: ComponentDocs = {
  name: "chip-group",
  whenToUse: ["Filtering a list by a few things, such as status or category, with the result right below."],
  whenNotToUse: [
    "A required choice in a form. Use checkboxes, a radio group or a segmented control.",
    "More than about twelve options. Use a multi-select.",
    "Labels that people cannot press. Use a badge.",
    "Values people type themselves. Use a tag input.",
  ],
  examples: [
    { title: "Basic", description: "Filters a list, with counts and a clear button.", file: "examples/chip-group/basic.tsx" },
    { title: "Cross instead of a check", description: "A long row. It scrolls sideways when there is little room.", file: "examples/chip-group/remove.tsx" },
    { title: "Only one", file: "examples/chip-group/one.tsx" },
  ],
  parts: [
    {
      name: "ChipGroup",
      props: [
        { name: "options", type: "{ value, label, count?, disabled? }[]", description: "The chips." },
        { name: "defaultValue", type: "string[]", default: "[]", description: "The values chosen first." },
        { name: "value", type: "string[]", description: "The chosen values, when you control them." },
        { name: "onValueChange", type: "(value: string[]) => void", description: "Called with all chosen values." },
        { name: "multiple", type: "boolean", default: "true", description: "Several can be chosen at the same time." },
        { name: "mark", type: '"check" | "remove"', default: '"check"', description: "What a chosen chip shows: a check before the text, or a cross after it." },
        { name: "clearable", type: "boolean", default: "false", description: "Adds a button that clears the choice." },
        { name: "name", type: "string", description: "The form field name. The form gets one entry for each chosen chip." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks all chips." },
        { name: "...props", type: "Base UI ToggleGroup props", description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves into the row, then to “Clear”, then out." },
    { keys: "Arrow keys", action: "Move between the chips. The row scrolls along." },
    { keys: "Enter or Space", action: "Chooses the chip, or takes the choice away." },
  ],
  accessibility: [
    "Each chip is a button that says whether it is pressed.",
    "Chosen chips have a mark as well as a color.",
    "After “Clear” the focus goes to the first chip, because the button disappears.",
  ],
  aiNotes: [
    "Name it with aria-label. A FieldLabel does not name it.",
    "It only keeps the choice. Filter the list yourself, and show everything when the array is empty.",
    "value is always an array, also with multiple={false}.",
    "Up to six chips wrap. With more, it is one row that scrolls under about 28rem of its own width, and wraps when it is wider. Do not put it in a box with overflow hidden and no width.",
    "Say how many results are left in an element with role=\"status\", as the first example does.",
    "The cross with mark=\"remove\" does not remove the chip. It only takes the choice away.",
  ],
  related: ["toggle-group", "multi-select", "badge", "segmented-control"],
};
