"use client";

import { useState } from "react";
import { AvatarGroup } from "@/components/presets/avatar-group";
import { Button } from "@/components/presets/button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import type { HelpPerson } from "@/components/presets/help-center-find";
import { Input } from "@/components/presets/input";
import { Textarea } from "@/components/presets/textarea";

const link = "inline-flex min-h-6 items-center rounded-sm font-medium underline decoration-foreground/30 underline-offset-4 outline-ring hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2";

// The form goes away after sending, so the focus moves to the message and screen readers read it.
function focusOnShow(element: HTMLElement | null) {
  element?.focus();
}

export interface HelpContactProps {
  contact: HelpPerson;
  /** The names of the people who answer. */
  people: string[];
  /** Sends the question to your team. Throw an error when it did not work. */
  onSend: (question: { email: string; text: string }) => Promise<unknown>;
  text: string;
  onText: (text: string) => void;
  /** The email of the last question that was sent. Shows the thanks instead of the form. */
  sentTo?: string;
  onSent: (email: string | undefined) => void;
}

/** The way to a person. It works without JavaScript too, then it opens the mail program. */
export function HelpContact({ contact, people, onSend, text, onText, sentTo, onSent }: HelpContactProps) {
  const [state, setState] = useState<"idle" | "sending" | "failed">("idle");

  async function send(email: string) {
    if (state === "sending") return;
    setState("sending");
    try {
      await onSend({ email, text });
      onSent(email);
      onText("");
      setState("idle");
    } catch {
      setState("failed");
    }
  }

  return (
    <section aria-labelledby="help-contact" data-help-contact className="mt-16 mb-6 grid gap-8 rounded-xl bg-muted p-5 sm:p-8 @3xl:grid-cols-[2fr_3fr] @3xl:gap-16 @3xl:p-10 dark:bg-card">
      <div>
        <h2 id="help-contact" className="text-2xl font-semibold tracking-tight">
          Ask a person
        </h2>
        <p className="mt-3 text-pretty text-muted-foreground">
          {contact.hours}. {contact.speed}
        </p>
        <AvatarGroup label="Who answers" people={people.map((name) => ({ name }))} className="mt-5" />
        <ul className="mt-6 space-y-2 text-sm">
          <li>
            <a href={`mailto:${contact.email}`} className={link}>
              {contact.email}
            </a>
          </li>
          <li>
            <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className={link}>
              {contact.phone}
            </a>
          </li>
        </ul>
      </div>

      {sentTo ? (
        <div ref={focusOnShow} tabIndex={-1} className="self-start rounded-lg bg-green-soft p-6 text-green-ink outline-none">
          <p className="text-base font-semibold">We have your question</p>
          <p className="mt-1 text-sm wrap-anywhere">
            The answer goes to {sentTo}. {contact.speed}
          </p>
          <Button variant="secondary" size="sm" className="mt-5 bg-card" onClick={() => onSent(undefined)}>
            Ask something else
          </Button>
        </div>
      ) : (
        <Form<{ email: string }> action={`mailto:${contact.email}`} encType="text/plain" method="post" onFormSubmit={({ email }) => send(email)} className="flex flex-col gap-5 text-sm">
          <Field name="question">
            <FieldLabel>Your question</FieldLabel>
            <Textarea required value={text} onChange={(event) => onText(event.target.value)} className="min-h-28" />
            <FieldError match="valueMissing">Write what you need help with.</FieldError>
          </Field>
          <Field name="email">
            <FieldLabel>Your email</FieldLabel>
            <Input type="email" autoComplete="email" required />
            <FieldError match="valueMissing">Enter your email, so we can answer.</FieldError>
            <FieldError match="typeMismatch">Enter a full email, like you@example.com.</FieldError>
          </Field>
          <div className="flex flex-wrap items-center gap-4">
            <Button type="submit" loading={state === "sending"}>
              Send question
            </Button>
            <p role="alert" className="text-destructive">
              {state === "failed" && "It was not sent. Your text is still here, so try again."}
            </p>
          </div>
        </Form>
      )}
    </section>
  );
}
