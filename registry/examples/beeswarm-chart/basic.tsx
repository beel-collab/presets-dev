"use client";

import { useState } from "react";
import { BeeswarmChart } from "@/components/presets/beeswarm-chart";
import { Card, CardDescription, CardTitle } from "@/components/presets/card";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { plans, tickets } from "./sample";

export default function BeeswarmChartBasic() {
  const [view, setView] = useState("all");

  return (
    <Card className="w-full max-w-3xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <CardTitle>Free teams wait the longest</CardTitle>
          <CardDescription className="mt-1.5">{`${tickets.length} support tickets on Friday, each one a dot`}</CardDescription>
        </div>
        <SegmentedControl
          aria-label="View"
          value={view}
          onValueChange={setView}
          options={[
            { value: "all", label: "Together" },
            { value: "plans", label: "By plan" },
          ]}
        />
      </div>
      <BeeswarmChart
        label="Time to the first answer for each ticket"
        data={tickets}
        groups={plans}
        names={{ value: "Time to the first answer" }}
        apart={view === "plans"}
        lines={[{ value: 45, label: "Promised 45 min" }]}
        format={{ style: "unit", unit: "minute" }}
        className="h-88 max-sm:h-104"
      />
    </Card>
  );
}
