"use client";

import { useState } from "react";
import { ElasticSlider } from "@/components/presets/elastic-slider";
import { Field, FieldLabel } from "@/components/presets/field";
import { Large, Small } from "./icons";

export default function ElasticSliderTextSize() {
  const [size, setSize] = useState(18);

  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <p className="h-32 overflow-hidden text-pretty" style={{ fontSize: size, lineHeight: 1.5 }}>
        Feed the starter in the evening. In the morning it should be twice as high and full of bubbles.
      </p>
      <Field name="size">
        <FieldLabel>Text size</FieldLabel>
        <ElasticSlider start={<Small />} end={<Large />} min={14} max={24} largeStep={2} value={size} onValueChange={setSize} />
      </Field>
    </div>
  );
}
