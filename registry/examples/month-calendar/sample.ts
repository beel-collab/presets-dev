import { createElement } from "react";
import { addDays, getWeekday } from "@/components/presets/calendar-dates";
import type { Page, Workspace } from "@/components/presets/app-sidebar-content";
import type { CalendarEvent } from "@/components/presets/event-dates";
import type { EventCalendar } from "@/components/presets/event-parts";
import { PresetsLogo } from "@/registry/examples/logos/presets";

// Sample content: the spring of a software team that gets a large release ready.
export const today = "2026-03-11";
export const timeZone = "Europe/Oslo";

export const calendars: EventCalendar[] = [
  { id: "release", name: "Release", look: "blue" },
  { id: "customers", name: "Customers", look: "orange" },
  { id: "events", name: "Events", look: "purple" },
  { id: "away", name: "Time off", look: "stripe" },
];

type Row = [title: string, calendar: string, start: string, end?: string, place?: string, note?: string];

const plans: Row[] = [
  ["Talks with 20 customers", "customers", "2026-02-09", "2026-02-20"],
  ["Choose what goes into 5.0", "release", "2026-02-16", "2026-02-19"],
  ["Lena away", "away", "2026-02-23", "2026-02-25"],
  ["Tests with real data", "release", "2026-03-02", "2026-03-04", "Test servers"],
  ["Check all API keys", "customers", "2026-03-06"],
  ["Write the release notes", "release", "2026-03-09", "2026-03-12", undefined, "140 changes. Paige writes, Sam reads."],
  ["Mira away", "away", "2026-03-11", "2026-03-13"],
  ["Last day for changes", "release", "2026-03-13"],
  ["Print the badges", "events", "2026-03-13"],
  ["Conference in Oslo", "events", "2026-03-17", "2026-03-20", "Hall B, stand 214"],
  ["Beta for ten teams", "release", "2026-03-16", "2026-03-24"],
  ["Version 5.0 goes live", "release", "2026-03-25"],
  ["Write to all customers", "customers", "2026-03-26", "2026-03-27"],
  ["Help teams move to 5.0", "customers", "2026-03-30", "2026-04-08"],
  ["Paige away", "away", "2026-04-01", "2026-04-07"],
  ["Open days for developers", "events", "2026-04-16", "2026-04-17"],
  ["Plan version 5.1", "release", "2026-04-20", "2026-04-23"],
  ["Team dinner", "events", "2026-03-19T19:00", "2026-03-19T22:00", "Restaurant by the station"],
  ["Call with Lumen Labs", "customers", "2026-03-10T15:00", "2026-03-10T15:30"],
  ["Go through open bugs", "release", "2026-03-13T11:00", "2026-03-13T12:00"],
  ["Try the demo for Oslo", "events", "2026-03-13T14:00", "2026-03-13T16:00", "Big room"],
  ["Night train to Oslo", "events", "2026-03-16T22:30", "2026-03-17T06:15"],
  ["Lunch with Fjord Bank", "customers", "2026-03-24T12:00", "2026-03-24T13:30"],
  ["Talk about the numbers", "customers", "2026-03-31T10:00", "2026-03-31T11:00"],
  ["Choose the launch picture", "release", "2026-03-11T14:00", "2026-03-11T15:00", "Small room"],
  ["Visit from Nordlys Studio", "events", "2026-03-05T09:30", "2026-03-05T11:00"],
];

// Every Monday and every second Friday.
const meetings = Array.from({ length: 90 }, (_, index) => addDays("2026-02-02", index)).flatMap((date, index): Row[] => {
  if (getWeekday(date) === 1) return [["Week plan", "release", `${date}T09:00`, `${date}T09:30`]];
  if (index % 14 === 11) return [["Team breakfast", "events", `${date}T08:30`, `${date}T09:15`, "Big room"]];
  return [];
});

export const events: CalendarEvent[] = [...plans, ...meetings].map(([title, calendar, start, end = start, place, note], index) => ({
  id: `plan-${index}`,
  title,
  calendar,
  start,
  end,
  place,
  note,
}));

export const user = { name: "Lena Hoff", email: "lena@presets.example" };
export const workspaces: Workspace[] = [
  {
    id: "presets",
    name: "Presets",
    logo: createElement(PresetsLogo),
    favorites: ["release", "oslo"],
    projects: [
      { id: "release", label: "Version 5.0", href: "#release", done: 0.7 },
      { id: "oslo", label: "Conference in Oslo", href: "#oslo", done: 0.35 },
      { id: "mobile", label: "Mobile app", href: "#mobile", done: 0.1 },
      { id: "status", label: "Status page", href: "#status", done: 1 },
      { id: "docs", label: "Docs in three languages", href: "#docs", done: 0.5 },
    ],
  },
  {
    id: "lumen",
    name: "Lumen Labs",
    favorites: [],
    projects: [
      { id: "portal", label: "Customer portal", href: "#portal", done: 0.85 },
      { id: "reports", label: "Weekly reports", href: "#reports", done: 0.2 },
    ],
  },
];

export const pages: Page[] = [
  { label: "Inbox", href: "#inbox", icon: "M4 5h16v14H4zM4 13h4.5l1.5 2.5h4l1.5-2.5H20" },
  { label: "My work", href: "#my-work", icon: "M5 6.5l1.5 1.5L9 5M5 13.5l1.5 1.5L9 12M12.5 7H20M12.5 14H20M12.5 20H20M5.5 20H7" },
  { label: "Calendar", href: "#calendar", icon: "M4 6h16v14H4zM4 10.5h16M8.5 3.5V7M15.5 3.5V7" },
  { label: "Customers", href: "#customers", icon: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 15c2 .8 3 2.5 3 5" },
];
