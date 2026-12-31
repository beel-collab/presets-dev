"use client";

import { type KeyboardEvent, useState } from "react";
import { Button } from "@/components/presets/button";
import { addMonths, dateFormatter } from "@/components/presets/calendar-dates";
import { type CalendarEvent, dayOf, lastDayOf } from "@/components/presets/event-dates";
import { EventIcon } from "@/components/presets/event-parts";
import { cn } from "@/lib/utils";

interface MonthPickerProps {
  /** The first day of the month that is open. */
  month: string;
  today: string;
  events: CalendarEvent[];
  locale: string;
  onPick: (month: string) => void;
}

/** The months of a year. The line under a month is longer when more is planned. */
export function MonthPicker({ month, today, events, locale, onPick }: MonthPickerProps) {
  const [year, setYear] = useState(Number(month.slice(0, 4)));
  const months = Array.from({ length: 12 }, (_, index) => addMonths(`${year}-01-01`, index));
  const counts = months.map((first) => events.filter((event) => dayOf(event.start) < addMonths(first, 1) && lastDayOf(event) >= first).length);
  const most = Math.max(...counts, 8);
  const [short, long] = [dateFormatter(locale, { month: "short" }), dateFormatter(locale, { month: "long", year: "numeric" })];
  const stop = Math.max(months.indexOf(month), 0);

  function move(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = [...event.currentTarget.children] as HTMLElement[];
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 }[event.key];
    if (!step) return;
    event.preventDefault();
    buttons[buttons.indexOf(event.target as HTMLElement) + step]?.focus();
  }

  return (
    <div className="w-64">
      <div className="mb-2 flex items-center justify-between">
        <Button variant="ghost" size="icon" className="size-8 text-muted-foreground" aria-label="Last year" onClick={() => setYear(year - 1)}>
          <EventIcon path="m14 7-5 5 5 5" />
        </Button>
        <p role="status" className="text-sm font-medium tabular-nums">
          {year}
        </p>
        <Button variant="ghost" size="icon" className="size-8 text-muted-foreground" aria-label="Next year" onClick={() => setYear(year + 1)}>
          <EventIcon path="m10 7 5 5-5 5" />
        </Button>
      </div>
      <div role="group" aria-label="Months" onKeyDown={move} className="grid grid-cols-3 gap-1">
        {months.map((first, index) => (
          <button
            key={index}
            type="button"
            tabIndex={index === stop ? 0 : -1}
            aria-pressed={first === month}
            onClick={() => onPick(first)}
            className="group flex h-12 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md text-sm outline-ring transition-colors hover:bg-accent focus-visible:outline-2 aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            <span className="sr-only">{`${long(first)}, ${counts[index] === 1 ? "1 event" : `${counts[index]} events`}`}</span>
            <span aria-hidden="true" className={cn(first === `${today.slice(0, 7)}-01` && "font-semibold underline underline-offset-4")}>
              {short(first)}
            </span>
            <span aria-hidden="true" className="h-0.5 w-10 overflow-hidden rounded-full bg-muted group-aria-pressed:bg-primary-foreground/25">
              <span className="block h-full origin-left bg-primary group-aria-pressed:bg-primary-foreground" style={{ transform: `scaleX(${counts[index] / most})` }} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
