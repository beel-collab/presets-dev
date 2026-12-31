"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldDescription, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { PhoneInput } from "@/components/presets/phone-input";

export default function PhoneInputContact() {
  const [saved, setSaved] = useState("");

  return (
    <Form className="flex w-full max-w-sm flex-col gap-4" onFormSubmit={({ phone }) => setSaved(phone)}>
      <Field name="phone">
        <FieldLabel>Mobile number</FieldLabel>
        <PhoneInput required commonCountries={["US", "CA", "MX", "GB"]} defaultValue="+14155550134" />
        <FieldDescription>We only call about your delivery.</FieldDescription>
        <FieldError match="valueMissing">Enter your mobile number.</FieldError>
        <FieldError match="patternMismatch">This number is too short or too long.</FieldError>
      </Field>
      <Button type="submit">Save number</Button>
      <p role="status" className="text-sm text-muted-foreground tabular-nums empty:sr-only">
        {saved && `Saved as ${saved}.`}
      </p>
    </Form>
  );
}
