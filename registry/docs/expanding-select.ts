import type { ComponentDocs } from "./types";

export const expandingSelect: ComponentDocs = {
  name: "expanding-select",
  whenToUse: ["Status, priority or owner of a thing, changed right where it is shown.", "A few choices in a table row, a card or a header, where a full input is too heavy."],
  whenNotToUse: [
    "A form with other inputs. Use a select, which has their size and shape.",
    "More than about eight choices, or long names. Use a select or a combobox.",
    "Actions such as Copy or Delete. Use a dropdown menu.",
  ],
  examples: [
    { title: "Status", description: "Press a pill. The list grows out of it, and the choice shrinks back.", file: "examples/expanding-select/basic.tsx" },
    { title: "Priority", description: "In a Field, with its label beside it.", file: "examples/expanding-select/priority.tsx" },
  ],
  parts: [
    {
      name: "ExpandingSelect",
      props: [
        { name: "options", type: "{ value, label, icon?, disabled? }[]", description: "Two to about eight choices, with short names." },
        { name: "aria-label", type: "string", description: "What people choose, such as “Status of Test with a real card”. In a Field, FieldLabel does this." },
        { name: "defaultValue", type: "string", description: "The choice at first. Without it, the first option." },
        { name: "value", type: "string", description: "The choice, when you control it." },
        { name: "onValueChange", type: "(value) => void", description: "Called when people choose." },
        { name: "align", type: '"start" | "end"', default: '"start"', description: "The side of the pill that stays in place. Use end at the right edge of a card." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims it and blocks changes." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter, Space, Arrow up / down", action: "Opens the list on the current choice." },
    { keys: "Arrow up / down", action: "Moves through the choices." },
    { keys: "Letters", action: "Jump to a choice by its name." },
    { keys: "Enter", action: "Takes the choice and closes." },
    { keys: "Esc", action: "Closes without a change." },
  ],
  accessibility: [
    "It is a real select: screen readers hear the label, the choice and how many there are.",
    "The name is always written, so an icon or a color never says it alone.",
    "Without motion the list is there at once.",
  ],
  aiNotes: [
    "In a list, name the thing in aria-label: “Status of Test with a real card”, not only “Status”.",
    "Something is always chosen. For “no owner”, add an option such as { value: \"none\", label: \"Nobody\" }.",
    "Keep labels to one line. All rows have the same height, and the list starts where the pill is.",
    "Icons are 18px. An avatar works too, with className=\"size-4.5\".",
    "When saving fails, set value back yourself and say so, such as with a toast.",
  ],
  related: ["select", "dropdown-menu", "combobox", "segmented-control", "badge"],
};
