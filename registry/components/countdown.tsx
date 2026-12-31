"use client";

import { type ComponentProps, type ReactNode, useEffect, useRef, useSyncExternalStore } from "react";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { cn } from "@/lib/utils";

export interface CountdownProps extends Omit<ComponentProps<"div">, "children"> {
  /** The moment it counts down to. A text needs its time zone, such as "2027-01-09T10:00:00+01:00". Leave it out while you load it. */
  to?: Date | string | number;
  /** What ends or starts, such as "Doors open in". Screen readers say it before the time. */
  label: string;
  /** Shown in place of the time when it is over. */
  children: ReactNode;
  /** Called once when it reaches zero while the page is open, also after the computer slept. */
  onEnd?: () => void;
  /** "auto" shows seconds only on the last day. */
  seconds?: "auto" | "always" | "never";
  /** "inline" is one short text for a sentence or a banner, such as "3d 4h 12m". */
  variant?: "default" | "inline";
  locale?: string;
}

type Unit = "day" | "hour" | "minute" | "second";
const lengths: Record<Unit, number> = { day: 86_400, hour: 3600, minute: 60, second: 1 };
/** How many seconds before the end a screen reader is told how long it still takes. */
const spoken = [3600, 600, 60];

/** Time left until a moment. */
export function Countdown({ to, label, children, onEnd, seconds = "auto", variant = "default", locale = "en-US", className, ...props }: CountdownProps) {
  const end = to === undefined ? NaN : new Date(to).getTime();
  // Whole seconds that are left. Undefined on the server, which does not know the clock of the reader.
  const left = useSyncExternalStore(
    (listener) => everySecond(end, listener),
    () => (Number.isNaN(end) ? undefined : Math.max(Math.ceil((end - Date.now()) / 1000), 0)),
    () => undefined,
  );
  const isOver = left === 0;

  const before = useRef<{ end: number; left?: number }>(undefined);
  useEffect(() => {
    const last = before.current;
    before.current = { end, left };
    if (left === 0 && last?.end === end && last.left) onEnd?.();
  });

  const hasSeconds = seconds === "always" || (seconds === "auto" && left !== undefined && left < lengths.day);
  const units: Unit[] = left !== undefined && left < lengths.day ? ["hour", "minute"] : ["day", "hour", "minute"];
  if (hasSeconds) units.push("second");
  // Without seconds, half a minute still counts as one. Nobody reads "0 minutes" while there is time.
  const time = left === undefined || hasSeconds ? (left ?? 0) : Math.ceil(left / 60) * 60;
  const counts = units.map((unit, index) => [unit, Math.floor((index ? time % lengths[units[index - 1]] : time) / lengths[unit])] as const);

  const long = counts.filter(([unit, count]) => count > 0 && unit !== "second").map(([unit, count]) => write(locale, unit, "long").format(count));
  const words = left !== undefined && left < 60 ? write(locale, "second", "long").format(left) : new Intl.ListFormat(locale, { type: "unit", style: "long" }).format(long);
  const mark = spoken.findLast((one) => left !== undefined && left <= one);

  // A sentence can hold a span, not a div.
  const Box = (variant === "inline" ? "span" : "div") as "div";

  return (
    <Box data-slot="countdown" data-over={isOver || undefined} className={cn(variant === "inline" && "inline-flex", className)} {...props}>
      {!isOver && (
        <Box role="timer" aria-label={left === undefined ? label : `${label} ${words}`} className={cn(left === undefined && "opacity-0")}>
          {variant === "inline" ? (
            <span className="font-medium whitespace-nowrap tabular-nums">{counts.map(([unit, count]) => write(locale, unit, "narrow").format(count)).join(" ")}</span>
          ) : (
            <div aria-hidden="true" className="flex flex-wrap gap-x-6 gap-y-4 sm:gap-x-8">
              {counts.map(([unit, count]) => (
                <div key={unit} className="grid min-w-[2.5ch] shrink-0 gap-1.5">
                  <span className="text-4xl leading-none font-semibold tracking-tight tabular-nums sm:text-5xl">
                    {/* Seconds change at once. The slower ones turn, so a change there is seen. */}
                    {unit === "second" ? twoDigits(locale).format(count) : <AnimatedCounter value={count} locale={locale} format={{ minimumIntegerDigits: unit === "day" ? 1 : 2 }} />}
                  </span>
                  <span className="text-xs text-muted-foreground">{nameOf(locale, unit, count)}</span>
                </div>
              ))}
            </div>
          )}
        </Box>
      )}
      {/* Screen readers hear a few moments on the way and what comes at the end, never every second. */}
      <Box role="status" className={cn(!isOver && "sr-only")}>
        {isOver ? children : mark !== undefined && left === mark && `${label} ${words}`}
      </Box>
    </Box>
  );
}

/** Calls at every full second before the end. It reads the clock each time, so sleep and slow pages make no difference. */
function everySecond(end: number, listener: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  function wait() {
    const rest = end - Date.now();
    if (!(rest > 0)) return;
    timer = setTimeout(call, rest % 1000 || 1000);
  }
  function call() {
    clearTimeout(timer);
    listener();
    wait();
  }
  wait();
  // Browsers slow the clock down on a hidden page.
  document.addEventListener("visibilitychange", call);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", call);
  };
}

const write = (locale: string, unit: Unit, unitDisplay: "long" | "narrow") => new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay, minimumIntegerDigits: unitDisplay === "narrow" && unit === "second" ? 2 : 1 });
const twoDigits = (locale: string) => new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });

/** Only the word, in the right form for the number: day or days. */
function nameOf(locale: string, unit: Unit, count: number) {
  const parts = write(locale, unit, "long").formatToParts(count);
  return parts.find(({ type }) => type === "unit")?.value;
}
