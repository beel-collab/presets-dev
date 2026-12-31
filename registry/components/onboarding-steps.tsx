"use client";

import { type ComponentProps, type ReactNode, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

export interface OnboardingStep {
  title: string;
  text: ReactNode;
  /** Fills the whole picture side. Best is a small piece of your real app. */
  picture: ReactNode;
}

const words = { next: "Next", back: "Back", skip: "Skip", done: "Start", progress: (now: number, all: number) => `Step ${now} of ${all}` };

export interface OnboardingStepsProps extends Omit<ComponentProps<"section">, "children"> {
  /** Three or four. More get skipped. */
  steps: OnboardingStep[];
  /** Runs after the last step. */
  onDone: () => void;
  /** Runs when people do not want to see the rest. Without it there is no Skip button. */
  onSkip?: () => void;
  labels?: Partial<typeof words>;
}

export function OnboardingSteps({ steps, onDone, onSkip, labels, className, ...props }: OnboardingStepsProps) {
  const text = { ...words, ...labels };
  const [index, setIndex] = useState(0);
  const next = useRef<HTMLButtonElement>(null);
  const isLast = index >= steps.length - 1;
  const stateOf = (at: number) => (at === index ? "now" : at < index ? "before" : "after");
  // All steps lie on each other, so the card is as high as the tallest one and never jumps.
  const layer =
    "transition-[translate,opacity,visibility] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] data-[step=after]:translate-x-6 data-[step=before]:-translate-x-6 data-[step=after]:invisible data-[step=before]:invisible data-[step=after]:opacity-0 data-[step=before]:opacity-0 motion-reduce:transition-none rtl:data-[step=after]:-translate-x-6 rtl:data-[step=before]:translate-x-6";

  function back() {
    setIndex(index - 1);
    // The Back button goes away on the first step.
    if (index === 1) next.current?.focus();
  }

  return (
    <section data-slot="onboarding-steps" aria-label={text.progress(index + 1, steps.length)} className={cn("@container w-full overflow-clip rounded-2xl border border-transparent bg-card shadow-(--shadow-box)", className)} {...props}>
      <div className="flex flex-col @xl:flex-row-reverse">
        <div className="relative m-2 min-h-72 overflow-clip rounded-xl bg-muted @xl:min-h-96 @xl:flex-1">
          {steps.map(({ title, picture }, at) => (
            <div
              key={title}
              data-step={stateOf(at)}
              aria-hidden={at !== index || undefined}
              className="absolute inset-0 grid place-items-center transition-[opacity,visibility] duration-300 data-[step=after]:invisible data-[step=before]:invisible data-[step=after]:opacity-0 data-[step=before]:opacity-0 motion-reduce:transition-none"
            >
              {picture}
            </div>
          ))}
        </div>

        <div className="flex flex-col p-5 pt-4 @xl:flex-1 @xl:p-6">
          <div aria-hidden="true" className="flex gap-1.5">
            {steps.map(({ title }, at) => (
              <span key={title} className="h-1.5 w-8 overflow-clip rounded-full bg-secondary">
                <span className={cn("block size-full origin-left rounded-full bg-primary transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none rtl:origin-right", at > index && "scale-x-0")} />
              </span>
            ))}
          </div>
          <div className="my-6 grid @xl:my-auto @xl:py-5">
            {steps.map(({ title, text: more }, at) => (
              <div key={title} data-step={stateOf(at)} className={cn(layer, "[grid-area:1/1]")}>
                <h3 className="text-2xl leading-8 font-semibold tracking-tight text-balance @xl:text-[1.75rem] @xl:leading-9">{title}</h3>
                <div className="mt-2 text-pretty text-muted-foreground">{more}</div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Button ref={next} size="lg" onClick={() => (isLast ? onDone() : setIndex(index + 1))}>
              {isLast ? text.done : text.next}
            </Button>
            {index > 0 && (
              <Button variant="ghost" size="lg" onClick={back}>
                {text.back}
              </Button>
            )}
            {onSkip && !isLast && (
              <Button variant="ghost" size="lg" className="ms-auto text-muted-foreground" onClick={onSkip}>
                {text.skip}
              </Button>
            )}
          </div>
        </div>
      </div>
      <p role="status" className="sr-only">
        {index > 0 && `${text.progress(index + 1, steps.length)}: ${steps[index]?.title}`}
      </p>
    </section>
  );
}
