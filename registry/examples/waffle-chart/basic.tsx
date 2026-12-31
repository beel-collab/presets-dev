"use client";

import { useState } from "react";
import { Card, CardDescription, CardTitle } from "@/components/presets/card";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { WaffleChart } from "@/components/presets/waffle-chart";

const names = ["Product team", "Platform team", "Coding agents", "Outside people", "Update bots"];
const merged = {
  October: [412, 238, 97, 61, 54],
  November: [398, 226, 241, 58, 52],
};
type Month = keyof typeof merged;

export default function WaffleChartBasic() {
  const [month, setMonth] = useState<Month>("November");
  const total = merged[month].reduce((sum, amount) => sum + amount, 0);

  return (
    <Card className="w-full max-w-2xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <CardTitle>{`Agents open ${Math.round((merged[month][2] / total) * 100)} of 100 pull requests`}</CardTitle>
          <CardDescription className="mt-1.5">{`${total} were merged in ${month}`}</CardDescription>
        </div>
        <SegmentedControl
          aria-label="Month"
          value={month}
          onValueChange={setMonth}
          options={[
            { value: "October", label: "October" },
            { value: "November", label: "November" },
          ]}
        />
      </div>
      <WaffleChart label={`Who opened the pull requests in ${month}`} data={names.map((label, index) => ({ label, value: merged[month][index] }))} />
    </Card>
  );
}
