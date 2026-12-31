"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { Field, FieldDescription, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";

export default function FieldBasic() {
  const [username, setUsername] = useState("sam ortiz");
  const [saved, setSaved] = useState(false);
  const isWrong = !/^[a-z0-9-]*$/.test(username);

  return (
    <Card className="w-full max-w-sm">
      <Form className="grid gap-6" onFormSubmit={() => setSaved(true)} onChange={() => setSaved(false)}>
        <Field name="name">
          <FieldLabel note="Required">Full name</FieldLabel>
          <Input required autoComplete="name" defaultValue="Sam Ortiz" />
          <FieldDescription>Shown next to your comments.</FieldDescription>
          <FieldError match="valueMissing">Enter your full name.</FieldError>
        </Field>
        <Field name="username" invalid={isWrong}>
          <FieldLabel note="Required">Username</FieldLabel>
          <Input required autoComplete="username" autoCapitalize="none" spellCheck={false} value={username} onValueChange={setUsername} />
          {isWrong ? (
            <FieldError match>Use small letters, numbers and dashes. No&nbsp;spaces.</FieldError>
          ) : (
            <FieldDescription>People can mention you with @{username || "username"}.</FieldDescription>
          )}
          <FieldError match="valueMissing">Choose a username.</FieldError>
        </Field>
        <Button type="submit">{saved ? "Profile saved" : "Save profile"}</Button>
        <p role="status" className="sr-only">
          {saved && "Profile saved."}
        </p>
      </Form>
    </Card>
  );
}
