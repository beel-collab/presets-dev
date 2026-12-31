"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";

// Stands in for your server.
const subscribe = () => new Promise((resolve) => setTimeout(resolve, 900));

export function MonthlyLetter() {
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"ask" | "sending" | "sent">("ask");

  async function send() {
    if (step !== "ask") return;
    setStep("sending");
    await subscribe();
    setStep("sent");
  }

  return (
    <>
      {step !== "sent" && (
        <Form onFormSubmit={send}>
          <Field name="email">
            <FieldLabel>One email a month about what is new</FieldLabel>
            <div className="flex w-full gap-2">
              <Input type="email" required autoComplete="email" placeholder="you@example.com" value={email} onValueChange={setEmail} readOnly={step === "sending"} />
              <Button type="submit" loading={step === "sending"}>
                Subscribe
              </Button>
            </div>
            <FieldError match="valueMissing">Enter your email.</FieldError>
            <FieldError match="typeMismatch">Enter a full email, like you@example.com.</FieldError>
          </Field>
        </Form>
      )}
      <p role="status" className="text-sm wrap-anywhere">
        {step === "sent" && `Almost done. Press the button in the email we sent to ${email}.`}
      </p>
    </>
  );
}
