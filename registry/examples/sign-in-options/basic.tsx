"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { SignInOptions } from "@/components/presets/sign-in-options";

const wait = () => new Promise((resolve) => setTimeout(resolve, 1200));

export default function SignInOptionsBasic() {
  const [sending, setSending] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [sent, setSent] = useState(false);

  // Replace with your own server call.
  async function send() {
    setSending(true);
    await wait();
    setSending(false);
    setSent(true);
  }

  // Replace with your own. Nothing is connected here, so it says so.
  async function signInWith(option: string) {
    await wait();
    return `This example is not connected to ${{ google: "Google", github: "GitHub" }[option] ?? "a server"}. Use your email.`;
  }

  return (
    <section aria-labelledby="basic-title" className="flex w-full max-w-sm flex-col gap-5 rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-5 sm:p-6">
      <h2 id="basic-title" className="text-xl font-semibold tracking-tight">
        Sign in to your orders
      </h2>
      <Form className="flex flex-col gap-4" onFormSubmit={send}>
        <Field name="email">
          <FieldLabel>Email</FieldLabel>
          <Input type="email" autoComplete="email" required />
          <FieldError match="valueMissing">Enter your email.</FieldError>
          <FieldError match="typeMismatch">Enter a full email, like you@example.com.</FieldError>
        </Field>
        <Button type="submit" size="lg" loading={sending} disabled={waiting}>
          Email me a code
        </Button>
        <p role="status" className="text-sm text-muted-foreground empty:sr-only">
          {sent && "This is only an example. No email was sent."}
        </p>
      </Form>
      <SignInOptions onSelect={signInWith} disabled={sending} onPendingChange={setWaiting} />
    </section>
  );
}
