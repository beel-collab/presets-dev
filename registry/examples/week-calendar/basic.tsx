"use client";

import type { CommandGroup } from "@/components/presets/command-menu";
import { WeekCalendar } from "@/components/presets/week-calendar";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { calendars, events, now, pages, people, timeZone, user } from "./sample";

const search: CommandGroup[] = [{ title: "People", items: people.map((name) => ({ id: name, title: name, onSelect: () => (location.hash = "#people") })) }];

// Stands in for your server.
const save = () => new Promise((resolve) => setTimeout(resolve, 400));

export default function WeekCalendarBasic() {
  return (
    <WeekCalendar
      events={events}
      calendars={calendars}
      now={now}
      timeZone={timeZone}
      onSave={save}
      company="Presets"
      logo={<PresetsLogo />}
      pages={pages}
      current="#calendar"
      user={user}
      search={search}
      onSignOut={save}
    />
  );
}
