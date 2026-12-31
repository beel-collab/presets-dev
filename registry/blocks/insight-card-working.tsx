"use client";

import { type Ref, useId } from "react";
import type { Step } from "@/components/presets/insight-card-parts";
import { cn } from "@/lib/utils";

export interface InsightWorkingProps {
  ref?: Ref<HTMLDivElement>;
  steps: Step[];
  /** The number of the sentence that people pressed. */
  chosen?: string;
  /** What all of it is based on. */
  basis: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

/** How each number of the sentence was worked out, as sums people can check. */
export function InsightWorking({ ref, steps, chosen, basis, isOpen, onOpenChange }: InsightWorkingProps) {
  const id = useId();
  return (
    <div ref={ref} className="mt-4 scroll-m-4 border-t">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? id : undefined}
        onClick={() => onOpenChange(!isOpen)}
        className="flex h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-lg font-medium outline-ring focus-visible:outline-2"
      >
        How it was worked out
        <svg viewBox="0 0 24 24" className={cn("size-4 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none", isOpen && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {isOpen && (
        <div id={id} className="pb-1 transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0">
          <dl className="-mx-2">
            {steps.map(({ slots, name, sum, result }) => (
              <div key={slots[0]} data-chosen={chosen !== undefined && slots.includes(chosen)} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 rounded-lg px-2 py-2 transition-colors duration-200 data-[chosen=true]:bg-accent motion-reduce:transition-none">
                <dt className="text-pretty text-muted-foreground">{name}</dt>
                <dd className="col-start-1 row-start-2 text-pretty tabular-nums">{sum}</dd>
                <dd className="row-span-2 self-center text-base font-semibold whitespace-nowrap tabular-nums">{result}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-xs leading-5 text-pretty text-muted-foreground">{basis}</p>
        </div>
      )}
    </div>
  );
}
