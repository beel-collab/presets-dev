"use client";

import { useState } from "react";
import { Card, CardTitle } from "@/components/presets/card";
import { DonutChart } from "@/components/presets/donut-chart";
import { SegmentedControl } from "@/components/presets/segmented-control";

const names = ["Wages", "Cloud", "Office", "AI models", "Marketing", "Hiring", "Insurance", "Domains"];
const costs = {
  May: [16200, 11900, 7400, 4600, 3100, 640, 580, 210],
  June: [16800, 13250, 7400, 5900, 3700, 1980, 580, 210],
};
type Month = keyof typeof costs;

export default function DonutChartCosts() {
  const [month, setMonth] = useState<Month>("June");

  return (
    <Card className="w-full max-w-2xl gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <CardTitle>What the team spends</CardTitle>
        <SegmentedControl aria-label="Month" value={month} onValueChange={setMonth} options={[{ value: "May", label: "May" }, { value: "June", label: "June" }]} />
      </div>
      <DonutChart
        label={`What the team spent in ${month}`}
        data={names.map((name, index) => ({ label: name, value: costs[month][index] }))}
        names={{ other: "Other", total: `Total in ${month}` }}
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      />
    </Card>
  );
}
