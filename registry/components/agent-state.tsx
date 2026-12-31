"use client";

import { type ComponentProps, useState, useSyncExternalStore } from "react";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { cn } from "@/lib/utils";

/** What a piece of work is doing. "asking" means it waits for a person. */
export type AgentState = "waiting" | "running" | "asking" | "done" | "failed" | "skipped";

export const stateNames: Record<AgentState, string> = {
  waiting: "Not started",
  running: "Working",
  asking: "Waiting for you",
  done: "Done",
  failed: "Failed",
  skipped: "Skipped",
};

const tones: Record<AgentState, string> = {
  waiting: "text-muted-foreground",
  running: "text-info",
  asking: "text-yellow-ink",
  done: "text-success",
  failed: "text-destructive",
  skipped: "text-muted-foreground",
};

/** Every state has its own shape, so none depends on color. The turning arc closes into a circle when the work is done. */
export function StateIcon({ state, className, ...props }: { state: AgentState } & ComponentProps<"svg">) {
  const running = state === "running";
  return (
    <svg
      data-slot="state-icon"
      data-state={state}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-4 shrink-0", tones[state], className)}
      {...props}
    >
      <circle cx="12" cy="12" r="9" className={cn("transition-opacity duration-300 motion-reduce:transition-none", running ? "opacity-25" : "opacity-0")} />
      <g className={cn("origin-center", running && "animate-spin motion-reduce:animate-none")}>
        <circle
          cx="12"
          cy="12"
          r="9"
          pathLength="100"
          strokeDasharray={running ? "30 70" : state === "waiting" ? "4 8.5" : "100 0"}
          className="-rotate-90 origin-center transition-[stroke-dasharray] duration-300 ease-out motion-reduce:transition-none"
        />
      </g>
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="none"
        className={cn(
          "transition-opacity duration-200 motion-reduce:transition-none",
          state === "asking" ? "fill-yellow-soft" : "fill-current",
          state === "done" || state === "failed" || state === "asking" ? "delay-150" : "opacity-0",
        )}
      />
      <path
        d="m8 12.5 2.8 2.7L16 9.5"
        pathLength="1"
        strokeDasharray="1 1"
        className={cn("stroke-card transition-[stroke-dashoffset,opacity] duration-200 ease-out motion-reduce:transition-none", state === "done" ? "delay-150" : "opacity-0")}
        strokeDashoffset={state === "done" ? 0 : 1}
      />
      {state === "failed" && <path d="M12 7.5v5M12 16.25v.01" className="stroke-card" />}
      {state === "skipped" && <path d="M8.5 12h7" />}
      {state === "asking" && <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />}
    </svg>
  );
}

/** One line of text. When the words change, the old ones leave upwards and the new ones follow. */
export function RollText({ text, working = false, className }: { text: string; working?: boolean; className?: string }) {
  const [shown, setShown] = useState<{ text: string; previous?: string }>({ text });
  if (shown.text !== text) setShown({ text, previous: shown.text });
  const moved = shown.previous !== undefined;
  return (
    <span className={cn("relative block min-w-0 overflow-clip", working && "text-muted-foreground", className)}>
      <style href="roll-text" precedence="default">
        {"@keyframes roll-in { from { translate: 0 70%; opacity: 0 } } @keyframes roll-out { to { translate: 0 -70%; opacity: 0 } }"}
      </style>
      {moved && (
        <span key={`old ${text}`} aria-hidden="true" className="absolute inset-0 truncate opacity-0 motion-reduce:hidden motion-safe:animate-[roll-out_200ms_ease-in]">
          {shown.previous}
        </span>
      )}
      <span
        key={text}
        onAnimationEnd={() => setShown({ text })}
        className={cn("block truncate", moved && "motion-safe:animate-[roll-in_300ms_cubic-bezier(0.16,1,0.3,1)]")}
      >
        <TextShimmer active={working} className="text-inherit">
          {text}
        </TextShimmer>
      </span>
    </span>
  );
}

/** "0.8s", "12s", "1m 4s", "2h". */
export function formatDuration(milliseconds: number, locale = "en-US") {
  const seconds = Math.max(milliseconds, 0) / 1000;
  const write = (value: number, unit: string, digits = 0) =>
    new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "narrow", maximumFractionDigits: digits }).format(value);
  if (seconds < 9.95) return write(seconds, "second", 1);
  const whole = Math.round(seconds);
  if (whole < 60) return write(whole, "second");
  const isShort = whole < 3600;
  const small = isShort ? whole : Math.round(whole / 60);
  const [big, rest] = [Math.floor(small / 60), small % 60];
  return [write(big, isShort ? "minute" : "hour"), rest > 0 && write(rest, isShort ? "second" : "minute")].filter(Boolean).join(" ");
}

// One clock for the whole page, so all times change together. It only runs while something needs it.
let now = 0;
let timer: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  timer ??= setInterval(() => {
    now = Date.now();
    listeners.forEach((call) => call());
  }, 200);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}
const idle = () => () => {};

function readNow() {
  if (!timer) now = Date.now();
  return now;
}

/** The time now while `on`, moving in steps of `step` milliseconds counted from `from`. Undefined on the server. */
export function useNow(on: boolean, step = 1000, from = 0) {
  return useSyncExternalStore(
    on ? subscribe : idle,
    () => (on ? from + Math.floor((readNow() - from) / step) * step : undefined),
    () => undefined,
  );
}

export interface ElapsedProps extends Omit<ComponentProps<"span">, "children"> {
  /** When it started, in milliseconds, as Date.now() gives it. */
  startedAt?: number;
  /** When it ended. Without it the time keeps counting. */
  endedAt?: number;
  locale?: string;
}

/** How long something took, or how long it has been going. It stays empty for the first second. */
export function Elapsed({ startedAt, endedAt, locale, className, ...props }: ElapsedProps) {
  const counting = startedAt !== undefined && endedAt === undefined;
  const now = useNow(counting, 1000, startedAt);
  const end = endedAt ?? now;
  if (startedAt === undefined || end === undefined || (counting && end - startedAt < 1000)) return null;
  return (
    <span data-slot="elapsed" className={cn("tabular-nums", className)} {...props}>
      {formatDuration(end - startedAt, locale)}
    </span>
  );
}
