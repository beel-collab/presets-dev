"use client";

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Alert } from "@/components/presets/alert";
import { Button } from "@/components/presets/button";
import { useToday } from "@/components/presets/calendar";
import { Card } from "@/components/presets/card";
import { Form } from "@/components/presets/field";
import { useDraft } from "@/components/presets/step-form-draft";
import type { FormStep } from "@/components/presets/step-form-types";
import { Stepper } from "@/components/presets/stepper";
import { cn } from "@/lib/utils";

interface Draft<Answers> {
  answers: Answers;
  /** The step people are in. The last one is the review. */
  step: number;
  /** They came from the review to change something, so the next press goes back there. */
  fromReview?: boolean;
}

export interface StepFormProps<Answers extends object> {
  /** What the form is for, such as "Book a training for your team". */
  title: string;
  /** The questions, in groups. The review comes after them by itself. */
  steps: FormStep<Answers>[];
  /** Every answer before people start, such as an empty text. */
  noAnswers: Answers;
  /** What people read after sending: a title, and when they hear from you. */
  thanks: (answers: Answers) => { title: string; text?: ReactNode };
  /** What the last button says. */
  sendLabel?: string;
  /** What the button after sending says, to start again. Without it, there is no button. */
  againLabel?: string;
  /** Sends the answers to your server. Throw an error when it did not work. The answers then stay in the form. */
  onSubmit: (answers: Answers) => Promise<unknown>;
  /** The name of the saved draft in the browser. Two forms need two names. */
  saveAs?: string;
  className?: string;
}

export function StepForm<Answers extends object>({ title, steps, noAnswers, thanks, sendLabel = "Send", againLabel, onSubmit, saveAs = "step-form", className }: StepFormProps<Answers>) {
  const review = steps.length;
  const [saved, setSaved] = useDraft<Draft<Answers>>(saveAs);
  // A draft from before you changed the form can miss some answers.
  const answers = { ...noAnswers, ...saved?.answers };
  const step = Math.min(saved?.step ?? 0, review);
  const [notice, setNotice] = useState<"welcome back" | "cleared" | "old" | "none">("welcome back");
  const today = useToday();
  const [cleared, setCleared] = useState<Draft<Answers> | null>(null);
  const [status, setStatus] = useState<"open" | "sending" | "failed" | "sent">("open");
  /** The answers that were sent. The form itself is empty again by then. */
  const [sent, setSent] = useState(noAnswers);
  /** The answers when people left the review, to show what is different when they come back. */
  const [before, setBefore] = useState<Answers>();
  const card = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  /** What gets the focus in the next step: one question, one line of the review, or the heading. */
  const aim = useRef<{ question?: string; line?: string }>(null);

  const place = status === "sent" ? review + 1 : step;
  useEffect(() => {
    if (!aim.current) return;
    const { question, line } = aim.current;
    aim.current = null;
    const controls = "input:not([type=hidden], [aria-hidden=true]), textarea, [role=radio][tabindex='0']";
    const target = question ? card.current?.querySelector<HTMLElement>(`[data-question=${question}] :is(${controls})`) : line && card.current?.querySelector<HTMLElement>(`[data-line=${line}]`);
    (target || heading.current)?.focus({ preventScroll: true });
    if (target) target.scrollIntoView({ block: "nearest" });
    else if (card.current && card.current.getBoundingClientRect().top < 0) card.current.scrollIntoView({ block: "start" });
  }, [place]);

  function go(to: number, { question, line, fromReview }: { question?: string; line?: string; fromReview?: boolean } = {}) {
    aim.current = { question, line };
    setNotice("none");
    setStatus("open");
    setSaved({ answers, step: to, fromReview });
  }

  function change(name: keyof Answers & string, to: number) {
    setBefore(answers);
    go(to, { question: name, fromReview: true });
  }

  async function next() {
    if (step < review) {
      if (!saved?.fromReview) return go(step + 1);
      // The change can make an answer in another step necessary, so that one comes first.
      const open = steps.findIndex(({ isDone }) => !isDone(answers, today));
      if (open >= 0) return go(open, { fromReview: true });
      const names = Object.keys(answers) as (keyof Answers & string)[];
      return go(review, { line: names.find((name) => answers[name] !== before?.[name]) });
    }
    if (status === "sending") return;
    // An answer from last time can be too old, such as a day that is over.
    const open = steps.findIndex(({ isDone }) => !isDone(answers, today));
    if (open >= 0) {
      go(open, { fromReview: true });
      return setNotice("old");
    }
    setStatus("sending");
    try {
      await onSubmit(answers);
      aim.current = {};
      setSent(answers);
      setStatus("sent");
      setSaved(null);
    } catch {
      setStatus("failed");
    }
  }

  function set(part: Partial<Answers>) {
    // The first answer of a new form is not one from last time.
    if (!saved) setNotice("none");
    setSaved({ ...saved, step, answers: { ...answers, ...part } });
  }

  function startOver() {
    setCleared(saved);
    setSaved(null);
    setNotice("cleared");
  }

  const current = steps[step] as FormStep<Answers> | undefined;
  const done = thanks(sent);
  return (
    <Card ref={card} className={cn("@container w-full max-w-2xl scroll-mt-4 gap-0 p-0", className)}>
      <div className="border-b px-4 pt-4 pb-4 @lg:px-6 @lg:pt-5">
        <h2 className="mb-5 text-lg leading-6 font-semibold">{title}</h2>
        <Stepper
          steps={[
            ...steps.map(({ title, isDone, summary }, index) => ({ title, description: (index < step || place > review) && isDone(answers, today) ? summary(answers) : undefined })),
            { title: "Check and send" },
          ]}
          current={place}
          onStepSelect={status === "sending" || status === "sent" ? undefined : (index) => go(index)}
          // The last step ends where the fields end, and its name goes to the left. The one before it leaves room for that.
          className="[&_ol>li:last-child]:w-8 [&_ol>li:last-child]:items-end [&_ol>li:last-child>span]:pr-0 [&_ol>li:last-child>span]:whitespace-nowrap [&_ol>li:nth-last-child(2)>span:last-child]:pr-24"
        />
      </div>

      <Panel place={place}>
        {status === "sent" ? (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-green-soft text-green-ink">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m5 12.5 4.5 4.5L19 7.5" pathLength={1} strokeDasharray="1 2" className="transition-[stroke-dashoffset] delay-200 duration-400 motion-reduce:transition-none starting:[stroke-dashoffset:1]" />
              </svg>
            </span>
            <h3 ref={heading} tabIndex={-1} className="mt-5 text-xl font-semibold outline-none">
              {done.title}
            </h3>
            {done.text && <p className="mt-1.5 max-w-sm text-sm text-pretty wrap-anywhere text-muted-foreground">{done.text}</p>}
            {againLabel && (
              <Button
                variant="secondary"
                className="mt-6"
                onClick={() => {
                  aim.current = {};
                  setStatus("open");
                }}
              >
                {againLabel}
              </Button>
            )}
          </div>
        ) : (
          <Form onFormSubmit={next}>
            <div className="px-4 pt-5 pb-6 @lg:px-6">
              {((notice === "welcome back" && saved) || notice === "cleared") && (
                <p role="status" className="mb-5 flex flex-wrap gap-x-2 text-sm text-muted-foreground">
                  {notice === "cleared" ? "All answers are cleared." : "Your answers from last time are still here."}
                  <button
                    type="button"
                    onClick={() => {
                      if (notice !== "cleared") return startOver();
                      setSaved(cleared);
                      setNotice("welcome back");
                    }}
                    className="relative cursor-pointer rounded-sm font-medium text-foreground underline decoration-foreground/30 underline-offset-4 outline-ring after:absolute after:-inset-1.5 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    {notice === "cleared" ? "Undo" : "Start over"}
                  </button>
                </p>
              )}
              {notice === "old" && (
                <p role="status" className="mb-5 text-sm text-pretty text-muted-foreground">
                  Something here no longer works. Check it, then go back to the review.
                </p>
              )}
              <h3 ref={heading} tabIndex={-1} className="mb-5 text-base font-semibold outline-none">
                {current ? current.heading : "Is everything right?"}
              </h3>
              {current ? (
                <div className="flex flex-col items-start gap-6">
                  <current.Fields answers={answers} set={set} />
                </div>
              ) : (
                <Review steps={steps} answers={answers} before={before} onChange={change} disabled={status === "sending"} />
              )}
              {status === "failed" && <Alert type="error" title="That did not send. Your answers are still here." className="mt-5" />}
            </div>
            <div className="flex items-center justify-between gap-3 border-t px-4 py-4 @lg:px-6">
              {step > 0 && !saved?.fromReview && (
                <Button variant="ghost" className="-ml-3" disabled={status === "sending"} onClick={() => go(step - 1)}>
                  Back
                </Button>
              )}
              <Button type="submit" className="ml-auto" loading={status === "sending"}>
                {step === review ? (status === "failed" ? "Send again" : sendLabel) : saved?.fromReview ? "Back to the review" : "Next"}
              </Button>
            </div>
          </Form>
        )}
      </Panel>
    </Card>
  );
}

interface ReviewProps<Answers> {
  steps: FormStep<Answers>[];
  answers: Answers;
  before?: Answers;
  disabled: boolean;
  onChange: (name: keyof Answers & string, step: number) => void;
}

/** All answers on one page. Each line opens its own question. */
function Review<Answers>({ steps, answers, before, disabled, onChange }: ReviewProps<Answers>) {
  return (
    <div className="-mx-3 flex flex-col gap-5">
      {steps.map(({ title, lines }, index) => (
        <section key={title} aria-label={title}>
          <h4 className="px-3 pb-1 text-sm font-semibold">{title}</h4>
          <ul>
            {lines(answers).map(
              (line) =>
                line && (
                  <li key={line.name}>
                    <button
                      type="button"
                      data-line={line.name}
                      disabled={disabled}
                      onClick={() => onChange(line.name, index)}
                      className={cn(
                        "group grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] gap-x-4 rounded-md px-3 py-2 text-left text-sm outline-ring transition-colors duration-150 hover:bg-accent focus-visible:outline-2 disabled:pointer-events-none @md:grid-cols-[8rem_minmax(0,1fr)_auto]",
                        // What is new lights up once and fades.
                        before && before[line.name] !== answers[line.name] && "duration-1500 ease-in motion-reduce:transition-none starting:bg-yellow-soft",
                      )}
                    >
                      <span className="text-muted-foreground @max-md:col-span-2">{line.label}</span>
                      <span className="min-w-0 whitespace-pre-line wrap-anywhere">{line.value}</span>
                      <span className="text-muted-foreground underline decoration-transparent underline-offset-4 transition-colors group-hover:text-foreground group-hover:decoration-foreground/30">Change</span>
                    </button>
                  </li>
                ),
            )}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Slides a new step in from the side it comes from, and grows or shrinks to its height. */
function Panel({ place, children }: { place: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const last = useRef<{ place: number; height: number }>(null);

  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    const from = last.current;
    if (from && from.place !== place && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const options = { duration: 320, easing: "cubic-bezier(0.16, 1, 0.3, 1)" };
      element.animate({ height: [`${from.height}px`, `${element.offsetHeight}px`], overflow: ["clip", "clip"] }, options);
      element.firstElementChild?.animate({ transform: [`translateX(${place > from.place ? 28 : -28}px)`, "none"], opacity: [0, 1] }, options);
    }
    last.current = { place, height: element.offsetHeight };
    const observer = new ResizeObserver(() => {
      if (!element.getAnimations().length) last.current = { place, height: element.offsetHeight };
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [place]);

  return (
    <div ref={box}>
      <div>{children}</div>
    </div>
  );
}
