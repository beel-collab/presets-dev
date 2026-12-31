"use client";

import { useState } from "react";
import { ElasticSlider } from "@/components/presets/elastic-slider";
import { Dim, Loud, Quiet, Sunny } from "./icons";

const percent = { style: "percent" } as const;

export default function ElasticSliderBasic() {
  const [volume, setVolume] = useState(0.62);
  const [light, setLight] = useState(0.35);

  return (
    <div className="flex w-full max-w-sm flex-col gap-5 rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <h3 className="font-semibold">Living room</h3>
      <div>
        <Row name="Speaker" value={volume} />
        <ElasticSlider aria-label="Speaker volume" start={<Quiet />} end={<Loud />} max={1} step={0.01} largeStep={0.1} format={percent} value={volume} onValueChange={setVolume} />
      </div>
      <div>
        <Row name="Ceiling light" value={light} />
        <ElasticSlider aria-label="Ceiling light brightness" start={<Dim />} end={<Sunny />} max={1} step={0.01} largeStep={0.1} format={percent} value={light} onValueChange={setLight} />
      </div>
    </div>
  );
}

function Row({ name, value }: { name: string; value: number }) {
  return (
    <p className="mb-1 flex justify-between text-sm">
      {name}
      <span className="text-muted-foreground tabular-nums">{value === 0 ? "Off" : `${Math.round(value * 100)}%`}</span>
    </p>
  );
}
