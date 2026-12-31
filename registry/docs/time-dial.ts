import type { ComponentDocs } from "./types";

export const timeDial: ComponentDocs = {
  name: "time-dial",
  whenToUse: ["A team in several cities wants to see what time it is there, and who is at work.", "Finding an hour that suits two to five places, by turning."],
  whenNotToUse: [
    "You know the people and their calendars. Use a meeting finder, which suggests times.",
    "One exact time for a form. Use a time picker or a date and time picker.",
    "Many places. The rings get too thin after five.",
  ],
  examples: [
    { title: "Four cities", description: "Turn the hand. Where it crosses a ring, that city is at work.", file: "examples/time-dial/basic.tsx" },
    { title: "Follows the clock", description: "Without a start time it shows now.", file: "examples/time-dial/now.tsx" },
  ],
  parts: [
    {
      name: "TimeDial",
      props: [
        { name: "cities", type: "DialCity[]", description: "name and timeZone. Also hours, such as { start: \"08:00\", end: \"16:30\" }, and workdays. The first one is home." },
        { name: "defaultValue", type: "string", description: "The moment it starts with, such as \"2027-03-15T14:00:00Z\". Without it, the dial follows the clock." },
        { name: "value", type: "string", description: "The moment, when you control it." },
        { name: "onValueChange", type: "(value: string) => void", description: "Called with every step of 15 minutes while people turn." },
        { name: "locale", type: "string", default: '"en-US"', description: "Sets 12 or 24 hours and the names of the days." },
      ],
    },
  ],
  keyboard: [
    { keys: "Arrow keys", action: "Turn by 15 minutes." },
    { keys: "Page Up / Page Down", action: "Turn by an hour." },
    { keys: "Home / End", action: "Go to the start or the end of the day." },
  ],
  accessibility: [
    "The dial is one slider. Screen readers hear the day, the time at home and how many are at work.",
    "The list says in words who is at work, so the colors of the rings are not needed.",
    "The dial takes the finger while it is turned. People scroll the page beside it.",
  ],
  aiNotes: [
    "timeZone needs a name such as America/New_York, not EST or an offset. It follows summer time by itself.",
    "value is an exact moment. Save it as it is, and write it in the zone of each person.",
    "Without value and defaultValue nothing shows on the server, because it does not know the time. The space is kept.",
    "Turning past midnight goes to the next day. So the value can be on another date than before.",
    "Do not write the times of the cities again beside it. The list belongs to the piece.",
    "hours are on the clock of that city, not on yours. A night shift such as 22:00 to 06:00 works too.",
  ],
  related: ["meeting-finder", "time-picker", "date-time-picker", "wheel-picker"],
};
