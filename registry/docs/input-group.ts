import type { ComponentDocs } from "./types";

export const inputGroup: ComponentDocs = {
  name: "input-group",
  whenToUse: [
    "A fixed part of the value stands next to the input, such as https:// or a unit.",
    "A short list or one button belongs to one input, such as days and weeks, Copy or Apply.",
    "Two to four small values make one answer, such as the three numbers of a version.",
  ],
  whenNotToUse: [
    "Only an icon or a quiet unit inside the box. Use start and end of the input.",
    "Money or phone numbers. Use a money input or a phone input.",
    "Buttons without an input. Use a button group.",
  ],
  examples: [
    { title: "Text, a list, several inputs and a button", description: "Press the gray text, and the caret goes to the end of the input.", file: "examples/input-group/basic.tsx" },
    { title: "A button that sends", description: "Try a wrong code. The code that works is SPRING10.", file: "examples/input-group/button.tsx" },
    { title: "Error and disabled", description: "The Field around it decides, also for the list.", file: "examples/input-group/states.tsx" },
  ],
  parts: [
    {
      name: "InputGroup",
      description: "The box. Put Input, InputGroupText, InputGroupSelect, Button or CopyButton directly inside, in the order people read them.",
      props: [
        { name: "aria-label / aria-labelledby", type: "string", description: "Names the group. Needed when there are several inputs." },
        { name: "className", type: "string", description: "Set the height and the width here, such as \"h-11\". The parts follow." },
        { name: "...props", type: "div props", description: "Everything else is passed through." },
      ],
    },
    {
      name: "InputGroupText",
      description: "Fixed text with a gray background. It is cut when there is no room, and the input stays.",
      props: [
        { name: "children", type: "ReactNode", description: "The text, such as \"https://\" or \"kg\"." },
        { name: "id", type: "string", description: "Give the same id to aria-describedby of the Input, so screen readers say the text with it." },
      ],
    },
    {
      name: "InputGroupSelect",
      description: "A short list joined to the input.",
      props: [
        { name: "label", type: "string", description: "What people choose, such as \"Unit\". Screen readers say it." },
        { name: "items", type: "(string | { value, label, description? })[]", description: "The choices." },
        { name: "value / defaultValue", type: "string", default: "the first item", description: "The choice, or the choice at first." },
        { name: "onValueChange", type: "(value: string) => void", description: "Called when people choose." },
        { name: "name", type: "string", description: "The form gets the choice under this name." },
        { name: "disabled", type: "boolean", default: "false", description: "Blocks only the list. A disabled Field blocks both." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves from part to part, in the order on the screen." },
    { keys: "Up / Down arrow", action: "On the list: opens it, then moves through the choices." },
    { keys: "Enter", action: "In the input: sends the form, like any input." },
  ],
  accessibility: [
    "With an id on the fixed text and aria-describedby on the Input, people hear it after the label. The hint and the error of the Field are still read too.",
    "The label and the error of the Field belong to the input. The list has its own name.",
    "The outline goes around the box while people type, and around the list or the button when they are there.",
  ],
  aiNotes: [
    "The fixed text and the choice in the list are not part of the value of the input. Join them when you save.",
    "Screen readers do not say the fixed text by themselves. Give InputGroupText an id and the Input the same aria-describedby.",
    "Put the parts directly in InputGroup. A div around one of them breaks the joined look.",
    "Do not use the plain Select inside a Field with an input: it takes the label and the error. InputGroupSelect does not.",
    "Give InputGroupSelect its own name, different from the name of the Field, or the form does not get the choice.",
    "A Field holds one input. With several inputs, leave the Field out, give the group a name and each Input its own aria-label and name.",
    "People paste the whole address. Remove a second https:// yourself when you save.",
  ],
  related: ["input", "field", "select", "money-input", "phone-input", "button-group"],
};
