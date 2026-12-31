"use client";

import { useState } from "react";
import { ChartRangePicker } from "@/components/presets/chart-range-picker";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { failed } from "./sample";

const months = [
  { value: "2026-09", label: "September", last: 30 },
  { value: "2026-10", label: "October", last: 31 },
  { value: "2026-11", label: "November", last: 30 },
];
const daysOf = ({ value, last }: (typeof months)[number]) => ({ from: `${value}-01`, to: `${value}-${last}` });

export default function ChartRangePickerUseDays() {
  const [days, setDays] = useState(daysOf(months[1]));
  // Nothing is chosen while the window is not exactly one month.
  const month = months.find((one) => daysOf(one).from === days.from && daysOf(one).to === days.to);

  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-4">
      <SegmentedControl aria-label="Month" value={month?.value ?? ""} onValueChange={(value) => setDays(daysOf(months.find((one) => one.value === value) ?? months[0]))} options={months} />
      <ChartRangePicker label="Failed runs by day" data={failed} value={days} onValueChange={setDays} by="average" lessIsBetter format={{ style: "percent", maximumFractionDigits: 1 }} />
      <p className="text-sm text-muted-foreground">
        Your code gets {days.from} and {days.to}.
      </p>
    </div>
  );
}
