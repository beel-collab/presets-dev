import type { ReactNode } from "react";
import { Button } from "@/components/presets/button";
import { buttonVariants } from "@/components/presets/button-variants";
import type { TrialStage } from "@/components/presets/trial-banner-days";
import { cn } from "@/lib/utils";

export interface TrialStep {
  day: string;
  title: string;
  text: ReactNode;
}

interface TrialCardProps {
  stage: TrialStage;
  left: number;
  length: number;
  title: string;
  note?: string;
  steps: TrialStep[];
  /** The step people are in now. */
  now: number;
  planHref: string;
  /** The names below the two ends of the bars. */
  start: string;
  end: string;
  onClose: () => void;
}

const closeName = (stage: TrialStage) => (stage === "early" ? "Close until the last days" : "Close");

function Close({ stage, onClose, className }: Pick<TrialCardProps, "stage" | "onClose"> & { className?: string }) {
  return (
    <Button variant="ghost" size="icon" aria-label={closeName(stage)} onClick={onClose} className={cn("size-8 shrink-0 text-muted-foreground", className)}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
        <path d="M17 7 7 17M7 7l10 10" />
      </svg>
    </Button>
  );
}

/** A card for the home page of the app: the days, and what happens after them, always open. */
export function TrialCard({ stage, left, length, title, note, steps, now, planHref, start, end, onClose }: TrialCardProps) {
  return (
    <div className="p-4 @lg:p-5">
      <div className="flex items-start gap-3">
        {/* Read out when the day changes while the page is open. */}
        <p role="status" className="min-w-0 flex-1 text-pretty wrap-anywhere">
          <span className="block text-xl leading-7 font-semibold tracking-tight">{title}</span>{" "}
          {note && <span className="mt-0.5 block text-muted-foreground">{note}</span>}
        </p>
        <a href={planHref} className={cn(buttonVariants({}), "@max-lg:hidden")}>
          Choose a plan
        </a>
        <Close stage={stage} onClose={onClose} className="-mt-1 -mr-2" />
      </div>
      {left > 0 && (
        <div aria-hidden="true" className="mt-6">
          <div className="flex h-8 gap-1">
            {/* More than a month of bars is only noise, so then it is one bar. */}
            {length > 31 ? (
              <span className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                <span className="block h-full rounded-full bg-chart-1" style={{ width: `${((length - left) / length) * 100}%` }} />
              </span>
            ) : (
              Array.from({ length }, (_, day) => <span key={day} className={cn("h-full flex-1 rounded-[3px] transition-colors duration-300 motion-reduce:transition-none", day < length - left ? "bg-chart-1" : "bg-secondary")} />)
            )}
          </div>
          <p className="mt-2 flex justify-between gap-4 text-xs text-muted-foreground tabular-nums">
            <span>{start}</span>
            <span>{end}</span>
          </p>
        </div>
      )}
      <a href={planHref} className={cn(buttonVariants({}), "mt-5 w-full @lg:hidden")}>
        Choose a plan
      </a>
      {steps.length > 0 && (
        <ol className="mt-6 grid gap-x-6 gap-y-5 border-t pt-4 @2xl:grid-cols-3">
          {steps.map((step, index) => (
            <li key={index} aria-current={index === now ? "step" : undefined} className="text-muted-foreground aria-[current]:text-foreground">
              <p className="flex flex-wrap items-center gap-x-2 text-xs">
                {step.day}
                {index === now && <span className="rounded-full bg-secondary px-2 leading-5 font-medium">Now</span>}
              </p>
              <p className="mt-1.5 font-medium text-pretty text-foreground">{step.title}</p>
              <p className="mt-0.5 text-pretty text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/** A small note for the bottom of a sidebar, from about 200 pixels wide. */
export function TrialNote({ stage, left, length, title, note, planHref, onClose }: TrialCardProps) {
  return (
    <div className="p-4">
      <div className="flex items-start gap-2">
        <p role="status" className="min-w-0 flex-1 pt-1 text-pretty wrap-anywhere">
          <span className="font-medium">{title}</span>{" "}
          {note && <span className="mt-0.5 block text-xs leading-4.5 text-muted-foreground">{note}</span>}
        </p>
        <Close stage={stage} onClose={onClose} className="-mt-1 -mr-2" />
      </div>
      {left > 0 && (
        <span aria-hidden="true" className="mt-3 block h-1.5 overflow-hidden rounded-full bg-secondary">
          <span className="block h-full rounded-full bg-chart-1 transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none" style={{ width: `${((length - left) / length) * 100}%` }} />
        </span>
      )}
      <a href={planHref} className={cn(buttonVariants({ size: "sm" }), "mt-3 w-full")}>
        Choose a plan
      </a>
    </div>
  );
}
