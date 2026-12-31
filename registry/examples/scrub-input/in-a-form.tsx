"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldDescription, FieldLabel, Form } from "@/components/presets/field";
import { ScrubInput } from "@/components/presets/scrub-input";

export default function ScrubInputInAForm() {
  const [message, setMessage] = useState("");

  return (
    <Form className="grid w-full max-w-xs gap-4" onFormSubmit={({ length }) => setMessage(`Saved ${length} minutes.`)}>
      <Field name="length">
        <FieldLabel>Meeting length</FieldLabel>
        <ScrubInput label="Time" unit="min" units={{ h: 60 }} defaultValue={45} min={5} max={480} step={5} decimals={0} />
        <FieldDescription>You can type 1h + 15.</FieldDescription>
      </Field>
      <Button type="submit">Save</Button>
      <p role="status" className="text-sm text-muted-foreground empty:sr-only">
        {message}
      </p>
    </Form>
  );
}
