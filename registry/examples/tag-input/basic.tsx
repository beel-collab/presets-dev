"use client";

import { Field, FieldDescription, FieldLabel } from "@/components/presets/field";
import { TagInput } from "@/components/presets/tag-input";

function checkEmail(text: string) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return `“${text}” is not a full email.`;
}

export default function TagInputBasic() {
  return (
    <Field name="emails" className="max-w-sm">
      <FieldLabel>Invite people</FieldLabel>
      <TagInput
        inputMode="email"
        defaultValue={["lena@presets.example", "owen@presets.example"]}
        validate={checkEmail}
        separator={/[\s,;]+/}
        placeholder="name@example.com"
      />
      <FieldDescription>Type or paste emails, with a comma or a space between them.</FieldDescription>
    </Field>
  );
}
