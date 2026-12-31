"use client";

import { MonthCalendar } from "@/components/presets/month-calendar";
import { calendars, events, pages, timeZone, today, user, workspaces } from "./sample";

// Stands in for your server.
const save = () => new Promise((resolve) => setTimeout(resolve, 400));

export default function MonthCalendarBasic() {
  return (
    <MonthCalendar
      events={events}
      calendars={calendars}
      today={today}
      timeZone={timeZone}
      onSave={save}
      user={user}
      workspaces={workspaces}
      pages={pages}
      current="#calendar"
      onSaveFavorites={save}
      onSignOut={save}
    />
  );
}
