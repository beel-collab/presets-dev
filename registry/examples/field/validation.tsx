"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";

export default function FieldValidation() {
  const [sent, setSent] = useState(false);

  return (
    <Form className="flex w-full max-w-xs flex-col gap-4" onFormSubmit={() => setSent(true)}>
      <Field name="email">
        <FieldLabel>Email</FieldLabel>
        <Input type="email" required autoComplete="email" />
        <FieldError match="valueMissing">Enter your email.</FieldError>
        <FieldError match="typeMismatch">Enter a full email, like you@example.com.</FieldError>
      </Field>
      <Button type="submit">Send link</Button>
      <p role="status" className="text-sm text-muted-foreground empty:hidden">
        {sent ? "Link sent." : ""}
      </p>
    </Form>
  );
}
