"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { SlopeChart } from "@/components/presets/slope-chart";

const weeks = {
  urgent: [
    { label: "Payments", before: 9.5, after: 3.2 },
    { label: "Search", before: 6.1, after: 5.8 },
    { label: "Mobile", before: 7.4, after: 4.1 },
    { label: "Accounts", before: 4.2, after: 4.9 },
    { label: "Data", before: null, after: 6.7 },
  ],
  normal: [
    { label: "Payments", before: 31, after: 22 },
    { label: "Search", before: 26, after: 27.5 },
    { label: "Mobile", before: 38, after: 19 },
    { label: "Accounts", before: 17, after: 15 },
    { label: "Data", before: null, after: 33 },
  ],
};

export default function SlopeChartTeams() {
  const [kind, setKind] = useState<keyof typeof weeks>("urgent");

  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="font-semibold">Hours to fix a bug</h3>
        <SegmentedControl
          aria-label="Bugs"
          value={kind}
          onValueChange={setKind}
          options={[
            { value: "urgent", label: "Urgent" },
            { value: "normal", label: "Normal" },
          ]}
        />
      </div>
      <SlopeChart label={`Hours to fix a bug, ${kind}`} data={weeks[kind]} names={{ before: "Spring", after: "Autumn" }} change="percent" format={{ minimumFractionDigits: 1 }} className="h-72" />
    </div>
  );
}
