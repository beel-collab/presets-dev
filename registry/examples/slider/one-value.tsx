"use client";

import { useState } from "react";
import { Field, FieldDescription, FieldLabel } from "@/components/presets/field";
import { Slider } from "@/components/presets/slider";

export default function SliderOneValue() {
  const [storage, setStorage] = useState(250);

  return (
    <Field name="storage" className="max-w-sm">
      <div className="flex w-full items-baseline justify-between gap-4">
        <FieldLabel>Storage</FieldLabel>
        <span className="text-sm tabular-nums">{storage.toLocaleString("en-US")} GB</span>
      </div>
      <Slider
        value={storage}
        onValueChange={setStorage}
        min={10}
        max={1000}
        step={10}
        largeStep={100}
        valueLabel={false}
        format={{ style: "unit", unit: "gigabyte" }}
      />
      <FieldDescription className="tabular-nums">${(storage * 0.04).toFixed(2)} per month</FieldDescription>
    </Field>
  );
}
