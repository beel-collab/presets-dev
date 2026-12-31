"use client";

import { useState } from "react";
import { Card, CardTitle } from "@/components/presets/card";
import { Gauge } from "@/components/presets/gauge";
import { SegmentedControl } from "@/components/presets/segmented-control";

const pages = {
  home: { name: "Home", score: 94, text: "Opens in 1.2 seconds on a phone." },
  pricing: { name: "Pricing", score: 71, text: "Opens in 2.6 seconds on a phone. The large photo takes half of that." },
  docs: { name: "Docs", score: 43, text: "Opens in 4.9 seconds on a phone. Three scripts load before the text." },
};

export default function GaugeScore() {
  const [page, setPage] = useState<keyof typeof pages>("pricing");
  const { name, score, text } = pages[page];

  return (
    <Card className="w-full max-w-sm items-center gap-5 text-center">
      <CardTitle>Page speed</CardTitle>
      <SegmentedControl aria-label="Page" value={page} onValueChange={setPage} options={(["home", "pricing", "docs"] as const).map((value) => ({ value, label: pages[value].name }))} />
      <Gauge
        label={`Speed score of ${name}`}
        value={score}
        zones={[{ name: "Slow", upTo: 49, tone: "bad" }, { name: "Fair", upTo: 84, tone: "warning" }, { name: "Fast", tone: "good" }]}
        target={85}
      />
      <p className="min-h-10 max-w-64 text-sm text-pretty text-muted-foreground">{text}</p>
    </Card>
  );
}
