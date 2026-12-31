"use client";

import { useState } from "react";
import { Card, CardDescription, CardTitle } from "@/components/presets/card";
import { ChordChart } from "@/components/presets/chord-chart";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { lastWeek, thisWeek, tools } from "./sample";

export default function ChordChartBasic() {
  const [week, setWeek] = useState("this");
  return (
    <Card className="w-full max-w-3xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <CardTitle>Events between your tools</CardTitle>
          <CardDescription>Messages, links and updates that one tool sent to another.</CardDescription>
        </div>
        <SegmentedControl
          aria-label="Week"
          options={[
            { value: "last", label: "Last week" },
            { value: "this", label: "This week" },
          ]}
          value={week}
          onValueChange={setWeek}
        />
      </div>
      <ChordChart label="Events between your tools" links={week === "this" ? thisWeek : lastWeek} order={Object.keys(tools)} details={tools} names={{ group: "Tool" }} />
    </Card>
  );
}
