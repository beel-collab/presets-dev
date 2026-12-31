"use client";

import { useState } from "react";
import { AreaChart } from "@/components/presets/area-chart";
import { Button } from "@/components/presets/button";

const regions = {
  Europe: [
    [42, 18], [38, 15], [35, 12], [51, 20], [88, 41], [124, 66], [131, 72], [127, 70], [138, 81], [116, 64], [83, 45], [57, 27],
  ],
  Asia: [
    [96, 51], [118, 63], [127, 70], [121, 59], [102, 48], [74, 36], [52, 24], [38, 17], [31, 13], [36, 15], [54, 26], [79, 40],
  ],
};
type Region = keyof typeof regions;

export default function AreaChartLive() {
  const [region, setRegion] = useState<Region>("Europe");

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div role="group" aria-label="Region" className="flex gap-1">
        {(Object.keys(regions) as Region[]).map((name) => (
          <Button key={name} size="sm" variant={name === region ? "secondary" : "ghost"} aria-pressed={name === region} onClick={() => setRegion(name)}>
            {name}
          </Button>
        ))}
      </div>
      <AreaChart
        label={`Data used by hour, ${region}`}
        data={regions[region].map((values, index) => ({ label: `${String(index * 2).padStart(2, "0")}:00`, values }))}
        series={["Downloads", "Uploads"]}
        stacked
        format={{ style: "unit", unit: "gigabyte" }}
      />
    </div>
  );
}
