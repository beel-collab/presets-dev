"use client";

import { CodeField } from "@/components/presets/code-field";
import { Field, FieldDescription, FieldLabel } from "@/components/presets/field";

export default function CodeFieldLetters() {
  return (
    <Field name="invite" className="max-w-64">
      <FieldLabel>Invite code</FieldLabel>
      <CodeField
        length={5}
        defaultValue="HB7"
        validationType="alphanumeric"
        normalizeValue={(value) => value.toUpperCase()}
        autoComplete="off"
      />
      <FieldDescription>It is on the card we gave you.</FieldDescription>
    </Field>
  );
}
