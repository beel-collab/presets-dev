import type { ComponentDocs } from "./types";

export const dateRangePicker: ComponentDocs = {
  name: "date-range-picker",
  whenToUse: ["The days of a report or a chart, in the header next to its title.", "A filter for a list, such as orders by day."],
  whenNotToUse: [
    "A form where people type dates or must fill them in. Use DateRangePicker from the date picker, which is an input with messages.",
    "One day. Use a date picker.",
    "The calendar should always show. Use a calendar in range mode.",
  ],
  examples: [
    { title: "For a report", description: "Press the dates, then choose two days or a quick choice.", file: "examples/date-range-picker/basic.tsx" },
    { title: "As a filter", description: "It starts without dates, and has its own quick choices.", file: "examples/date-range-picker/filter.tsx" },
  ],
  parts: [
    {
      name: "DateRangeButton",
      props: [
        { name: "label", type: "string", description: "What the dates are for. Screen readers say it before the dates." },
        { name: "value", type: "DateRange | null", description: '{ start, end } as "YYYY-MM-DD", when you control it.' },
        { name: "defaultValue", type: "DateRange | null", description: "The range it starts with." },
        { name: "onValueChange", type: "(value: DateRange | null) => void", description: "Called when both days are known. Null after people clear it." },
        { name: "presets", type: "DateRangePreset[]", default: "defaultRangePresets", description: "The quick choices: a label, and a getRange function that gets today. An empty list leaves them out." },
        { name: "placeholder", type: "string", default: '"Any time"', description: "Shown when nothing is chosen." },
        { name: "clearable", type: "boolean", default: "false", description: "Adds a button that goes back to no dates." },
        { name: "min / max", type: "string", description: "The first and the last day people can pick." },
        { name: "isDateDisabled", type: "(date: string) => boolean", description: "Return true for days that are taken or closed. A range never contains one." },
        { name: "locale", type: "string", default: '"en-US"', description: "Sets the names, the order of day and month, and the first day of the week." },
        { name: "weekStartsOn", type: "number", description: "0 is Sunday, 1 is Monday. Follows the locale when left out." },
        { name: "...props", type: "Button props", description: "Such as variant, size and disabled." },
      ],
    },
    { name: "DateRangePanel", description: "Only the quick choices and the calendar, for a popover or a sheet of your own. Takes value, onValueChange and the props about dates." },
    { name: "writeRange", description: "Writes a range the way the button does, such as “Nov 3 – 16, 2026”." },
  ],
  keyboard: [
    { keys: "Enter, Space", action: "Opens the calendar, and picks a day in it." },
    { keys: "Arrow keys", action: "Move by a day or a week." },
    { keys: "Page Up / Page Down", action: "Move by a month. With Shift, by a year." },
    { keys: "Esc", action: "Forgets the first day. Press it again to close." },
  ],
  accessibility: [
    "The button is read with its label and the chosen dates.",
    "After the first day, screen readers hear that the last day is next.",
    "Focus goes to the calendar when it opens, and back to the button when it closes.",
  ],
  aiNotes: [
    "The component is called DateRangeButton. DateRangePicker is the typed input in date-picker.tsx. Do not mix them up.",
    'Days are text such as "2026-12-23". Do not turn them into Date objects, or a time zone can move them.',
    "Both days count. For a database query with a time, ask for everything before the day after end.",
    "For reports, set max={useToday()} from calendar.tsx. The default quick choices all look back, so give your own presets for days that are still to come.",
    "It only calls onValueChange when both days are known, so it is safe to load data there.",
    "min, max and isDateDisabled only guide people. Check the days again on your server.",
  ],
  related: ["date-picker", "calendar", "date-time-picker", "filter-bar", "popover"],
};
