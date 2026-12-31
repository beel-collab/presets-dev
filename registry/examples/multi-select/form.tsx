"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { MultiSelect } from "@/components/presets/multi-select";

const countries = [
  { value: "br", label: "Brazil" },
  { value: "ca", label: "Canada" },
  { value: "de", label: "Germany" },
  { value: "in", label: "India" },
  { value: "jp", label: "Japan" },
  { value: "ke", label: "Kenya" },
  { value: "mx", label: "Mexico" },
  { value: "nz", label: "New Zealand" },
  { value: "no", label: "Norway" },
  { value: "pt", label: "Portugal" },
  { value: "ae", label: "United Arab Emirates" },
  { value: "gb", label: "United Kingdom" },
];

export default function MultiSelectForm() {
  const [saved, setSaved] = useState("");

  return (
    <Form
      className="flex w-full max-w-xs flex-col gap-4"
      onFormSubmit={(values) => setSaved(`Shipping to ${values.countries.length} ${values.countries.length === 1 ? "country" : "countries"}.`)}
    >
      <Field name="countries">
        <FieldLabel>Ships to</FieldLabel>
        <MultiSelect items={countries} required placeholder="Choose countries" searchPlaceholder="Search countries" />
        <FieldError match="valueMissing">Choose at least one country.</FieldError>
      </Field>
      <Button type="submit">Save</Button>
      <p role="status" className="text-sm text-muted-foreground empty:sr-only">
        {saved}
      </p>
    </Form>
  );
}
