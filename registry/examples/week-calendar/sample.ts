import type { TopBarPage } from "@/components/presets/top-bar";
import { addDays } from "@/components/presets/calendar-dates";
import type { CalendarEvent } from "@/components/presets/event-dates";
import type { EventCalendar } from "@/components/presets/event-parts";

// Sample content. The week of a software team in New York.
export const timeZone = "America/New_York";
/** The moment the sample shows as now. */
export const now = "2026-03-11T11:30";

export const calendars: EventCalendar[] = [
  { id: "lena", name: "Lena Hoff", look: "blue" },
  { id: "owen", name: "Owen Adams", look: "orange" },
  { id: "paige", name: "Paige Nash", look: "pink" },
  { id: "releases", name: "Releases", look: "stripe" },
];

type Row = [weekday: number, start: string, end: string, title: string, calendar: string, place?: string, note?: string];

// Every week.
const weekly: Row[] = [
  [1, "09:30", "11:00", "Plan the week", "lena", "Big room"],
  [1, "14:00", "16:30", "Support shift", "owen", "Desk 4"],
  [2, "10:00", "12:00", "Design review", "paige", "Small room"],
  [2, "14:00", "16:00", "Read pull requests", "lena"],
  [3, "09:00", "11:00", "Talks with users", "paige", "Video call"],
  [3, "15:30", "17:00", "Release meeting", "lena", "Big room"],
  [4, "13:00", "15:00", "Test with users", "paige", "Small room"],
  [4, "16:00", "18:00", "Support shift", "owen", "Desk 4"],
  [5, "10:00", "12:30", "Open questions", "owen", "Big room"],
  [6, "10:00", "12:00", "On call", "lena"],
];

// Only this week.
const once: Row[] = [
  [0, "18:00", "05:30", "Database move", "releases", "Region east"],
  [1, "10:30", "12:00", "Interview, backend", "owen", "Small room"],
  [2, "11:00", "12:30", "Workshop with Lumen Labs", "owen", "Big room", "14 people. Show them the new agents first."],
  [2, "17:00", "02:00", "Load test", "releases", "Test servers"],
  [3, "10:00", "12:30", "Fix slow builds", "owen", "Desk 4", "Look at the cache first, then at the tests."],
  [3, "13:30", "14:30", "Team lunch", "lena"],
  [4, "09:30", "10:00", "Version 4.2 goes live", "releases", "All regions"],
  [4, "14:00", "16:30", "Write the launch post", "lena"],
  [5, "11:30", "13:00", "Interview, design", "lena", "Small room"],
  [5, "15:00", "17:00", "Look back at the month", "paige", "Big room"],
  [6, "11:00", "14:00", "Publish the new docs", "paige"],
  [6, "19:00", "07:00", "Database move", "releases", "Region west"],
];

const sunday = "2026-03-08";
const make = (rows: Row[], week: number): CalendarEvent[] =>
  rows.map(([weekday, start, end, title, calendar, place, note], index) => {
    const date = addDays(sunday, week * 7 + weekday);
    // An end before the start is on the next day.
    return { id: `${week}-${rows.length}-${index}`, title, calendar, place, note, start: `${date}T${start}`, end: `${end < start ? addDays(date, 1) : date}T${end}` };
  });

const allDay = (id: string, title: string, calendar: string, start: string, end = start, place?: string): CalendarEvent => ({ id, title, calendar, start, end, place });

export const events: CalendarEvent[] = [
  ...[-3, -2, -1, 0, 1, 2, 3, 4].flatMap((week) => make(weekly, week)),
  ...make(once, 0),
  { id: "night", title: "Backup test", calendar: "releases", place: "Test servers", start: "2026-03-07T18:00", end: "2026-03-08T06:00" },
  allDay("conference", "Developer conference", "owen", "2026-03-14", "2026-03-15", "Harbor Hall"),
  allDay("away", "Lena away until noon", "lena", "2026-03-10"),
  allDay("guest", "Visit from Nordlys Studio", "paige", "2026-03-17", "2026-03-19"),
];

export const user = { name: "Lena Hoff", email: "lena@presets.example" };
export const people = ["Paige Nash", "Owen Adams", "Mira Solberg", "Sam Ortiz"];

export const pages: TopBarPage[] = [
  { label: "Calendar", href: "#calendar", icon: "M5 5h14v15H5zM5 10h14M9 3v4M15 3v4" },
  { label: "People", href: "#people", icon: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 15c2 .8 3 2.5 3 5" },
  { label: "Projects", href: "#projects", icon: "M3 6h6l2 2.5h10V19H3z" },
];
