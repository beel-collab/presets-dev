"use client";

import type { PointerEvent } from "react";
import { getTicks, writeTicks } from "@/components/presets/chart-math";
import { type useScrub, useTween } from "@/components/presets/chart-parts";
import type { Day } from "@/components/presets/usage-billing-sums";
import { cn } from "@/lib/utils";

export interface UsageChartProps {
  days: Day[];
  daysInMonth: number;
  /** The part whose cost fills the space under the line. Without it, everything does. */
  part?: number;
  limit?: number;
  limitLabel?: string;
  dayLabel: (index: number) => string;
  /** The day people point at. */
  scrub: ReturnType<typeof useScrub>;
  locale: string;
  currency: string;
  /** How many of the smallest unit are in one, such as 100 cents in a dollar. */
  unit: number;
}

/** What the month costs until each day. The part that is still a guess has dashes. */
export function UsageChart({ days, daysInMonth, part, limit, limitLabel, dayLabel, scrub, locale, currency, unit }: UsageChartProps) {
  const known = days.filter(({ isGuess }) => !isGuess).length;
  const { active, setActive, slider } = scrub;

  const ticks = getTicks(0, Math.max(...days.map(({ total }) => total), limit ?? 0) / unit);
  const words = writeTicks(ticks, locale, { style: "currency", currency, maximumFractionDigits: 0 });
  const top = ticks[ticks.length - 1] * unit;
  const x = (index: number) => ((index + 0.5) / daysInMonth) * 100;
  const y = (amount: number) => 100 - (amount / top) * 100;
  const fill = useTween(Object.fromEntries(days.map(({ total, costs }, index) => [index, part === undefined ? total : costs[part]])));

  const line = (from: number, to: number, height: (index: number) => number) =>
    days
      .slice(from, to)
      .map((_, index) => `${index ? "L" : "M"}${x(from + index)},${y(height(from + index))}`)
      .join("");
  const total = (index: number) => days[index].total;
  const area = (from: number, to: number) => (to - from > 1 ? `${line(from, to, (index) => fill[index])}L${x(to - 1)},100L${x(from)},100Z` : "");
  const from = Math.max(known - 1, 0);
  const at = active ?? from;

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const day = Math.floor(((event.clientX - box.left) / box.width) * daysInMonth);
    setActive(Math.min(Math.max(day, 0), days.length - 1));
  }

  return (
    <div className="grid grid-cols-[auto_1fr] gap-x-3 text-xs text-muted-foreground tabular-nums">
      <div aria-hidden="true" className="relative h-52 @2xl:h-60">
        {/* The longest number holds the space. */}
        <span className="invisible">{words.reduce((long, word) => (word.length > long.length ? word : long))}</span>
        {ticks.map((tick, index) => (
          <span key={tick} className="absolute right-0 translate-y-1/2" style={{ bottom: `${(index / (ticks.length - 1)) * 100}%` }}>
            {words[index]}
          </span>
        ))}
      </div>
      <div
        {...slider}
        onPointerDown={point}
        onPointerMove={point}
        className="relative h-52 cursor-crosshair touch-pan-y rounded-sm outline-ring select-none focus-visible:outline-2 focus-visible:outline-offset-4 @2xl:h-60"
      >
        {ticks.map((tick, index) => (
          <span key={tick} className={cn("absolute inset-x-0 border-t", index > 0 && "opacity-60")} style={{ bottom: `${(index / (ticks.length - 1)) * 100}%` }} />
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" fill="none" aria-hidden="true">
          <path d={area(0, known)} className={cn("fill-chart-1 transition-opacity duration-300 motion-reduce:transition-none", part === undefined ? "opacity-20" : "opacity-60")} />
          <path d={area(from, days.length)} className={cn("fill-chart-1 transition-opacity duration-300 motion-reduce:transition-none", part === undefined ? "opacity-10" : "opacity-25")} />
          <g className={part === undefined ? "stroke-chart-1" : "stroke-foreground"} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
            <path d={line(0, known, total)} vectorEffect="non-scaling-stroke" />
            <path d={line(from, days.length, total)} vectorEffect="non-scaling-stroke" strokeDasharray="1 5" />
          </g>
        </svg>
        {limit !== undefined && (
          <span className="absolute inset-x-0 border-t-2 border-dashed border-destructive" style={{ top: `${y(limit)}%` }}>
            <span className="absolute bottom-1.5 left-0 rounded-full bg-red-soft px-2 py-0.5 font-medium text-red-ink">{limitLabel}</span>
          </span>
        )}
        {days.length > 0 && (
          <span
            className={cn("absolute inset-y-0 border-l", active === undefined ? "border-transparent" : "border-foreground/40")}
            style={{ left: `${x(at)}%` }}
          >
            <span className={cn("absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card", part === undefined ? "bg-chart-1" : "bg-foreground")} style={{ top: `${y(days[at].total)}%`, left: "-0.5px" }} />
          </span>
        )}
      </div>
      <div aria-hidden="true" className="relative col-start-2 mt-2 h-4">
        {/* The first and the last day make room for today. */}
        <span className={cn("absolute left-0", known > 0 && known < 8 && (known < 5 ? "hidden" : "@max-lg:hidden"))}>{dayLabel(0)}</span>
        {known > 0 && (
          <span className="absolute -translate-x-1/2 text-foreground" style={{ left: `${x(known - 1)}%` }}>
            Today
          </span>
        )}
        <span className={cn("absolute right-0", known > daysInMonth - 7 && (known > daysInMonth - 4 ? "hidden" : "@max-lg:hidden"))}>{dayLabel(daysInMonth - 1)}</span>
      </div>
    </div>
  );
}
