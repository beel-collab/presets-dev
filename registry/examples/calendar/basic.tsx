"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { Calendar, useToday } from "@/components/presets/calendar";
import { dateFormatter, getWeekday } from "@/components/presets/calendar-dates";

const write = dateFormatter("en-US", { weekday: "long", month: "long", day: "numeric" });

export default function CalendarBasic() {
  const [date, setDate] = useState<string>();
  const [booked, setBooked] = useState(false);

  return (
    <div className="w-full max-w-80 rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm">
      <div className="flex items-center gap-3 border-b p-4">
        <Avatar name="Lena Hoff" aria-hidden="true" />
        <div>
          <p className="font-semibold">Intro call with Lena Hoff</p>
          <p className="mt-0.5 text-xs text-muted-foreground">30 minutes, weekdays only</p>
        </div>
      </div>
      <Calendar
        className="max-w-none px-2.5 py-4 *:max-w-none"
        min={useToday()}
        isDateDisabled={(day) => getWeekday(day) === 0 || getWeekday(day) === 6}
        value={date}
        onValueChange={(day) => {
          setDate(day);
          setBooked(false);
        }}
      />
      <div className="flex items-center justify-between gap-3 border-t px-4 py-4">
        <p role="status" className="min-w-0">
          {date ? (booked ? `Booked for ${write(date)}` : write(date)) : <span className="text-muted-foreground">Pick a day</span>}
        </p>
        <Button size="sm" disabled={!date || booked} focusableWhenDisabled onClick={() => setBooked(true)}>
          Book
        </Button>
      </div>
    </div>
  );
}
