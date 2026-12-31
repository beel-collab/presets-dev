"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { SegmentedControl } from "@/components/presets/segmented-control";

export default function SegmentedControlForm() {
  const [saved, setSaved] = useState("");

  return (
    <Form className="flex w-full max-w-sm flex-col gap-4" onFormSubmit={(values) => setSaved(`Saved as ${values.priority}.`)}>
      <Field name="priority">
        <FieldLabel>Priority</FieldLabel>
        <SegmentedControl
          required
          className="w-full"
          options={[
            { value: "low", label: "Low" },
            { value: "normal", label: "Normal" },
            { value: "high", label: "High" },
            { value: "urgent", label: "Urgent", disabled: true },
          ]}
        />
        <FieldError match="valueMissing">Choose a priority.</FieldError>
      </Field>
      <Button type="submit">Create task</Button>
      <p role="status" className="text-sm text-muted-foreground empty:sr-only">
        {saved}
      </p>
    </Form>
  );
}
