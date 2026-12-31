"use client";

import { useState } from "react";
import { Card, CardDescription, CardTitle } from "@/components/presets/card";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { SunburstChart } from "@/components/presets/sunburst-chart";
import { november, october } from "./sample";

export default function SunburstChartBasic() {
  const [month, setMonth] = useState("november");
  return (
    <Card className="w-full max-w-3xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <CardTitle>What the company spent</CardTitle>
          <CardDescription>Press a part to look inside it</CardDescription>
        </div>
        <SegmentedControl
          aria-label="Month"
          options={[
            { value: "october", label: "October" },
            { value: "november", label: "November" },
          ]}
          value={month}
          onValueChange={setMonth}
        />
      </div>
      <SunburstChart label={`Costs in ${month === "november" ? "November" : "October"}`} data={month === "november" ? november : october} wholeName="All costs" format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />
    </Card>
  );
}
