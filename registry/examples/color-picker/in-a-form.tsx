"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { ColorPicker } from "@/components/presets/color-picker";
import { Field, FieldDescription, FieldLabel, Form } from "@/components/presets/field";

export default function ColorPickerInAForm() {
  const [saved, setSaved] = useState("");

  return (
    <Form className="grid w-full max-w-xs gap-4" onFormSubmit={({ label }) => setSaved(label)}>
      <Field name="label">
        <FieldLabel>Label color</FieldLabel>
        <ColorPicker defaultValue="#e5484dcc" swatches={["#e5484d", "#f5a524", "#30a46c", "#0090ff", "#8e4ec6"]} />
        <FieldDescription>Shows next to each task with this label.</FieldDescription>
      </Field>
      <Button type="submit">Save label</Button>
      <p role="status" className="text-sm text-muted-foreground empty:sr-only">
        {saved && `Saved ${saved}.`}
      </p>
    </Form>
  );
}
