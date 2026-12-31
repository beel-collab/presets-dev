"use client";

import { HistogramSlider } from "@/components/presets/histogram-slider";
import { prices } from "./sample";

export default function HistogramSliderBasic() {
  return (
    <div className="w-full max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <HistogramSlider
        label="Price per night"
        data={prices}
        min={40}
        max={400}
        step={10}
        bars={36}
        openEnd
        defaultValue={[90, 210]}
        names={{ one: "home", other: "homes" }}
        format={{ style: "currency", currency: "USD" }}
      />
    </div>
  );
}
