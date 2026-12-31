"use client";

import { useState } from "react";
import { TimePicker } from "@/components/presets/time-picker";
import { Field, FieldError, FieldLabel } from "@/components/presets/field";

export default function TimePickerBasic() {
  const [start, setStart] = useState<string | null>("10:00");
  const [end, setEnd] = useState<string | null>("11:30");

  return (
    <div className="w-full max-w-md">
      <p className="mb-5 text-lg font-semibold">Weekly review</p>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="start">
          <FieldLabel>Starts</FieldLabel>
          <TimePicker
            value={start}
            onValueChange={(time) => {
              setStart(time);
              // An end before the new start makes no sense, so people pick it again.
              if (time && end && end <= time) setEnd(null);
            }}
          />
          <FieldError />
        </Field>
        <Field name="end">
          <FieldLabel>Ends</FieldLabel>
          <TimePicker min={start ?? undefined} from={start} value={end} onValueChange={setEnd} />
          <FieldError />
        </Field>
      </div>
    </div>
  );
}
