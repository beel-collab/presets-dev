"use client";

import { type ComponentProps, type CSSProperties, type ReactNode, useState } from "react";
import { cn } from "@/lib/utils";

export interface Step {
  title: string;
  /** One line about the step, such as what people picked there. */
  description?: ReactNode;
  /** Says "Optional" when there is no description. */
  optional?: boolean;
  /** What has to be fixed. Takes the place of the description. */
  error?: string;
}

export interface StepperProps extends Omit<ComponentProps<"div">, "children" | "onSelect"> {
  steps: Step[];
  /** The step people are in, from 0. Use steps.length when all are done. */
  current: number;
  orientation?: "horizontal" | "vertical";
  /** Lets people go back to a step they have done, or to one with an error. */
  onStepSelect?: (index: number) => void;
}

// How wide it has to be to show every step. Below that it says "Step 2 of 4".
const wide = {
  few: ["hidden @sm:flex", "@sm:hidden"],
  some: ["hidden @xl:flex", "@xl:hidden"],
  many: ["hidden @4xl:flex", "@4xl:hidden"],
};

const ease = "ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none motion-reduce:delay-0!";

export function Stepper({ steps, current: given, orientation = "horizontal", onStepSelect, className, ...props }: StepperProps) {
  // A search for a step that is not there gives -1.
  const current = Math.max(given, 0);
  const [move, setMove] = useState({ from: current, to: current });
  if (move.to !== current) setMove({ from: move.to, to: current });

  /** After a jump over more than one step, the lines fill one after the other. */
  function delay(line: number) {
    const { from, to } = move;
    const pace = Math.min(180, 600 / Math.max(Math.abs(to - from), 1));
    const order = to > from ? line - from : Math.min(from, steps.length - 1) - 1 - line;
    return order > 0 && order < Math.abs(to - from) ? order * pace : 0;
  }
  const wait = (line: number, extra = 0): CSSProperties => ({ transitionDelay: `${delay(line) + extra}ms` });

  const vertical = orientation === "vertical";
  const [full, compact] = wide[steps.length < 4 ? "few" : steps.length < 6 ? "some" : "many"];
  const finished = current >= steps.length;
  const place = finished ? `All ${steps.length} steps done` : `Step ${current + 1} of ${steps.length}`;
  const problems = steps.filter(({ error }, index) => error && index !== current);

  return (
    <div data-slot="stepper" data-orientation={orientation} className={cn("@container w-full text-sm", className)} {...props}>
      <ol className={vertical ? "flex flex-col" : full}>
        {steps.map((step, index) => {
          const state = step.error ? "error" : index < current ? "done" : index === current ? "current" : "next";
          const last = index === steps.length - 1;
          const text = step.error ?? step.description ?? (step.optional && "Optional");
          const here = index === current;
          // The current step stays a button, so focus is not lost after going back to it.
          const canSelect = onStepSelect && (here || state === "done" || state === "error");
          const line = !last && (
            <span className={cn("relative flex-1 overflow-hidden rounded-full bg-border", vertical ? "my-1.5 min-h-4 w-0.5" : "mx-2.5 h-0.5")}>
              <span
                className={cn(
                  "absolute inset-0 rounded-full bg-success transition-transform duration-350 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  vertical ? "origin-top" : "origin-left",
                  index >= current && (vertical ? "scale-y-0" : "scale-x-0"),
                  ease,
                )}
                style={wait(index)}
              />
            </span>
          );
          return (
            <li
              key={`${index} ${step.title}`}
              data-state={state}
              aria-current={here ? "step" : undefined}
              className={cn("relative flex min-w-0", vertical ? "gap-3" : "flex-col gap-2.5", !vertical && (last ? "max-w-48" : "flex-1"))}
            >
              <span className={cn("flex items-center", vertical && "flex-col")}>
                {/* The mark of the next step changes when the line gets there. */}
                <Mark state={state} number={index + 1} style={index < current ? wait(index) : wait(index - 1, move.to > move.from ? 120 : 0)} />
                {line}
              </span>
              <span className={cn("min-w-0 wrap-anywhere", vertical ? cn("flex-1", !last && "pb-5") : "pr-4")}>
                {canSelect ? (
                  <button
                    type="button"
                    aria-disabled={here || undefined}
                    onClick={() => !here && onStepSelect(index)}
                    className={cn(
                      "block rounded-sm text-start leading-6 font-medium outline-ring focus-visible:outline-2 focus-visible:outline-offset-2",
                      // The whole step can be pressed, not only its name.
                      here && "font-semibold",
                      !here && "cursor-pointer underline-offset-4 after:absolute after:inset-0 hover:underline",
                    )}
                  >
                    {step.title}
                  </button>
                ) : (
                  <span className={cn("block leading-6 font-medium transition-colors", state === "next" && "text-muted-foreground", here && "font-semibold")}>{step.title}</span>
                )}
                {state === "done" && <span className="sr-only">Done.</span>}
                {state === "error" && <span className="sr-only">Error:</span>}
                {text && <span className={cn("block text-pretty text-muted-foreground", step.error && "text-destructive")}>{text}</span>}
              </span>
            </li>
          );
        })}
      </ol>

      {!vertical && (
        <div className={compact}>
          <p className="flex items-baseline justify-between gap-4">
            <span className="min-w-0 truncate font-medium">{finished ? place : steps[current].title}</span>
            {!finished && <span className="shrink-0 text-muted-foreground tabular-nums">{place}</span>}
          </p>
          <span className="mt-2.5 flex gap-1" aria-hidden="true">
            {steps.map((step, index) => (
              <span key={`${index} ${step.title}`} className="h-1.5 flex-1 overflow-hidden rounded-full bg-border">
                <span
                  className={cn(
                    "block size-full origin-left rounded-full transition-[scale,background-color] duration-350 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    index === current ? "bg-primary" : "bg-success",
                    step.error && "bg-destructive",
                    index > current && !step.error && "scale-x-0",
                    ease,
                  )}
                  style={wait(index - 1)}
                />
              </span>
            ))}
          </span>
          {steps[current]?.error && <p className="mt-2 text-destructive">{steps[current].error}</p>}
          {problems.map(({ title, error }) => (
            <p key={title} className="mt-2 text-destructive">
              {title}: {error}
            </p>
          ))}
        </div>
      )}

      <span role="status" className="sr-only">
        {move.from !== move.to && `${place}${finished ? "" : `: ${steps[current].title}`}`}
      </span>
    </div>
  );
}

function Mark({ state, number, style }: { state: "done" | "current" | "next" | "error"; number: number; style: CSSProperties }) {
  return (
    <span
      aria-hidden="true"
      style={style}
      className={cn(
        "relative grid size-8 shrink-0 place-items-center rounded-full border-[1.5px] bg-background text-xs font-medium tabular-nums transition-[color,background-color,border-color,box-shadow] duration-200",
        state === "done" && "border-success bg-success text-transparent",
        state === "current" && "border-primary bg-primary font-semibold text-primary-foreground ring-4 ring-secondary",
        state === "next" && "border-input text-muted-foreground",
        state === "error" && "border-destructive bg-red-soft font-semibold text-red-ink",
        ease,
      )}
    >
      {state === "error" ? "!" : number}
      <svg viewBox="0 0 24 24" className="absolute inset-0 m-auto size-4 stroke-background" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="m5 12.5 4.5 4.5L19 7.5"
          pathLength={1}
          strokeDasharray="1 2"
          style={style}
          className={cn("transition-[stroke-dashoffset,opacity] duration-300", state === "done" ? "[stroke-dashoffset:0]" : "opacity-0 [stroke-dashoffset:1]", ease)}
        />
      </svg>
    </span>
  );
}
