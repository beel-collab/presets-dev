"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { PasswordField } from "@/components/presets/password-field";
import { PasswordStrength } from "@/components/presets/password-strength";
import { checkPassword } from "@/components/presets/password-strength-check";

export default function PasswordStrengthCreateAccount() {
  const [email, setEmail] = useState("lena@presets.example");
  const [password, setPassword] = useState("lena2024");
  const [isDone, setIsDone] = useState(false);

  return (
    <Form className="flex w-full max-w-sm flex-col gap-5 rounded-2xl bg-card p-5 shadow-(--shadow-box)" onFormSubmit={() => setIsDone(true)}>
      <h3 className="text-lg font-semibold tracking-tight">Create your account</h3>
      <Field name="email">
        <FieldLabel>Email</FieldLabel>
        <Input type="email" autoComplete="username" required value={email} onValueChange={setEmail} />
        <FieldError match="valueMissing">Enter your email.</FieldError>
        <FieldError match="typeMismatch">Enter an email such as lena@presets.example.</FieldError>
      </Field>
      <Field name="password" validate={(value) => (checkPassword(String(value ?? ""), [email]).level < 2 ? "Choose a password that is at least good." : null)}>
        <FieldLabel>New password</FieldLabel>
        <PasswordField autoComplete="new-password" required value={password} onValueChange={setPassword} />
        <FieldError match="valueMissing">Enter a new password.</FieldError>
        <FieldError match="customError" />
        <PasswordStrength checklist password={password} avoid={[email]} onSuggest={setPassword} />
      </Field>
      <Button type="submit">Create account</Button>
      <p role="status" className="text-sm text-muted-foreground empty:sr-only">
        {isDone ? "Account created." : ""}
      </p>
    </Form>
  );
}
