"use client";

import { useState } from "react";
import { HistogramSlider } from "@/components/presets/histogram-slider";
import { SegmentedControl } from "@/components/presets/segmented-control";

const toBars = (counts: number[]) => counts.map((count, index) => ({ from: 20 + index * 10, count }));

// A server can count large lists. Each bar is 10 square meters wide.
const sizes = {
  flats: toBars([210, 480, 912, 1344, 1520, 1290, 860, 540, 310, 190, 120, 64, 30, 12, 8, 2]),
  houses: toBars([0, 4, 22, 60, 118, 240, 402, 610, 744, 802, 690, 512, 380, 244, 160, 92]),
};

export default function HistogramSliderCounted() {
  const [kind, setKind] = useState<keyof typeof sizes>("flats");
  const [range, setRange] = useState<readonly [number, number]>([50, 100]);

  return (
    <div className="flex w-full max-w-md flex-col items-start gap-6">
      <SegmentedControl
        aria-label="Kind of home"
        value={kind}
        onValueChange={setKind}
        options={[
          { value: "flats", label: "Flats" },
          { value: "houses", label: "Houses" },
        ]}
      />
      <HistogramSlider
        label="Living space in m²"
        data={sizes[kind]}
        min={20}
        max={180}
        step={10}
        value={range}
        onValueChange={setRange}
        names={{ one: "home", other: "homes" }}
      />
    </div>
  );
}
