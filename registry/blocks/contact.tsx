"use client";

import { type ReactNode, useState } from "react";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { Textarea } from "@/components/presets/textarea";
import { cn } from "@/lib/utils";

const colors = {
  brand: { ground: "bg-chosen/60", tile: "bg-chosen text-chosen-ink" },
  gray: { ground: "bg-muted", tile: "bg-background text-foreground" },
  teal: { ground: "bg-teal-soft/40", tile: "bg-teal-soft text-teal-ink" },
};

export interface ContactMessage {
  name: string;
  email: string;
  message: string;
  /** The values of your own fields, by their name. */
  answers: Record<string, string>;
}

export interface ContactProps {
  /** Sends the message to your server. Return a message to show an error, or nothing when it was sent. */
  onSend: (message: ContactMessage) => Promise<string | null | void>;
  title?: string;
  /** What people can ask, and when you reply. */
  text?: string;
  /** For people who like to write from their own mailbox. */
  email?: string;
  /** More fields of your own before the message, each in a Field with a name. Their values come in answers. */
  children?: ReactNode;
  /** The ground behind the form. "brand" is a soft shade of your --primary. */
  color?: keyof typeof colors;
}

// The form disappears after sending, so focus moves to the note and screen readers read it.
function focusOnShow(element: HTMLElement | null) {
  element?.focus();
}

export function Contact({
  onSend,
  title = "Talk to us",
  text,
  email,
  children,
  color = "brand",
}: ContactProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit({ name, email, message, ...answers }: Record<string, string>) {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const problem = (await onSend({ name, email, message, answers })) || null;
      setError(problem);
      setSent(!problem);
    } catch {
      setError("We couldn’t send your message. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="@container w-full px-4 py-16 @3xl:py-20">
      <div className={cn("mx-auto grid max-w-6xl gap-10 rounded-3xl px-5 pt-10 pb-8 @lg:p-8 @3xl:grid-cols-[2fr_3fr] @3xl:gap-16 @3xl:p-12", colors[color].ground)}>
        <div className="flex flex-col items-start">
          <h2 id="contact-title" className="text-3xl font-semibold tracking-tight text-balance @3xl:text-[2.625rem] @3xl:leading-[1.15]">
            {title}
          </h2>
          {text && <p className="mt-3 text-lg text-pretty text-muted-foreground">{text}</p>}
          {email && <p className="mt-8 flex items-center gap-3 @3xl:mt-auto">
            <span className={cn("grid size-11 shrink-0 place-items-center rounded-lg", colors[color].tile)}>
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 6h18v13H3zM3.5 7l8.5 6.5L20.5 7" />
              </svg>
            </span>
            <a
              href={`mailto:${email}`}
              className="rounded-sm font-medium underline underline-offset-4 outline-ring focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {email}
            </a>
          </p>}
        </div>

        {/* With little room the colored box is frame enough. */}
        <Card className="rounded-2xl @max-lg:rounded-none @max-lg:border-0 @max-lg:bg-transparent @max-lg:p-0 @max-lg:shadow-none @3xl:p-8">
          {sent ? (
            <div ref={focusOnShow} tabIndex={-1} className="py-10 text-center outline-none">
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-green-soft text-green-ink">
                <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
              </span>
              <p className="mt-4 text-lg font-semibold">Message sent</p>
              <p className="mt-1 text-sm text-muted-foreground">Thanks for writing. We’ll reply by email.</p>
            </div>
          ) : (
            <Form<Record<string, string>> className="flex flex-col gap-5 text-sm" onFormSubmit={submit}>
              <div className="grid gap-5 @lg:grid-cols-2">
                <Field name="name">
                  <FieldLabel>Name</FieldLabel>
                  <Input autoComplete="name" required />
                  <FieldError match="valueMissing">Enter your name.</FieldError>
                </Field>
                <Field name="email">
                  <FieldLabel>Email</FieldLabel>
                  <Input type="email" autoComplete="email" required />
                  <FieldError match="valueMissing">Enter your email.</FieldError>
                  <FieldError match="typeMismatch">Enter a full email, like you@example.com.</FieldError>
                </Field>
              </div>
              {children}
              <Field name="message">
                <FieldLabel>Message</FieldLabel>
                <Textarea required className="min-h-32" />
                <FieldError match="valueMissing">Write a short message.</FieldError>
              </Field>
              <div role="alert" className="text-destructive empty:sr-only">
                {error}
              </div>
              <Button type="submit" size="lg" loading={loading} className="self-start">
                Send message
              </Button>
            </Form>
          )}
        </Card>
      </div>
    </section>
  );
}
