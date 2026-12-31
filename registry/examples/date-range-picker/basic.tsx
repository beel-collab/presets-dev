"use client";

import { useState } from "react";
import { useToday } from "@/components/presets/calendar";
import { DateRangeButton, type DateRange } from "@/components/presets/date-range-picker";
import { Sparkline } from "@/components/presets/sparkline";
import { getVisits } from "./sample";

export default function DateRangePickerBasic() {
  const [range, setRange] = useState<DateRange>({ start: "2026-11-23", end: "2026-12-13" });
  const visits = getVisits(range.start, range.end);
  const total = visits.reduce((sum, count) => sum + count, 0);

  return (
    <section className="w-full max-w-xl rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold">Visits to the docs</h3>
        <DateRangeButton label="Days in this report" max={useToday()} value={range} onValueChange={(next) => next && setRange(next)} />
      </div>
      <p className="mt-4 text-3xl font-semibold tracking-tight tabular-nums">{total.toLocaleString("en-US")}</p>
      <p className="mt-1 text-sm text-muted-foreground tabular-nums">
        {visits.length === 1 ? "on one day" : `in ${visits.length} days, ${Math.round(total / visits.length)} on a usual day`}
      </p>
      <Sparkline variant={visits.length > 45 ? "line" : "bars"} label="Visits each day" values={visits} className="mt-5 h-24 w-full" />
    </section>
  );
}
