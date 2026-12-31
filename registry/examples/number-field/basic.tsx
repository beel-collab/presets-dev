"use client";

import { useState } from "react";
import { Field, FieldDescription, FieldLabel } from "@/components/presets/field";
import { NumberField } from "@/components/presets/number-field";

const price = 12;

export default function NumberFieldBasic() {
  const [seats, setSeats] = useState<number | null>(8);

  return (
    <div className="w-full max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <Field name="seats" className="grid grid-cols-[1fr_9rem] items-center gap-x-6 gap-y-0.5">
        <FieldLabel>Seats</FieldLabel>
        <NumberField value={seats} onValueChange={setSeats} min={1} max={50} className="row-span-2" />
        <FieldDescription>${price} a month for each person</FieldDescription>
      </Field>
      <p className="mt-5 flex items-baseline justify-between border-t pt-4 text-sm">
        Every month
        <output className="text-xl font-semibold tabular-nums">${(seats ?? 0) * price}</output>
      </p>
    </div>
  );
}
