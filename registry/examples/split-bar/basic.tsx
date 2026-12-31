"use client";

import { useState } from "react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { SplitBar } from "@/components/presets/split-bar";

// Sample content: minutes for each step. In the last week the tests run side by side, so their part got smaller.
const names = ["Tests", "Packages", "Bundling", "Type checks", "Upload", "Waiting"];
const minutes = {
  "7": [292, 205, 141, 74, 38, 11],
  "30": [1940, 812, 596, 318, 164, 37],
  "90": [4120, 2980, 1890, 930, 510, 96],
};

export default function SplitBarBasic() {
  const [days, setDays] = useState<keyof typeof minutes>("30");
  const total = minutes[days].reduce((sum, value) => sum + value, 0);

  return (
    <Card className="w-full max-w-3xl gap-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <CardHeader>
          <CardTitle>Tests take {Math.round((minutes[days][0] / total) * 100)}% of the build time</CardTitle>
          <CardDescription>
            {total.toLocaleString("en-US")} minutes in the last {days} days
          </CardDescription>
        </CardHeader>
        <SegmentedControl aria-label="Time" value={days} onValueChange={setDays} options={(["7", "30", "90"] as const).map((value) => ({ value, label: `${value} days` }))} />
      </div>
      <SplitBar label="Build time by step, in minutes" data={names.map((label, index) => ({ label, value: minutes[days][index] }))} />
    </Card>
  );
}
