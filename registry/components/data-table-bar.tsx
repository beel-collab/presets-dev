"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

export interface DataTableBarProps {
  /** Such as "3 selected". */
  text: string;
  /** Chosen rows that a filter hides now. */
  hidden?: string;
  /** The words of the button that also chooses what is not loaded. */
  more?: string;
  onMore: () => void;
  onClear: () => void;
  isNarrow: boolean;
  children: ReactNode;
}

/** What people can do with the chosen rows. It sits under the rows, so it never covers one. */
export function DataTableBar({ text, hidden, more, onMore, onClear, isNarrow, children }: DataTableBarProps) {
  return (
    <div
      role="group"
      aria-label="Chosen rows"
      className={cn(
        "relative flex shrink-0 items-center gap-x-4 gap-y-2 border-t bg-[color-mix(in_oklab,var(--chosen)_45%,var(--card))] px-4 py-2.5 [--secondary:color-mix(in_oklab,var(--foreground)_9%,transparent)]",
        "transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:translate-y-2 starting:opacity-0",
        isNarrow && "flex-col items-stretch",
      )}
    >
      <div className="flex min-h-8 min-w-0 flex-1 flex-wrap items-center gap-x-3 pr-10 tabular-nums">
        <span role="status">
          <span className="font-semibold">{text}</span>
          {hidden && <span className="text-muted-foreground">, {hidden}</span>}
        </span>
        {more && (
          <button
            type="button"
            onClick={onMore}
            className="relative cursor-pointer rounded-sm underline decoration-foreground/30 underline-offset-4 outline-ring after:absolute after:-inset-2 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {more}
          </button>
        )}
      </div>
      <div className={cn("flex shrink-0 gap-2", isNarrow ? "-mx-4 overflow-x-auto px-4 py-0.5 [scrollbar-width:none]" : "mr-10")}>{children}</div>
      <Button variant="ghost" size="icon" aria-label="Clear the selection" onClick={onClear} className="absolute top-2.5 right-3 size-8 text-muted-foreground">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </Button>
    </div>
  );
}
