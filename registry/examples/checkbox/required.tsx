"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Checkbox } from "@/components/presets/checkbox";
import { Field, FieldDescription, FieldError, FieldItem, FieldLabel, Form } from "@/components/presets/field";

export default function CheckboxRequired() {
  const [saved, setSaved] = useState(false);

  return (
    <Form className="flex w-full max-w-xs flex-col gap-4" onFormSubmit={() => setSaved(true)}>
      <Field name="terms">
        <FieldItem>
          <Checkbox required />
          <div className="flex flex-col gap-1.5">
            <FieldLabel>I agree to the terms</FieldLabel>
            <FieldDescription>You can close your account at any time.</FieldDescription>
          </div>
        </FieldItem>
        <FieldError match="valueMissing">Agree to the terms to continue.</FieldError>
      </Field>
      <Button type="submit">Continue</Button>
      <p role="status" className="text-sm text-muted-foreground empty:sr-only">
        {saved ? "Saved." : ""}
      </p>
    </Form>
  );
}
