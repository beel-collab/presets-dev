"use client";

import { useState } from "react";
import { Field, FieldLabel } from "@/components/presets/field";
import { CheckboxCard, CheckboxCards } from "@/components/presets/radio-cards";

const extras = [
  { value: "backups", title: "Daily backups", description: "Kept for 30 days.", price: 5 },
  { value: "seats", title: "Ten more seats", description: "For people outside your company.", price: 40 },
  { value: "support", title: "Phone support", description: "Not in your country yet.", price: 25, disabled: true },
];

export default function RadioCardsCheckboxes() {
  const [chosen, setChosen] = useState(["backups"]);
  const total = extras.reduce((sum, extra) => (chosen.includes(extra.value) ? sum + extra.price : sum), 0);

  return (
    <Field name="extras" className="max-w-md gap-3">
      <FieldLabel>Extras</FieldLabel>
      <CheckboxCards value={chosen} onValueChange={setChosen}>
        {extras.map(({ price, ...extra }) => (
          <CheckboxCard key={extra.value} aside={`$${price}`} {...extra} />
        ))}
      </CheckboxCards>
      <p role="status" className="flex w-full justify-between px-4 pt-1 text-sm">
        <span className="text-muted-foreground">Added each month</span>
        <span className="font-medium tabular-nums">${total}</span>
      </p>
    </Field>
  );
}
