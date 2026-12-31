"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";

/** Seconds until people can send it again. Each time takes longer. */
const waits = [30, 60, 120];

export interface EmailLinkLoginProps {
  /** The name of your product, for the title: "Sign in to Presets". */
  app?: string;
  /** Your logo, above the title. */
  logo?: ReactNode;
  /** Fills in the address, for example when an old link was opened. */
  email?: string;
  /** People came here from a link that is too old or was used before. */
  expired?: boolean;
  /** For how many minutes a link works. Without it, the page does not say. */
  minutes?: number;
  /** Sends the email from your server. Return a message to show an error, or nothing when it is on its way. */
  onSend: (email: string) => Promise<string | null | void>;
  /** Resolves when the link was opened, maybe on another device. The page then goes on by itself. */
  onOpened?: (email: string, signal: AbortSignal) => Promise<unknown>;
  /** Other ways to sign in, such as SignInOptions. Shown below the form until the link is sent. */
  children?: ReactNode;
  /** One line at the end of the card, such as a link for people without an account. */
  footer?: ReactNode;
}

export function EmailLinkLogin({ app, logo, email: first = "", expired = false, minutes, onSend, onOpened, children, footer }: EmailLinkLoginProps) {
  const [step, setStep] = useState<"ask" | "sent" | "in">("ask");
  const [old, setOld] = useState(expired);
  const [email, setEmail] = useState(first);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [times, setTimes] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);
  const input = useRef<HTMLInputElement>(null);
  /** Stops an answer that comes after people went back to change the address. */
  const request = useRef(0);

  useEffect(() => {
    if (step !== "sent" || !onOpened) return;
    const controller = new AbortController();
    async function wait(opened: NonNullable<typeof onOpened>) {
      await opened(email, controller.signal);
      if (controller.signal.aborted) return;
      setStep("in");
      title.current?.focus();
    }
    // When it did not work, people sign in where they open the link.
    wait(onOpened).catch(() => {});
    return () => controller.abort();
  }, [step, email, onOpened]);

  async function send() {
    if (sending) return;
    const number = ++request.current;
    setSending(true);
    setError(null);
    let problem: string | null;
    try {
      problem = (await onSend(email)) || null;
    } catch {
      problem = "We could not send the email. Check your connection and try again.";
    }
    if (number !== request.current) return;
    setSending(false);
    setError(problem);
    if (problem) return;
    setTimes((count) => count + 1);
    setOld(false);
    if (step === "ask") {
      setStep("sent");
      title.current?.focus();
    }
  }

  function changeEmail() {
    request.current++;
    setSending(false);
    setError(null);
    setTimes(0);
    setStep("ask");
    // The field is on the page after the next draw.
    requestAnimationFrame(() => {
      input.current?.focus();
      input.current?.select();
    });
  }

  const address = <span className="font-medium break-words text-foreground">{email}</span>;
  const [heading, text] = {
    ask: old ? ["This link no longer works", `A link works once${minutes ? `, and only for ${minutes} minutes` : ""}. We can send you a new one.`] : [app ? `Sign in to ${app}` : "Sign in", "We email you a link. You need no password."],
    sent: ["Check your email", <>Open the link we sent to {address}. {minutes && `It works for ${minutes} minutes.`}</>],
    in: ["You are signed in", <>You opened the link for {address}. You can close the other tab.</>],
  }[step];

  return (
    <section className="flex w-full justify-center px-4 py-16">
      <Card className="w-full max-w-[26rem] shadow-sm sm:p-6">
        <CardHeader>
          {logo && <div className="mb-4 w-fit">{logo}</div>}
          <CardTitle ref={title} tabIndex={-1} as="h1" className="text-2xl font-semibold tracking-tight outline-none">
            {heading}
          </CardTitle>
          <CardDescription className="text-pretty">{text}</CardDescription>
        </CardHeader>
        {step !== "in" && (
          <CardContent className="flex flex-col gap-5">
            {step === "ask" ? (
              <>
                <Form className="flex flex-col gap-5" onFormSubmit={send}>
                  <Field name="email">
                    <FieldLabel>Email</FieldLabel>
                    <Input ref={input} type="email" autoComplete="email" placeholder="you@example.com" required readOnly={sending} value={email} onValueChange={setEmail} />
                    <FieldError match="valueMissing">Enter your email.</FieldError>
                    <FieldError match="typeMismatch">Enter a full email, like you@example.com.</FieldError>
                  </Field>
                  <div role="alert" className="text-destructive empty:sr-only">
                    {error}
                  </div>
                  <Button type="submit" size="lg" loading={sending}>
                    {old ? "Send a new link" : "Email me a link"}
                  </Button>
                </Form>
                {children}
                {footer && <div className="border-t pt-4 text-center text-pretty text-muted-foreground">{footer}</div>}
              </>
            ) : (
              <>
                <div className="flex flex-col gap-2">
                  <SendAgain round={times} seconds={waits[Math.min(times, waits.length) - 1]} sending={sending} onSend={send} />
                  <Button variant="ghost" onClick={changeEmail}>
                    Use another email
                  </Button>
                </div>
                <div role="alert" className="text-destructive empty:hidden">
                  {error}
                </div>
                <p className="text-pretty text-muted-foreground">
                  {times > 1 ? "We sent a new link. The old one no longer works. Still nothing? Look in your spam folder, and check the address." : "Nothing after a minute? Look in your spam folder."}
                </p>
              </>
            )}
          </CardContent>
        )}
        <p role="status" className="sr-only">
          {step === "sent" && times > 1 ? "We sent a new link." : ""}
        </p>
      </Card>
    </section>
  );
}

/** The light part of the button gets smaller while people wait. */
function SendAgain({ round, seconds, sending, onSend }: { round: number; seconds: number; sending: boolean; onSend: () => void }) {
  const [left, setLeft] = useState(seconds);
  const [shown, setShown] = useState(round);
  // It was sent again, so the time starts over. The button stays the same one and keeps the focus.
  if (shown !== round) {
    setShown(round);
    setLeft(seconds);
  }
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Counts from the clock, because browsers slow down timers in a tab that nobody looks at.
    const end = Date.now() + seconds * 1000;
    const timer = setInterval(() => {
      const next = Math.max(Math.ceil((end - Date.now()) / 1000), 0);
      setLeft(next);
      if (next === 0) clearInterval(timer);
    }, 250);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shrink = still ? null : bar.current?.animate({ transform: ["scaleX(1)", "scaleX(0)"] }, { duration: seconds * 1000, fill: "forwards" });
    return () => {
      clearInterval(timer);
      shrink?.cancel();
    };
  }, [round, seconds]);

  return (
    <Button variant="secondary" loading={sending} disabled={left > 0} focusableWhenDisabled onClick={onSend} className="isolate w-full overflow-hidden data-disabled:not-aria-busy:opacity-100">
      {left > 0 ? (
        <>
          <span ref={bar} aria-hidden="true" className="absolute inset-0 -z-10 origin-left bg-muted/60 motion-reduce:hidden" />
          <span className="text-muted-foreground tabular-nums">
            Send again in {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
          </span>
        </>
      ) : (
        "Send again"
      )}
    </Button>
  );
}
