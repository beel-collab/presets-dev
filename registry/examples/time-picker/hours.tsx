"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldDescription, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { TimePicker } from "@/components/presets/time-picker";

export default function TimePickerHours() {
  const [saved, setSaved] = useState("");

  return (
    <Form className="flex w-full max-w-xs flex-col gap-5" onFormSubmit={(values) => setSaved(`Pickup booked for ${values.pickup}.`)}>
      <Field name="pickup">
        <FieldLabel>Pickup time</FieldLabel>
        <TimePicker required min="08:00" max="18:00" step={15} />
        <FieldDescription>We are open from 8 AM to 6 PM.</FieldDescription>
        <FieldError match="valueMissing">Choose a time.</FieldError>
        {/* Says why typed text cannot be used. */}
        <FieldError match="customError" />
      </Field>
      <Button type="submit" className="self-start">
        Book pickup
      </Button>
      <p role="status" className="text-sm text-muted-foreground empty:hidden">
        {saved}
      </p>
    </Form>
  );
}
