"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Treemap } from "@/components/presets/treemap";

const teams = ["Engineering", "Sales", "Support", "Design", "Marketing", "Finance", "People", "Legal"];
const sizes = {
  "2024": [34, 12, 15, 6, 5, 3, 2, 1],
  "2026": [61, 38, 22, 14, 17, 6, 7, 3],
};
type Year = keyof typeof sizes;

export default function TreemapFlat() {
  const [year, setYear] = useState<Year>("2026");

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div role="group" aria-label="Year" className="flex gap-1">
        {(Object.keys(sizes) as Year[]).map((name) => (
          <Button key={name} size="sm" variant={name === year ? "secondary" : "ghost"} aria-pressed={name === year} onClick={() => setYear(name)}>
            {name}
          </Button>
        ))}
      </div>
      <Treemap label={`People by team in ${year}`} wholeName="Everyone" data={teams.map((team, index) => ({ label: team, value: sizes[year][index] }))} className="h-72" />
    </div>
  );
}
