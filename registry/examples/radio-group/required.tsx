"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldError, FieldItem, FieldLabel, Form } from "@/components/presets/field";
import { Radio, RadioGroup, RadioGroupLabel } from "@/components/presets/radio-group";

export default function RadioGroupRequired() {
  const [saved, setSaved] = useState(false);

  return (
    <Form className="flex w-full max-w-xs flex-col gap-4" onFormSubmit={() => setSaved(true)}>
      <Field name="size">
        <RadioGroup required>
          <RadioGroupLabel>Team size</RadioGroupLabel>
          <FieldItem>
            <Radio value="small" />
            <FieldLabel className="cursor-pointer font-normal">1 to 10 people</FieldLabel>
          </FieldItem>
          <FieldItem>
            <Radio value="large" />
            <FieldLabel className="cursor-pointer font-normal">More than 10 people</FieldLabel>
          </FieldItem>
        </RadioGroup>
        <FieldError match="valueMissing">Choose a team size.</FieldError>
      </Field>
      <Button type="submit">Continue</Button>
      <p role="status" className="text-sm text-muted-foreground empty:sr-only">
        {saved ? "Saved." : ""}
      </p>
    </Form>
  );
}
