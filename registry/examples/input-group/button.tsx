"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { InputGroup } from "@/components/presets/input-group";

// Stands in for your server.
async function checkCode(code: string) {
  await new Promise((done) => setTimeout(done, 700));
  return code.toUpperCase() === "SPRING10" ? "" : "This code does not exist. Check the letters and try again.";
}

export default function InputGroupButton() {
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");

  async function apply({ code }: { code?: string }) {
    if (!code) return setErrors({ code: "Type a code first." });
    setBusy(true);
    setMessage("");
    const problem = await checkCode(code);
    setBusy(false);
    if (problem) setErrors({ code: problem });
    else setMessage("You save 10% on your plan.");
  }

  return (
    <Form className="w-full max-w-sm" errors={errors} onFormSubmit={apply}>
      <Field name="code">
        <FieldLabel>Discount code</FieldLabel>
        <InputGroup>
          <Input placeholder="Such as SPRING10" autoComplete="off" autoCapitalize="characters" spellCheck={false} />
          <Button type="submit" variant="secondary" loading={busy}>
            Apply
          </Button>
        </InputGroup>
        <FieldError />
        <p role="status" className="text-xs font-medium text-green-ink empty:sr-only">
          {message}
        </p>
      </Field>
    </Form>
  );
}
