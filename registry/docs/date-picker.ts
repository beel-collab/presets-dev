import type { ComponentDocs } from "./types";

export const datePicker: ComponentDocs = {
  name: "date-picker",
  whenToUse: ["A date in a form, such as a due date or a birthday.", "The first and last day of a report, a holiday or a filter."],
  whenNotToUse: ["The calendar should always show. Use a calendar.", "A time of day. Use a time picker, next to it when you need both.", "A small button for the days of a report or a filter, without typing. Use a date range picker."],
  examples: [
    { title: "Basic", description: "Type “tomorrow” and it shows the day it understood.", file: "examples/date-picker/basic.tsx" },
    { title: "Range", description: "With quick choices. Typing “last 7 days” works too.", file: "examples/date-picker/range.tsx" },
    { title: "Another language", description: "Reads “morgen” and “3.4.” with the day first.", file: "examples/date-picker/locale.tsx" },
  ],
  parts: [
    {
      name: "DatePicker",
      props: [
        { name: "value", type: "string | null", description: 'The day as "YYYY-MM-DD", when you control it.' },
        { name: "defaultValue", type: "string | null", description: "The day it starts with." },
        { name: "onValueChange", type: "(value: string | null) => void", description: "Called after Enter, leaving the input or picking a day. Null when it is empty or cannot be read." },
        { name: "min", type: "string", description: "The first day people can pick." },
        { name: "max", type: "string", description: "The last day people can pick." },
        { name: "isDateDisabled", type: "(date: string) => boolean", description: "Return true for days that are taken or closed." },
        { name: "locale", type: "string", default: '"en-US"', description: "Sets the order of numbers when people type, the names and the first day of the week." },
        { name: "weekStartsOn", type: "number", description: "0 is Sunday, 1 is Monday. Follows the locale when left out." },
        { name: "placeholder", type: "string", description: "The text in the empty input." },
        { name: "required", type: "boolean", default: "false", description: "Stops the form when it is empty." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims it and blocks typing and picking." },
        { name: "name", type: "string", description: "The form field name. A Field's name works too." },
      ],
    },
    {
      name: "DateRangePicker",
      description: "Two days, typed or picked. Takes the same props, and these.",
      props: [
        { name: "value", type: "DateRange | null", description: '{ start, end } as "YYYY-MM-DD", when you control it.' },
        { name: "defaultValue", type: "DateRange | null", description: "The range it starts with." },
        { name: "onValueChange", type: "(value: DateRange | null) => void", description: "Called when both days are known." },
        { name: "presets", type: "DateRangePreset[]", default: "defaultRangePresets", description: "The quick choices: a label, and a getRange function that gets today. An empty list leaves them out." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter", action: "Takes over what was typed. Press it again to send the form." },
    { keys: "Down arrow", action: "Opens the calendar and moves into it." },
    { keys: "Esc", action: "Closes the calendar, or goes back to the last day picked." },
  ],
  accessibility: [
    "The day it understood is announced while people type.",
    "Text it cannot read, or a day out of bounds, is explained in the input and stops the form.",
    "After picking a day, focus goes back to the input. After a tap it goes to the calendar button, so the keyboard stays away.",
  ],
  aiNotes: [
    'Values are text such as "2026-12-23". A form gets the same text, and a range is sent as "2026-12-01/2026-12-09". Do not turn them into Date objects.',
    'Put it in a Field with <FieldError match="valueMissing"> and <FieldError match="customError" />. The second one says why typed text cannot be used.',
    "Relative words such as next friday and in 2 weeks only work in English. Today, tomorrow, weekdays and months also work in the locale.",
    "Change the English words and short messages in date-picker.tsx when your site is in another language.",
    "Use min={useToday()} from calendar.tsx for days from today on.",
    "min, max and isDateDisabled only guide people. Check the date again on your server.",
  ],
  related: ["calendar", "date-range-picker", "time-picker", "field", "popover", "date-time-picker"],
};
