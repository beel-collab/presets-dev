"use client";

import { useState } from "react";
import { Calendar, type DateRange, useToday } from "@/components/presets/calendar";
import { addDays, dateFormatter } from "@/components/presets/calendar-dates";

const write = dateFormatter("en-US", { month: "short", day: "numeric" });

export default function CalendarRange() {
  const today = useToday();
  // Starts with a few days chosen. undefined means people have not touched it yet.
  const [chosen, setDays] = useState<DateRange | null>();
  const days = chosen === undefined && today ? { start: addDays(today, 5), end: addDays(today, 9) } : (chosen ?? null);
  // Replace with the days on which nobody can be away, such as a release.
  const taken = today ? [12, 13, 14, 27, 28].map((after) => addDays(today, after)) : [];

  return (
    <div className="w-full max-w-[40rem]">
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <h3 className="text-lg font-semibold">Your time off</h3>
        <p role="status" className="text-sm text-muted-foreground tabular-nums">
          {days ? `${write(days.start)} – ${write(days.end)}` : "Pick your first and last day"}
        </p>
      </div>
      <Calendar
        mode="range"
        months={2}
        className="max-w-none"
        min={today}
        isDateDisabled={(day) => taken.includes(day)}
        value={days}
        onValueChange={setDays}
      />
    </div>
  );
}
