"use client";

import { useState } from "react";
import { useToday } from "@/components/presets/calendar";
import { DateRangePicker, type DateRange } from "@/components/presets/date-picker";

export default function DatePickerRange() {
  const [range, setRange] = useState<DateRange | null>({ start: "2026-11-03", end: "2026-11-16" });
  const days = range ? (Date.parse(range.end) - Date.parse(range.start)) / 86_400_000 + 1 : 0;

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <DateRangePicker aria-label="Report dates" max={useToday()} value={range} onValueChange={setRange} />
      <p className="text-sm text-muted-foreground tabular-nums">
        {range ? `The report covers ${days} ${days === 1 ? "day" : "days"}.` : "Choose the days for the report."}
      </p>
    </div>
  );
}
