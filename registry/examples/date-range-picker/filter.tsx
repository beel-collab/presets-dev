"use client";

import { useState } from "react";
import { addDays, addMonths } from "@/components/presets/calendar-dates";
import { DateRangeButton, type DateRange } from "@/components/presets/date-range-picker";

const releases = [
  { id: 1, who: "Paige Nash", what: "New billing page", date: "2027-01-07" },
  { id: 2, who: "Sam Ortiz", what: "Search in the logs", date: "2027-01-19" },
  { id: 3, who: "Mira Solberg", what: "Company sign-in", date: "2027-02-03" },
  { id: 4, who: "Owen Adams", what: "Phone app", date: "2027-02-18" },
];

const presets = [
  { label: "Today", getRange: (today: string) => ({ start: today, end: today }) },
  { label: "Next 7 days", getRange: (today: string) => ({ start: today, end: addDays(today, 6) }) },
  { label: "Next 30 days", getRange: (today: string) => ({ start: today, end: addDays(today, 29) }) },
  {
    label: "Next month",
    getRange: (today: string) => {
      const start = addMonths(`${today.slice(0, 7)}-01`, 1);
      return { start, end: addDays(addMonths(start, 1), -1) };
    },
  },
];

export default function DateRangePickerFilter() {
  const [range, setRange] = useState<DateRange | null>(null);
  const shown = releases.filter(({ date }) => !range || (date >= range.start && date <= range.end));
  const write = (date: string) => new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

  return (
    <div className="w-full max-w-md">
      <DateRangeButton label="Release day" placeholder="Any day" clearable presets={presets} value={range} onValueChange={setRange} />
      <ul className="mt-3 divide-y text-sm">
        {shown.map(({ id, who, what, date }) => (
          <li key={id} className="flex justify-between gap-4 py-3">
            <span className="min-w-0">
              <span className="font-medium">{what}</span> <span className="text-muted-foreground">by {who}</span>
            </span>
            <span className="shrink-0 text-muted-foreground tabular-nums">{write(date)}</span>
          </li>
        ))}
      </ul>
      <p role="status" className="text-sm text-muted-foreground">
        {shown.length === 0 && "No releases on these days."}
      </p>
    </div>
  );
}
