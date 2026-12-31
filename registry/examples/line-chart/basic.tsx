"use client";

import { useState } from "react";
import { Badge } from "@/components/presets/badge";
import { Card, CardTitle } from "@/components/presets/card";
import { LineChart } from "@/components/presets/line-chart";
import { SegmentedControl } from "@/components/presets/segmented-control";

const ranges = {
  week: {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    now: [612, 584, 701, 745, 1048, 1312, 926],
    before: [590, 561, 640, 698, 972, 1105, 884],
    names: { value: "This week", previous: "Last week" },
  },
  month: {
    labels: Array.from({ length: 31 }, (_, index) => `Aug ${index + 1}`),
    now: [1184, 842, 548, 566, 610, 655, 938, 1206, 871, 572, 590, 634, 702, 1010, 1268, 902, 596, 1420, 1385, 940, 1022, 1244, 915, 612, 584, 701, 745, 1048, 1290, 936, 868],
    before: [1090, 806, 530, 541, 588, 602, 890, 1102, 824, 549, 552, 601, 640, 921, 1120, 838, 561, 574, 622, 668, 934, 1131, 852, 570, 561, 640, 698, 972, 1150, 871, 804],
    names: { value: "August", previous: "July" },
  },
  year: {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"],
    now: [17200, 16900, 18400, 19100, 20600, 21800, 23400, 27404],
    before: [15800, 15100, 16700, 17900, 18200, 19600, 20100, 23100],
    names: { value: "2026", previous: "2025" },
  },
};
const dollars = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;
const add = (numbers: number[]) => numbers.reduce((sum, number) => sum + number, 0);

export default function LineChartBasic() {
  const [range, setRange] = useState<keyof typeof ranges>("month");
  const { labels, now, before, names } = ranges[range];
  const change = (add(now) / add(before) - 1) * 100;

  return (
    <Card className="w-full max-w-3xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <CardTitle className="font-medium text-muted-foreground">Revenue</CardTitle>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-3xl font-semibold tracking-tight tabular-nums">{new Intl.NumberFormat("en-US", dollars).format(add(now))}</span>
            <Badge variant="green">{`Up ${change.toFixed(1)}%`}</Badge>
          </p>
        </div>
        <SegmentedControl
          aria-label="Time"
          value={range}
          onValueChange={setRange}
          options={[
            { value: "week", label: "Week" },
            { value: "month", label: "Month" },
            { value: "year", label: "Year" },
          ]}
        />
      </div>
      <LineChart label={`Revenue, ${names.value} and ${names.previous}`} data={labels.map((label, index) => ({ label, value: now[index], previous: before[index] }))} names={names} format={dollars} className="h-72" />
    </Card>
  );
}
