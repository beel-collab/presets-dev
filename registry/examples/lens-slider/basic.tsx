"use client";

import { useState } from "react";
import { LensSlider } from "@/components/presets/lens-slider";

const points = [
  { value: 65, label: "Low rate" },
  { value: 90, label: "Usual rate" },
  { value: 115, label: "High rate" },
];

export default function LensSliderBasic() {
  const [[low, high], setRate] = useState<readonly [number, number]>([80, 102]);

  return (
    <div className="w-full max-w-lg rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <LensSlider
        label="What you want to pay a developer per hour"
        min={40}
        max={140}
        points={points}
        format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
        value={[low, high]}
        onValueChange={setRate}
      />
      <p className="mt-4 border-t pt-4 text-sm text-muted-foreground">
        {high < 90 ? "Most developers near you ask for more than this." : low > 90 ? "Most developers near you ask for less than this." : "This includes the usual rate near you."}
      </p>
    </div>
  );
}
