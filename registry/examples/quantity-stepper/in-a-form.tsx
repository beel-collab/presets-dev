"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { QuantityStepper } from "@/components/presets/quantity-stepper";

export default function QuantityStepperInAForm() {
  const [message, setMessage] = useState("");

  return (
    <Form className="grid w-full max-w-xs gap-4" onFormSubmit={({ seats }) => setMessage(`Seats added: ${seats}.`)}>
      <Field name="seats">
        <FieldLabel>Extra seats</FieldLabel>
        <QuantityStepper label="Add seat" required max={8} />
        <FieldError match="valueMissing">Add at least one seat.</FieldError>
      </Field>
      <Button type="submit">Add to plan</Button>
      <p role="status" className="text-sm text-muted-foreground empty:sr-only">
        {message}
      </p>
    </Form>
  );
}
