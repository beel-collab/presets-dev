import type { ComponentDocs } from "./types";

export const dateTimePicker: ComponentDocs = {
  name: "date-time-picker",
  whenToUse: [
    "One moment in a form, such as when a post goes out, a call starts or a reminder rings.",
    "A meeting for people in more than one place. Pass timeZone, and the field says which clock it means.",
  ],
  whenNotToUse: [
    "Only a day. Use a date picker.",
    "Only a time of day, or a start and an end on the same day. Use a date picker with time pickers next to it.",
    "A length of time, such as 45 minutes. Use a number field.",
  ],
  examples: [
    { title: "Basic", description: "Type “tomorrow 3pm” and it shows the moment it understood, or pick a day and then a time.", file: "examples/date-time-picker/basic.tsx" },
    { title: "Open times", description: "Weekdays from 9 to 5. Times that are taken are crossed out.", file: "examples/date-time-picker/open-times.tsx" },
    { title: "Time zone", description: "Always New York time. On March 14, 2027 the clock skips an hour there, and so does the list.", file: "examples/date-time-picker/time-zone.tsx" },
    { title: "Another language", description: "Reads “morgen um 9” and “24.12. 14:30”.", file: "examples/date-time-picker/locale.tsx" },
  ],
  parts: [
    {
      name: "DateTimePicker",
      props: [
        { name: "value", type: "string | null", description: 'Without timeZone: "2026-12-24T15:00", what the clock says. With timeZone: "2026-12-24T15:00-05:00", one exact moment.' },
        { name: "defaultValue", type: "string | null", description: "The moment it starts with." },
        { name: "onValueChange", type: "(value: string | null) => void", description: "Called when both the day and the time are known. Null when it is empty or cannot be used." },
        { name: "timeZone", type: "string", description: 'The zone of the clock, such as "America/New_York". The field shows it.' },
        { name: "min", type: "string", description: 'The first moment people can pick, in the form of the value. "2026-12-24" is the start of that day.' },
        { name: "max", type: "string", description: 'The last moment people can pick. "2026-12-24" is the end of that day.' },
        { name: "isDateDisabled", type: "(date: string) => boolean", description: 'Return true for days that are closed. Gets "2026-12-24".' },
        { name: "isTimeDisabled", type: "(value: string) => boolean", description: "Return true for times that are taken or closed. Gets the moment in the form of the value." },
        { name: "step", type: "number", default: "30", description: "Minutes between the times in the list. People can type any time in between." },
        { name: "locale", type: "string", default: '"en-US"', description: "Sets the order of numbers when people type, the names, the first day of the week, and 12 or 24 hours." },
        { name: "hours", type: "12 | 24", description: "Follows the locale when left out." },
        { name: "weekStartsOn", type: "number", description: "0 is Sunday, 1 is Monday. Follows the locale when left out." },
        { name: "placeholder", type: "string", description: "The text in the empty input." },
        { name: "required", type: "boolean", default: "false", description: "Stops the form when it is empty, and leaves out the clear button." },
        { name: "readOnly", type: "boolean", default: "false", description: "Shows the value and sends it with the form, but nobody can change it." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims it and blocks typing and picking." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
      ],
    },
    {
      name: "useNow",
      description: "Now, in the form of the value. For min, with the same time zone: min={useNow(timeZone)}. Undefined on the server, so the first render matches.",
    },
  ],
  keyboard: [
    { keys: "Enter", action: "Takes over what was typed. Press it again to send the form." },
    { keys: "Down arrow", action: "Opens the calendar and moves into it, or into the times when the day is there." },
    { keys: "Enter on a day", action: "Picks the day and moves to the times." },
    { keys: "Enter on a time", action: "Picks the time and closes." },
    { keys: "Up / Down arrow", action: "Moves through the times. Page Up and Page Down move by six, Home and End to the ends." },
    { keys: "Esc", action: "Closes the calendar and the times, or goes back to the last moment picked." },
  ],
  accessibility: [
    "The moment it understood is announced while people type, and so is the part that is missing.",
    "A day without a time stays in the field, says “Add a time” and stops the form.",
    "Times that are taken can be reached with the arrow keys and are announced as not available.",
    "On a phone the times take the place of the calendar, and focus moves with them.",
    "After picking a time, focus goes back to the input.",
  ],
  aiNotes: [
    'Without timeZone the value is only what a clock says: "2026-12-24T15:00". It is not a moment, and new Date(value) would read it in the zone of whoever runs the code. Fine for an alarm. For anything that has to happen at one moment, pass timeZone.',
    'With timeZone the value carries the offset: "2026-12-24T15:00-05:00". new Date(value) is right everywhere. The offset does not name the zone, so save timeZone in a second column. Save the text and the zone, and not only UTC, or a meeting next year moves when a country changes its rules.',
    'With timeZone, value, min and max can have any offset, so "2026-12-24T20:00:00Z" from a server works. Without timeZone, a value with Z or an offset shows as empty. Do not pass new Date().toISOString() without timeZone.',
    "When the clock changes, a skipped time cannot be picked. A time that comes twice is in the list twice, with the name of the zone. Typed, it is the first one, and typing “1:30 am est” picks the other.",
    "isTimeDisabled gets the value, with the offset if there is a time zone. Compare moments with Date.parse on both sides, not as text. Closed times at the start and end of a day are left out of the list.",
    "min, max, isDateDisabled and isTimeDisabled only guide people. Check the moment again on your server, also because time goes on while the form is open.",
    'Put it in a Field with <FieldError match="valueMissing"> and <FieldError match="customError" />. The second one says what is missing. Relative words such as in 2 hours only work in English. Change the messages in date-time-picker.tsx and date-time-picker-panel.tsx for another language.',
  ],
  related: ["date-picker", "time-picker", "calendar", "field", "meeting-finder"],
};
