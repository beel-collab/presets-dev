"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { SplitBar } from "@/components/presets/split-bar";

const costs = {
  now: [
    { label: "Wages", value: 48200 },
    { label: "Rent", value: 12400 },
    { label: "Marketing", value: 9100 },
    { label: "Software", value: 3850 },
    { label: "Travel", value: 640 },
  ],
  before: [
    { label: "Wages", value: 31500 },
    { label: "Rent", value: 12400 },
    { label: "Marketing", value: 3200 },
    { label: "Software", value: 2900 },
    { label: "Travel", value: 5150 },
  ],
};

export default function SplitBarChange() {
  const [year, setYear] = useState<keyof typeof costs>("now");

  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold">Costs in December</h3>
        <SegmentedControl
          aria-label="Year"
          value={year}
          onValueChange={setYear}
          options={[
            { value: "before", label: "2025" },
            { value: "now", label: "2026" },
          ]}
        />
      </div>
      <SplitBar label="Costs in December" data={costs[year]} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />
    </div>
  );
}
