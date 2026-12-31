"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { TextMorph } from "@/components/presets/text-morph";

export default function TextMorphPrice() {
  const [period, setPeriod] = useState("month");

  return (
    <div className="flex flex-col items-center gap-6">
      <SegmentedControl
        aria-label="How often you pay"
        value={period}
        onValueChange={setPeriod}
        options={[
          { value: "month", label: "Monthly" },
          { value: "year", label: "Yearly" },
        ]}
      />
      <p className="text-3xl font-semibold tracking-tight">
        <TextMorph>{period === "month" ? "$24 per month" : "$240 per year"}</TextMorph>
      </p>
    </div>
  );
}
