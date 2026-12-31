"use client";

import { useState } from "react";
import { BarChart } from "@/components/presets/bar-chart";
import { Button } from "@/components/presets/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";

const weeks = {
  "Last week": [182, 204, 231, 198, 167, 34, 28],
  "This week": [196, 248, 263, 227, 151, 41, 36],
};
type Week = keyof typeof weeks;
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function BarChartWeek() {
  const [week, setWeek] = useState<Week>("This week");
  const total = weeks[week].reduce((sum, day) => sum + day, 0);

  return (
    <Card className="w-full max-w-2xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <CardHeader>
          <CardTitle>Deployments by day</CardTitle>
          <CardDescription>All projects, {week.toLowerCase()}</CardDescription>
          <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{total.toLocaleString("en-US")}</p>
        </CardHeader>
        <div role="group" aria-label="Week" className="flex gap-1 max-sm:-ml-3">
          {(Object.keys(weeks) as Week[]).map((name) => (
            <Button key={name} size="sm" variant={name === week ? "secondary" : "ghost"} aria-pressed={name === week} onClick={() => setWeek(name)}>
              {name}
            </Button>
          ))}
        </div>
      </div>
      <CardContent>
        <BarChart
          label={`Deployments by day, ${week.toLowerCase()}`}
          data={days.map((day, index) => ({ label: day, value: weeks[week][index] }))}
          average
        />
      </CardContent>
    </Card>
  );
}
