"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { SankeyChart } from "@/components/presets/sankey-chart";

const visits = {
  Weekdays: [
    { from: "Search", to: "Home", value: 2100 },
    { from: "Search", to: "Docs", value: 3400 },
    { from: "Newsletter", to: "Home", value: 900 },
    { from: "Home", to: "Pricing", value: 1300 },
    { from: "Home", to: "Closed the page", value: 1700 },
    { from: "Docs", to: "Pricing", value: 600 },
    { from: "Docs", to: "Closed the page", value: 2800 },
    { from: "Pricing", to: "Signed up", value: 420 },
    { from: "Pricing", to: "Closed the page", value: 1480 },
  ],
  Weekend: [
    { from: "Search", to: "Home", value: 1300 },
    { from: "Search", to: "Docs", value: 500 },
    { from: "Newsletter", to: "Home", value: 1600 },
    { from: "Home", to: "Pricing", value: 1500 },
    { from: "Home", to: "Closed the page", value: 1400 },
    { from: "Docs", to: "Pricing", value: 90 },
    { from: "Docs", to: "Closed the page", value: 410 },
    { from: "Pricing", to: "Signed up", value: 510 },
    { from: "Pricing", to: "Closed the page", value: 1080 },
  ],
};
type Days = keyof typeof visits;

export default function SankeyChartVisits() {
  const [days, setDays] = useState<Days>("Weekdays");

  return (
    <div className="flex w-full max-w-3xl flex-col gap-6">
      <div role="group" aria-label="Days" className="flex gap-1">
        {(Object.keys(visits) as Days[]).map((name) => (
          <Button key={name} size="sm" variant={name === days ? "secondary" : "ghost"} aria-pressed={name === days} onClick={() => setDays(name)}>
            {name}
          </Button>
        ))}
      </div>
      <SankeyChart label={`Ways through the site, ${days.toLowerCase()}`} links={visits[days]} />
    </div>
  );
}
