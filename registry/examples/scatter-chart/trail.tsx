"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { ScatterChart } from "@/components/presets/scatter-chart";

const months = ["Dec 2025", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov 2026"];
const hours = [31, 29.5, 28, 27.5, 24, 19, 15.5, 13, 12.5, 10, 8.5, 7];
const happy = [71, 70, 72, 71, 74, 73, 79, 83, 82, 87, 90, 92];

export default function ScatterChartTrail() {
  const [run, setRun] = useState(1);

  return (
    <Card className="w-full max-w-2xl">
      <div className="flex items-start justify-between gap-4">
        <CardHeader>
          <CardTitle>Faster answers, happier customers</CardTitle>
          <CardDescription>The support team, month by month</CardDescription>
        </CardHeader>
        <Button size="sm" variant="outline" className="motion-reduce:hidden" onClick={() => setRun(run + 1)}>
          Replay
        </Button>
      </div>
      <ScatterChart
        label="Time to first answer and happy customers, by month"
        data={months.map((label, index) => ({ label, x: hours[index], y: happy[index], named: label === "May" }))}
        names={{ x: "Hours to first answer", y: "Happy customers" }}
        format={{ x: { maximumFractionDigits: 1 }, y: { style: "unit", unit: "percent" } }}
        trail
        run={run}
      />
    </Card>
  );
}
