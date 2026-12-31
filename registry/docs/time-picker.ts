import type { ComponentDocs } from "./types";

export const timePicker: ComponentDocs = {
  name: "time-picker",
  whenToUse: ["A time of day in a form, such as the start of a meeting.", "A start and an end. The end then says how long it takes."],
  whenNotToUse: ["A length of time, such as 45 minutes. Use a number field.", "A few fixed times. Use a select or a radio group."],
  examples: [
    { title: "Basic", description: "Type “230p”, or pick from the list. The end says how long it is.", file: "examples/time-picker/basic.tsx" },
    { title: "Opening hours", description: "Every 15 minutes, from 8 AM to 6 PM.", file: "examples/time-picker/hours.tsx" },
    { title: "24 hours", description: "Follows the locale.", file: "examples/time-picker/locale.tsx" },
  ],
  parts: [
    {
      name: "TimePicker",
      props: [
        { name: "value", type: "string | null", description: 'The time as "HH:MM" in 24 hours, when you control it.' },
        { name: "defaultValue", type: "string | null", description: "The time it starts with." },
        { name: "onValueChange", type: "(value: string | null) => void", description: "Called after Enter, leaving the input or picking a time. Null when it is empty or cannot be read." },
        { name: "min", type: "string", default: '"00:00"', description: "The first time people can pick. The list starts here." },
        { name: "max", type: "string", default: '"23:59"', description: "The last time people can pick." },
        { name: "step", type: "number", default: "30", description: "Minutes between the times in the list. People can type any time in between." },
        { name: "from", type: "string | null", description: "The start time, when this is the end. The list then says how long it is from there." },
        { name: "locale", type: "string", default: '"en-US"', description: "Sets how times are written, and 12 or 24 hours." },
        { name: "hours", type: "12 | 24", description: "Follows the locale when left out." },
        { name: "placeholder", type: "string", description: "The text in the empty input." },
        { name: "required", type: "boolean", default: "false", description: "Stops the form when it is empty." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims it and blocks typing and picking." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter", action: "Takes over what was typed. Press it again to send the form." },
    { keys: "Down arrow", action: "Opens the list and moves into it." },
    { keys: "Up / Down arrow", action: "Moves through the list. Page Up and Page Down move by six, Home and End to the ends." },
    { keys: "Esc", action: "Closes the list, or goes back to the last time picked." },
  ],
  accessibility: [
    "The time it understood is announced while people type.",
    "Text it cannot read, or a time out of bounds, is explained in the input and stops the form.",
    "The time that is picked has a check mark as well as a color.",
    "After picking a time, focus goes back to the input.",
  ],
  aiNotes: [
    'The value is text in 24 hours, such as "14:30", also when people see 2:30 PM. It has no time zone. Save the time zone next to it.',
    "min has to be before max. Times that go past midnight, such as 22:00 to 02:00, need two fields and your own check.",
    "Where people use 12 hours, 1 to 6 without AM or PM is the afternoon. 02:30 with a zero is the night.",
    'Put it in a Field with <FieldError match="valueMissing"> and <FieldError match="customError" />. The second one says why typed text cannot be used.',
    "Change the short messages in time-picker.tsx when your site is in another language.",
  ],
  related: ["date-picker", "calendar", "field", "date-time-picker"],
};
