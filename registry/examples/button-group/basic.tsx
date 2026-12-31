"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { ButtonGroup } from "@/components/presets/button-group";
import { cn } from "@/lib/utils";

/** Monday, September 14. In your app, start from the day it is now. */
const firstDay = 14;
const today = 16;
const dayOf = (day: number) => new Date(Date.UTC(2026, 8, day));
const write = (date: Date, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(date);

export default function ButtonGroupBasic() {
  const [start, setStart] = useState(firstDay);

  return (
    <div className="w-full max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold tracking-tight" aria-live="polite">
          {write(dayOf(start), { month: "long", year: "numeric" })}
        </h3>
        <ButtonGroup aria-label="Change week">
          <Button variant="secondary" size="icon" aria-label="Previous week" onClick={() => setStart(start - 7)}>
            <Chevron path="m15 6-6 6 6 6" />
          </Button>
          <Button variant="secondary" onClick={() => setStart(firstDay)}>
            Today
          </Button>
          <Button variant="secondary" size="icon" aria-label="Next week" onClick={() => setStart(start + 7)}>
            <Chevron path="m9 6 6 6-6 6" />
          </Button>
        </ButtonGroup>
      </div>
      <ol className="mt-5 grid grid-cols-7 text-center">
        {Array.from({ length: 7 }, (_, index) => {
          const date = dayOf(start + index);
          const isToday = start + index === today;
          return (
            <li key={index} aria-current={isToday ? "date" : undefined} className="flex flex-col items-center gap-1.5">
              <span className="text-xs text-muted-foreground">{write(date, { weekday: "short" })}</span>
              <span className={cn("grid size-9 place-items-center rounded-full font-medium tabular-nums", isToday && "bg-primary text-primary-foreground")}>{date.getUTCDate()}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Chevron({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
