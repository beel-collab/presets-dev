"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { ChipGroup } from "@/components/presets/chip-group";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { Letter, type Rhythm, type Topic } from "@/components/presets/newsletter-letter";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { cn } from "@/lib/utils";

export interface Request {
  email: string;
  topics: string[];
  rhythm: string;
}

/** What your server says: a confirmation email is on its way, the address already gets the letter, or it cannot get email. */
export type Answer = "sent" | "already" | "refused";

export interface NewsletterProps {
  title: string;
  /** What is in it, and who writes it. */
  text?: ReactNode;
  /** What you do with the address. Say only what is true. */
  note?: ReactNode;
  /** What people can choose to read about. */
  topics: Topic[];
  /** How often they can get it, each with a letter you really sent. At least one. */
  rhythms: readonly [Rhythm, ...Rhythm[]];
  /** Asks your server to send the confirmation email. Say what happened, and throw an error when it did not work. */
  onSubscribe: (request: Request) => Promise<Answer>;
  /** Fills in the address, for example from an account or a link. */
  email?: string;
  /** People just pressed the button in the confirmation email. Needs `email` too. */
  confirmed?: boolean;
  className?: string;
}

/** Seconds until people can send the email again. */
const pause = 30;

/** Endings people often type by mistake. */
const better = (email: string) => (/@.+\.(con|cmo|ocm|vom|comm)$/i.test(email.trim()) ? email.trim().replace(/\w+$/, "com") : undefined);

export function Newsletter({ title: heading, text: about, note = "Each letter has a link to stop it.", topics, rhythms, onSubscribe, email: first = "", confirmed = false, className }: NewsletterProps) {
  const [email, setEmail] = useState(first);
  const [chosen, setChosen] = useState(() => topics.map(({ id }) => id));
  const [rhythmId, setRhythmId] = useState(rhythms[0].id);
  const [step, setStep] = useState<"ask" | "sent" | "already" | "in">(confirmed ? "in" : "ask");
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<"refused" | "failed" | "empty">();
  /** How often the email was sent. */
  const [times, setTimes] = useState(0);
  const [resting, setResting] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const field = useRef<HTMLInputElement>(null);

  const rhythm = rhythms.find(({ id }) => id === rhythmId) ?? rhythms[0];
  const suggestion = better(email);
  const address = <span className="font-medium wrap-anywhere text-foreground">{email.trim()}</span>;

  useEffect(() => {
    if (!resting) return;
    const timer = setTimeout(() => setResting(false), pause * 1000);
    return () => clearTimeout(timer);
  }, [resting]);

  async function send() {
    if (sending) return;
    if (chosen.length === 0) return setProblem("empty");
    setSending(true);
    setProblem(undefined);
    let answer: Answer | undefined;
    try {
      answer = await onSubscribe({ email: email.trim(), topics: chosen, rhythm: rhythm.id });
    } catch {}
    flushSync(() => {
      setSending(false);
      if (!answer) setProblem("failed");
      else if (answer === "refused") {
        setProblem("refused");
        setStep("ask");
      } else {
        setStep(answer);
        if (answer === "sent") {
          setTimes((now) => now + 1);
          setResting(true);
        }
      }
    });
    if (answer === "refused") field.current?.focus();
    else if (answer && step === "ask") title.current?.focus({ preventScroll: true });
  }

  function askAgain() {
    flushSync(() => {
      setStep("ask");
      setTimes(0);
      setResting(false);
      setProblem(undefined);
    });
    title.current?.focus({ preventScroll: true });
  }

  const [headline, text]: [string, ReactNode] = {
    ask: [heading, about] as [string, ReactNode],
    sent: ["Check your inbox", <>We sent an email to {address}. Press the button in it, and your first letter comes on {rhythm.next}.</>] as [string, ReactNode],
    already: ["You get this letter already", <>It goes to {address}. We just sent a link to that address. With it you can change what is in the letter, or stop it.</>] as [string, ReactNode],
    in: ["You are on the list", <>Your first letter comes on {rhythm.next}{email && <>, to {address}</>}.</>] as [string, ReactNode],
  }[step];

  return (
    <section aria-labelledby="newsletter-title" className={cn("@container w-full px-4 py-12 @3xl:py-20", className)}>
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 rounded-3xl bg-[color-mix(in_oklab,var(--warning)_12%,color-mix(in_oklab,var(--yellow-soft)_50%,var(--card)))] p-3 pt-9 @lg:p-6 @lg:pt-10 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] @4xl:gap-12 @4xl:p-8 @4xl:pl-12">
        <div className="flex flex-col @max-lg:px-3 @4xl:py-14">
          {step !== "ask" && <Sign step={step} />}
          <h2 ref={title} id="newsletter-title" tabIndex={-1} className="text-3xl font-semibold tracking-tight text-balance outline-none @3xl:text-[2.625rem] @3xl:leading-[1.15]">
            {headline}
          </h2>
          {text && <p className="mt-3 max-w-md text-lg leading-7 text-pretty text-muted-foreground">{text}</p>}

          {step === "ask" ? (
            <Form className="mt-7 flex max-w-md flex-col gap-6" onFormSubmit={send}>
              <div className="flex flex-col gap-2.5">
                <span id="newsletter-topics" className="text-sm leading-none font-medium">
                  What you want to read
                </span>
                <ChipGroup
                  aria-labelledby="newsletter-topics"
                  options={topics.map(({ id, label }) => ({ value: id, label }))}
                  value={chosen}
                  onValueChange={(next) => {
                    setChosen(next);
                    setProblem(undefined);
                  }}
                  disabled={sending}
                  // On this background the usual tone of a chosen chip looks switched off. White with a dark edge does not, and only the button is black.
                  className="**:data-[slot=chip-group]:flex-wrap **:data-[slot=chip]:data-pressed:border-foreground **:data-[slot=chip]:data-pressed:bg-card **:data-[slot=chip]:data-pressed:text-foreground **:data-[slot=chip]:data-pressed:hover:not-data-disabled:bg-card/70 **:data-[slot=chip]:data-pressed:hover:not-data-disabled:text-foreground"
                />
                {problem === "empty" && (
                  <p role="alert" className="text-xs text-destructive">
                    Choose at least one, or the letter is empty.
                  </p>
                )}
              </div>
              {rhythms.length > 1 && (
                <div className="flex flex-col items-start gap-2.5">
                  <span aria-hidden="true" className="text-sm leading-none font-medium">
                    How often
                  </span>
                  <SegmentedControl aria-label="How often" className="@max-sm:w-full" options={rhythms.map(({ id, label }) => ({ value: id, label }))} value={rhythm.id} onValueChange={setRhythmId} disabled={sending} />
                </div>
              )}
              <Field name="email">
                <FieldLabel>Email</FieldLabel>
                <div className="flex w-full flex-col gap-4 @sm:flex-row @sm:gap-2">
                  <Input
                    ref={field}
                    type="email"
                    autoComplete="email"
                    required
                    readOnly={sending}
                    value={email}
                    aria-invalid={problem === "refused" || undefined}
                    aria-describedby={problem === "refused" ? "newsletter-refused" : undefined}
                    onValueChange={(next) => {
                      setEmail(next);
                      setProblem(undefined);
                    }}
                    className="h-11 rounded-lg sm:text-base"
                  />
                  <Button type="submit" size="lg" loading={sending}>
                    {problem === "failed" ? "Try again" : "Get the letter"}
                  </Button>
                </div>
                <FieldError match="valueMissing">Enter your email.</FieldError>
                <FieldError match="typeMismatch">Enter a full email, like you@example.com.</FieldError>
                {suggestion && (
                  <p role="status" className="text-sm">
                    Did you mean{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setEmail(suggestion);
                        field.current?.focus();
                      }}
                      className="cursor-pointer rounded-sm py-1 text-left font-medium wrap-anywhere underline underline-offset-4 outline-ring focus-visible:outline-2"
                    >
                      {suggestion}
                    </button>
                    ?
                  </p>
                )}
                {problem === "refused" && (
                  <p id="newsletter-refused" role="alert" className="text-sm text-destructive">
                    Emails to this address come back to us. Check it for a typing mistake.
                  </p>
                )}
                {problem === "failed" && (
                  <p role="alert" className="text-sm text-destructive">
                    That did not work. Check your connection. Your address is still here.
                  </p>
                )}
              </Field>
              <p className="-mt-2 text-sm text-pretty text-muted-foreground">{note}</p>
            </Form>
          ) : (
            step !== "in" && (
              <div className="mt-7 flex max-w-md flex-col items-start gap-3">
                <div className="flex flex-wrap gap-2">
                  {step === "sent" && (
                    <Button size="lg" variant="secondary" loading={sending} disabled={resting && times > 1} focusableWhenDisabled onClick={send}>
                      Send it again
                    </Button>
                  )}
                  <Button size="lg" variant={step === "sent" ? "ghost" : "secondary"} disabled={sending} onClick={askAgain}>
                    Use another address
                  </Button>
                </div>
                <p role="status" className="text-sm text-pretty text-muted-foreground">
                  {problem === "failed"
                    ? "That did not work. Check your connection and try again."
                    : step === "already"
                      ? "It can take a minute. Look in your spam folder too."
                      : times > 1
                        ? "We sent it again. Still nothing? Check the address above, or wait a minute."
                        : "Nothing after a minute? Look in your spam folder."}
                </p>
              </div>
            )
          )}
        </div>
        <Letter rhythm={rhythm} topics={topics} chosen={chosen} to={email} posted={step === "sent" || step === "in"} />
      </div>
    </section>
  );
}

/** How it ended, as a sign above the title. */
function Sign({ step }: { step: "sent" | "already" | "in" }) {
  return (
    <span className={cn("mb-5 grid size-14 place-items-center rounded-2xl transition-[scale,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:scale-75 starting:opacity-0", step === "in" ? "bg-green-soft text-green-ink" : "bg-blue-soft text-blue-ink")}>
      <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={step === "in" ? "m5 12.5 4.5 4.5L19 7.5" : "M3 6h18v13H3zM3.5 7l8.5 6.5L20.5 7"} />
      </svg>
    </span>
  );
}
