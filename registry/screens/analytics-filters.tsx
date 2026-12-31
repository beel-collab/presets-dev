"use client";

import { useEffect, useRef } from "react";
import { type Dimension, dimensions, type Filters } from "@/components/presets/analytics-report";

/** What stands before a value, such as "From Newsletter". */
const words: Record<Dimension, string> = { source: "From", page: "Saw", product: "Bought", country: "In", device: "On", time: "During" };

export interface AnalyticsFiltersProps {
  filters: Filters;
  /** The days people dragged over, in words. */
  days?: string;
  /** How much is left, such as "312 of 5,081 visits". */
  result: string;
  onRemove: (dimension: Dimension, value: string) => void;
  onRemoveDays: () => void;
  onClear: () => void;
}

/** Everything the page is filtered by. It stays on top while people scroll, and one press takes a filter away. */
export function AnalyticsFilters({ filters, days, result, onRemove, onRemoveDays, onClear }: AnalyticsFiltersProps) {
  const bar = useRef<HTMLDivElement>(null);
  const goTo = useRef<number>(undefined);
  const chips = [
    ...(days ? [{ key: "days", word: "", value: days, remove: onRemoveDays }] : []),
    ...dimensions.flatMap((dimension) => (filters[dimension] ?? []).map((value) => ({ key: `${dimension} ${value}`, word: words[dimension], value, remove: () => onRemove(dimension, value) }))),
  ];

  // The chip that was pressed is gone. The next one gets the focus, and without any the bar itself.
  useEffect(() => {
    if (goTo.current === undefined) return;
    const left = bar.current?.querySelectorAll<HTMLElement>("[data-chip]") ?? [];
    (left[Math.min(goTo.current, left.length - 1)] ?? bar.current)?.focus();
    goTo.current = undefined;
  });

  return (
    <div
      ref={bar}
      tabIndex={-1}
      role="group"
      aria-label="Filters"
      className="sticky top-(--bar) z-20 -mx-4 flex min-h-12 items-center gap-3 bg-muted px-4 py-2 text-sm outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2 @2xl/analytics:-mx-6 @2xl/analytics:px-6 dark:bg-background"
    >
      {chips.length === 0 ? (
        <p className="text-muted-foreground">All visits. Press a name in any chart below to filter.</p>
      ) : (
        <div className="-my-1 flex min-w-0 flex-1 gap-2 overflow-x-auto py-1 [scrollbar-width:none] @3xl/analytics:flex-wrap">
          {chips.map(({ key, word, value, remove }, index) => (
            <button
              key={key}
              type="button"
              data-chip
              aria-label={`Remove filter: ${word} ${value}`}
              onClick={() => {
                goTo.current = index;
                remove();
              }}
              className="flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-chosen pr-2 pl-3 text-chosen-ink whitespace-nowrap outline-ring transition-[background-color,opacity,scale] duration-200 hover:bg-chosen/70 focus-visible:outline-2 focus-visible:-outline-offset-1 motion-reduce:transition-none starting:scale-90 starting:opacity-0"
            >
              {word && <span>{word}</span>}
              <span className="max-w-52 truncate font-semibold">{value}</span>
              <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          ))}
          {chips.length > 1 && (
            <button
              type="button"
              onClick={() => {
                goTo.current = 0;
                onClear();
              }}
              className="h-8 shrink-0 cursor-pointer rounded-full px-3 text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-1"
            >
              Clear all
            </button>
          )}
        </div>
      )}
      <p role="status" className="ml-auto shrink-0 text-xs text-muted-foreground tabular-nums">
        {chips.length > 0 && result}
      </p>
    </div>
  );
}
