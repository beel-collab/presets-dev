import type { ComponentDocs } from "./types";

const text = [
  { name: "title", type: "ReactNode", description: "The name of the option." },
  { name: "description", type: "ReactNode", description: "One or two short sentences." },
  { name: "aside", type: "ReactNode", description: "Shows on the right, such as a price." },
  { name: "icon", type: "ReactNode", description: "Shows above the title. The card then stands upright, for cards side by side." },
  { name: "disabled", type: "boolean", default: "false", description: "Blocks this card." },
];

export const radioCards: ComponentDocs = {
  name: "radio-cards",
  whenToUse: ["Choosing between two to six options that need a line of explanation or a price, such as delivery or a plan."],
  whenNotToUse: [
    "Options with only a name. Use a radio group or a segmented control.",
    "Comparing plans in detail. Use the pricing block.",
    "More than about six options. Use a select.",
  ],
  examples: [
    { title: "Basic", file: "examples/radio-cards/basic.tsx" },
    { title: "Columns with icons", description: "Required, with an error when nothing is chosen.", file: "examples/radio-cards/columns.tsx" },
    { title: "Choose several", description: "The same cards as checkboxes.", file: "examples/radio-cards/checkboxes.tsx" },
  ],
  parts: [
    {
      name: "RadioCards",
      description: "Holds the cards and keeps the value.",
      props: [
        { name: "defaultValue", type: "string", description: "The card chosen first." },
        { name: "value", type: "string", description: "The chosen card, when you control it." },
        { name: "onValueChange", type: "(value) => void", description: "Called when the choice changes." },
        { name: "required", type: "boolean", default: "false", description: "One card must be chosen to submit the form." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks all cards." },
        { name: "...props", type: "Base UI RadioGroup props", description: "Everything else is passed through." },
      ],
    },
    { name: "RadioCard", description: "One option.", props: [{ name: "value", type: "string", description: "The value of this card." }, ...text] },
    {
      name: "CheckboxCards",
      description: "Cards people can choose several of. Goes inside a Field.",
      props: [
        { name: "defaultValue", type: "string[]", description: "The cards chosen first." },
        { name: "value", type: "string[]", description: "The chosen cards, when you control them." },
        { name: "onValueChange", type: "(value: string[]) => void", description: "Called with all chosen cards." },
      ],
    },
    { name: "CheckboxCard", description: "One option of CheckboxCards.", props: [{ name: "value", type: "string", description: "The value of this card." }, ...text] },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chosen radio card, then out of the group. Checkbox cards each have a stop." },
    { keys: "Arrow keys", action: "Move between radio cards and choose them." },
    { keys: "Space", action: "Chooses the focused card. On a checkbox card, also takes it away." },
  ],
  accessibility: [
    "Each card is a real radio button or checkbox. Its title is the name, the rest is read out after it.",
    "The chosen card has a filled circle or a check mark as well as the outline.",
    "With reduced motion the outline moves at once.",
  ],
  aiNotes: [
    "Name the group with a FieldLabel inside a Field, or with an aria-label on RadioCards.",
    "CheckboxCards and CheckboxCard only work inside a Field, and take their form name from it. RadioCards also work without one.",
    "Cards are under each other. For columns, put @container on a parent and a class such as @lg:grid-cols-3 on the group.",
    "The whole card can be pressed. Do not put links, buttons or inputs inside it.",
    "Set defaultValue when one option is right for most people. Leave it out when people must decide.",
    "Prices are plain text you pass in. Nothing is added up for you.",
  ],
  related: ["radio-group", "checkbox", "segmented-control", "pricing"],
};
