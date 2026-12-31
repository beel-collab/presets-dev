"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { LineChart } from "@/components/presets/line-chart";
import { SegmentedControl } from "@/components/presets/segmented-control";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const visits = {
  "Last week": [790, 860, 810, 540, 190, 610, 680],
  "This week": [820, 930, 1240, 1180, 1390, 640, 710],
};
type Week = keyof typeof visits;

export default function LineChartCard() {
  const [week, setWeek] = useState<Week>("This week");
  const total = visits[week].reduce((sum, value) => sum + value, 0);

  return (
    <Card className="w-full">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <CardHeader>
          <CardTitle>Visits</CardTitle>
          <CardDescription>
            {total.toLocaleString("en-US")} {week === "Last week" ? "last week. The site was down on Friday." : "this week"}
          </CardDescription>
        </CardHeader>
        <SegmentedControl aria-label="Week" value={week} onValueChange={setWeek} options={(Object.keys(visits) as Week[]).map((name) => ({ value: name, label: name }))} />
      </div>
      <CardContent>
        <LineChart label={`Visits by day, ${week.toLowerCase()}`} data={days.map((label, index) => ({ label, value: visits[week][index] }))} className="h-52" />
      </CardContent>
    </Card>
  );
}
