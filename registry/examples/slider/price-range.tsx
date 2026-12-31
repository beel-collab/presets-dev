"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldLabel } from "@/components/presets/field";
import { Slider } from "@/components/presets/slider";

// How many homes there are for each $20 step, starting at $40.
const homes = [2, 4, 9, 14, 22, 31, 38, 35, 41, 33, 27, 24, 17, 19, 12, 9, 7, 8, 4, 5, 3, 2, 1, 2];
const [LOWEST, STEP] = [40, 20];
const HIGHEST = LOWEST + homes.length * STEP;
const tallest = Math.max(...homes);

export default function SliderPriceRange() {
  const [[low, high], setRange] = useState<readonly number[]>([120, 300]);
  const found = homes.reduce((sum, count, index) => {
    const price = LOWEST + index * STEP;
    return price >= low && price < high ? sum + count : sum;
  }, 0);
  const percent = (price: number) => ((price - LOWEST) / (HIGHEST - LOWEST)) * 100;

  return (
    <div className="w-full max-w-sm rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <Field name="price" className="gap-0">
        <div className="flex w-full items-baseline justify-between gap-4">
          <FieldLabel render={<span />} nativeLabel={false}>
            Price per night
          </FieldLabel>
          <span className="text-sm text-muted-foreground tabular-nums">
            ${low} to ${high}
          </span>
        </div>
        {/* The same bars twice: gray ones, and dark ones that are cut off at both ends of the range. */}
        <div aria-hidden="true" className="relative mt-5 h-20 w-full px-[9px]">
          <Bars className="bg-input" />
          <div className="absolute inset-y-0 inset-x-[9px]" style={{ clipPath: `inset(0 ${100 - percent(high)}% 0 ${percent(low)}%)` }}>
            <Bars className="bg-primary" />
          </div>
        </div>
        <Slider
          value={[low, high]}
          onValueChange={setRange}
          min={LOWEST}
          max={HIGHEST}
          step={STEP}
          minStepsBetweenValues={1}
          valueLabel={false}
          thumbLabels={["Lowest price", "Highest price"]}
          format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
          className="pointer-coarse:-mt-2"
        />
      </Field>
      <Button className="mt-4 w-full tabular-nums">
        Show {found} {found === 1 ? "home" : "homes"}
      </Button>
    </div>
  );
}

function Bars({ className }: { className: string }) {
  return (
    <div className="flex h-full items-end">
      {homes.map((count, index) => (
        <span key={index} className="h-full flex-1 px-px">
          <span className="flex h-full items-end">
            <span className={`w-full rounded-t-[2px] ${className}`} style={{ height: `${(count / tallest) * 100}%` }} />
          </span>
        </span>
      ))}
    </div>
  );
}
