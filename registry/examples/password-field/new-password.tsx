"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldDescription, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { PasswordField } from "@/components/presets/password-field";

export default function NewPassword() {
  const [saved, setSaved] = useState(false);

  return (
    <Form className="flex w-full max-w-xs flex-col gap-4" onFormSubmit={() => setSaved(true)}>
      <Field name="newPassword">
        <FieldLabel>New password</FieldLabel>
        <PasswordField autoComplete="new-password" minLength={12} required />
        <FieldDescription>Use at least 12 characters.</FieldDescription>
        <FieldError match="valueMissing">Enter a new password.</FieldError>
        <FieldError match="tooShort">This password is too short.</FieldError>
      </Field>
      <Button type="submit">Save password</Button>
      <p role="status" className="text-sm text-muted-foreground empty:sr-only">
        {saved ? "Saved." : ""}
      </p>
    </Form>
  );
}
