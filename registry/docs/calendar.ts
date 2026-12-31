import type { ComponentDocs } from "./types";

export const calendar: ComponentDocs = {
  name: "calendar",
  whenToUse: [
    "People need to see the days around the one they pick, such as weekends or taken days.",
    "Picking the first and last day of a stay, a holiday or a report.",
  ],
  whenNotToUse: [
    "A date in a form. Use a date picker, so people can type it too.",
    "Showing what happens on each day. This calendar only picks days.",
  ],
  examples: [
    { title: "Basic", description: "Weekends and past days cannot be picked.", file: "examples/calendar/basic.tsx" },
    {
      title: "Range",
      description: "Two months when there is room. A range cannot include a taken day.",
      file: "examples/calendar/range.tsx",
    },
    {
      title: "Another language",
      description: "Names and the first day of the week follow the locale. Press the month to jump to a year.",
      file: "examples/calendar/locale.tsx",
    },
  ],
  parts: [
    {
      name: "Calendar",
      props: [
        { name: "mode", type: '"single" | "range"', default: '"single"', description: "Pick one day, or a first and last day." },
        { name: "value", type: "string | DateRange | null", description: 'The picked day as "YYYY-MM-DD", or { start, end } in a range, when you control it.' },
        { name: "defaultValue", type: "string | DateRange | null", description: "The day or range it starts with." },
        { name: "onValueChange", type: "(value: string | DateRange) => void", description: "Called when a day is picked. In a range, once both ends are picked." },
        { name: "min", type: "string", description: "The first day people can pick." },
        { name: "max", type: "string", description: "The last day people can pick." },
        { name: "isDateDisabled", type: "(date: string) => boolean", description: "Return true for days that are taken or closed. A range never contains one." },
        { name: "months", type: "1 | 2", default: "1", description: "2 shows two months when there is room, and one when there is not." },
        { name: "defaultMonth", type: "string", description: "The month to open on, as any day in it. Starts at the value, or today." },
        { name: "locale", type: "string", default: '"en-US"', description: "Sets the names and the first day of the week." },
        { name: "weekStartsOn", type: "number", description: "0 is Sunday, 1 is Monday. Follows the locale when left out." },
        { name: "name", type: "string", description: 'Sends the value with a form. A range is sent as "start/end".' },
        { name: "...props", type: "div props", description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [
    { keys: "Arrow keys", action: "Move by a day or a week, into the next month too." },
    { keys: "Home / End", action: "Go to the first or last day of the week." },
    { keys: "Page Up / Page Down", action: "Move by a month. With Shift, by a year." },
    { keys: "Enter or Space", action: "Picks the day." },
    { keys: "Esc", action: "Forgets the first day of a range, or goes back from months and years to days." },
  ],
  accessibility: [
    "Each day has its full name, such as “Wednesday, December 23, 2026”.",
    "Tab goes to one day, not to all of them. The arrow keys move from there.",
    "Days that cannot be picked can still be reached, so people know why there is a gap.",
    "The new month is announced, and so is the first day of a range.",
  ],
  aiNotes: [
    'Values are text such as "2026-12-23". Keep them as text, also in your database. new Date("2026-12-23") is the day before in America.',
    "Use the helpers in calendar-dates.ts (addDays, addMonths, getWeekday, dateFormatter) instead of adding a date library.",
    "For today use useToday(). It is undefined on the server, so the server and the browser never disagree.",
    "isDateDisabled is a function, so the file that passes it needs \"use client\".",
    "min, max and isDateDisabled only guide people. Check the date again on your server.",
    "In a form with a FieldLabel use DatePicker or DateRangePicker. Calendar only adds a hidden input when it has a name.",
  ],
  related: ["date-picker", "time-picker", "popover", "date-time-picker", "meeting-finder"],
};
