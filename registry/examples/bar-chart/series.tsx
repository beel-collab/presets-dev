"use client";

import { useState } from "react";
import { BarChart } from "@/components/presets/bar-chart";
import { Switch } from "@/components/presets/switch";

const tickets = [
  { label: "Jan", value: [320, 140, 60] },
  { label: "Feb", value: [345, 155, 48] },
  { label: "Mar", value: [298, 190, 72] },
  { label: "Apr", value: [410, 205, 66] },
  { label: "May", value: [388, 240, 91] },
  { label: "Jun", value: [362, 266, 84] },
];

export default function BarChartSeries() {
  const [stacked, setStacked] = useState(true);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <label className="flex items-center gap-2 self-end text-sm">
        Stacked
        <Switch checked={stacked} onCheckedChange={setStacked} />
      </label>
      <BarChart label="Support requests by month" data={tickets} series={["Email", "Chat", "Phone"]} stacked={stacked} />
    </div>
  );
}
