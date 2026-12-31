"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { CodeField } from "@/components/presets/code-field";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";

export interface OneTimeCodeProps {
  /** The address the code was sent to. */
  email: string;
  /** Checks the code on your server. Return a message to show an error, or nothing when it worked. */
  onVerify: (code: string) => Promise<string | null | void>;
  /** Sends a new code to the address. It answers like onVerify. Without it, the button is not there. */
  onSendNew?: (email: string) => Promise<string | null | void>;
}

export function OneTimeCode({ email, onVerify, onSendNew }: OneTimeCodeProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<"verify" | "send" | null>(null);
  const codeField = useRef<HTMLDivElement>(null);

  async function run(action: "verify" | "send", task: () => Promise<string | null | void>) {
    if (busy) return;
    setBusy(action);
    setError(null);
    setNotice(null);
    try {
      const problem = (await task()) || null;
      setError(problem);
      if (action === "send" && !problem) setNotice("We sent a new code.");
      if (action === "verify" && problem) {
        // Clear the wrong code, so people can type the next one right away.
        setCode("");
        codeField.current?.querySelector("input")?.focus();
      }
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="flex w-full justify-center px-4 py-16">
      <Card className="w-full max-w-sm shadow-sm sm:p-6">
        <CardHeader>
          <span className="mb-3 grid size-11 place-items-center rounded-lg bg-green-soft text-green-ink">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 6h18v13H3zM3.5 7l8.5 6.5L20.5 7" />
            </svg>
          </span>
          <CardTitle as="h1" className="text-2xl font-semibold tracking-tight">
            Check your email
          </CardTitle>
          <CardDescription>
            Enter the 6-digit code we sent to <span className="font-medium break-words text-foreground">{email}</span>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form<{ code: string }>
            className="flex flex-col gap-5"
            onFormSubmit={(values) => run("verify", () => onVerify(values.code))}
          >
            <Field name="code">
              <FieldLabel>Code</FieldLabel>
              <CodeField
                ref={codeField}
                value={code}
                onValueChange={setCode}
                autoSubmit
                required
                readOnly={busy === "verify"}
              />
              {!error && <FieldError>Enter all 6 numbers.</FieldError>}
            </Field>
            <div role="alert" className="text-destructive empty:sr-only">
              {error}
            </div>
            <Button type="submit" size="lg" loading={busy === "verify"}>
              Continue
            </Button>
          </Form>
          <div className="mt-4 flex flex-col items-center gap-2 text-center text-muted-foreground">
            {onSendNew && (
              <Button variant="link" className="text-foreground" loading={busy === "send"} disabled={busy === "verify"} onClick={() => run("send", () => onSendNew(email))}>
                Send a new code
              </Button>
            )}
            <p role="status" className="empty:sr-only">
              {notice}
            </p>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
