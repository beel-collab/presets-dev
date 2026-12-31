"use client";

import { type KeyboardEvent, type PointerEvent, useRef, useState } from "react";
import { getTicks, writeTicks } from "@/components/presets/chart-math";
import { useTween } from "@/components/presets/chart-parts";
import { dayOf, type SpendDay } from "@/components/presets/spend-alert-sums";
import { cn } from "@/lib/utils";

export interface SpendChartProps {
  days: SpendDay[];
  daysInMonth: number;
  limit: number | null;
  onLimit: (limit: number) => void;
  /** Nothing is spent above the limit, so the line goes flat there. */
  stop: boolean;
  /** Where people are told before the limit. */
  marks: { label: string; amount: number }[];
  dayLabel: (index: number) => string;
  money: (amount: number) => string;
  locale: string;
  currency: string;
  /** How many of the smallest unit are in one, such as 100 cents in a dollar. */
  unit: number;
}

/** The spending of the month, with the limit as a line that people drag. */
export function SpendChart({ days, daysInMonth, limit, onLimit, stop, marks, dayLabel, money, locale, currency, unit }: SpendChartProps) {
  /** The top of the scale while people drag. A scale that moves under the hand would run away from it. */
  const [held, setHeld] = useState<number>();
  const plot = useRef<HTMLDivElement>(null);
  const grip = useRef(0);

  const known = days.filter(({ isGuess }) => !isGuess).length;
  const spent = days[known - 1]?.total ?? 0;
  const last = days[days.length - 1]?.total ?? 0;
  const ticks = getTicks(0, held ?? Math.max(last, limit ? limit * 1.1 : 0, unit) / unit);
  const words = writeTicks(ticks, locale, { style: "currency", currency, maximumFractionDigits: 0 });
  const step = Math.max(Math.round((ticks[1] * unit) / 20), 1);
  const cap = stop && limit !== null ? Math.max(limit, spent) : Math.max(last, spent);

  const shown = useTween({ top: ticks[ticks.length - 1] * unit, limit: limit ?? 0, cap }, held === undefined ? 300 : 0);
  const x = (index: number) => ((index + 0.5) / daysInMonth) * 100;
  const y = (amount: number) => 100 - (amount / shown.top) * 100;
  const line = (from: number, height: (day: SpendDay) => number) => days.slice(from).map((day, index) => `${index ? "L" : "M"}${x(from + index)},${y(height(day))}`).join("");
  const today = Math.max(known - 1, 0);
  const total = ({ total }: SpendDay) => total;
  const capped = ({ total }: SpendDay) => Math.min(total, Math.max(shown.cap, spent));
  const area = (from: number, to: number) => {
    const part = days.slice(from, to + 1);
    return part.length > 1 ? `${part.map((day, index) => `${index ? "L" : "M"}${x(from + index)},${y(capped(day))}`).join("")}L${x(to)},100L${x(from)},100Z` : "";
  };
  const points = [...marks.map((mark) => ({ ...mark, tone: "bg-warning" })), ...(limit ? [{ label: "", amount: limit, tone: "bg-destructive" }] : [])]
    .map((point) => ({ ...point, day: dayOf(days, point.amount) }))
    .filter(({ day }) => day >= 0);
  /** Where the line between two days crosses an amount. */
  const cross = (day: number, amount: number) => (day === 0 ? x(0) : x(day - (days[day].total - amount) / (days[day].total - days[day - 1].total)));

  const setLimit = (amount: number) => onLimit(Math.min(Math.max(Math.round(amount / step), 1) * step, ticks[ticks.length - 1] * unit));
  function press(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0) return;
    const box = event.currentTarget.getBoundingClientRect();
    grip.current = event.clientY - box.top - box.height / 2;
    event.currentTarget.setPointerCapture(event.pointerId);
    setHeld(ticks[ticks.length - 1]);
  }
  function drag(event: PointerEvent<HTMLElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId) || !plot.current) return;
    const { top, height } = plot.current.getBoundingClientRect();
    setLimit((1 - (event.clientY - grip.current - top) / height) * ticks[ticks.length - 1] * unit);
  }
  function onKeyDown(event: KeyboardEvent) {
    const steps = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[event.key];
    if (!steps || !limit) return;
    event.preventDefault();
    // No top here: the scale grows with the limit.
    onLimit(Math.max(Math.round(limit / step) + steps, 1) * step);
  }

  return (
    <div className="grid grid-cols-[auto_1fr] gap-x-3 text-xs text-muted-foreground tabular-nums">
      <div aria-hidden="true" className="relative h-56 @2xl:h-64">
        {/* The longest number holds the space. */}
        <span className="invisible">{words.reduce((long, word) => (word.length > long.length ? word : long))}</span>
        {ticks.map((tick, index) => (
          <span key={tick} className="absolute right-0 translate-y-1/2" style={{ bottom: `${(index / (ticks.length - 1)) * 100}%` }}>
            {words[index]}
          </span>
        ))}
      </div>
      <div ref={plot} className="relative h-56 select-none @2xl:h-64">
        {ticks.map((tick, index) => (
          <span key={tick} className={cn("absolute inset-x-0 border-t", index > 0 && "opacity-60")} style={{ bottom: `${(index / (ticks.length - 1)) * 100}%` }} />
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" fill="none" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
          <path d={area(0, today)} className="fill-chart-1 opacity-20" />
          {/* The days to come are a guess, so they are paler. */}
          <path d={area(today, days.length - 1)} className="fill-chart-1 opacity-8" />
          {/* What it would cost without the stop. */}
          {stop && <path d={line(today, total)} vectorEffect="non-scaling-stroke" strokeDasharray="1 5" className="stroke-muted-foreground opacity-60" />}
          <path d={line(today, capped)} vectorEffect="non-scaling-stroke" strokeDasharray="1 5" className="stroke-chart-1" />
          <path d={days.slice(0, known).map((day, index) => `${index ? "L" : "M"}${x(index)},${y(day.total)}`).join("")} vectorEffect="non-scaling-stroke" className="stroke-chart-1" />
        </svg>
        {points.map(({ label, amount, day, tone }) => (
          <span
            key={label}
            aria-hidden="true"
            className="absolute size-0"
            style={{ left: `${cross(day, amount)}%`, top: `${y(tone === "bg-destructive" ? shown.limit : Math.min(amount, shown.top))}%` }}
          >
            <span className={cn("absolute size-3 -translate-1/2 rounded-full border-2 border-card @max-lg:size-2.5", tone)} />
            <span className="absolute top-1.5 left-1.5 font-medium text-foreground">{label}</span>
          </span>
        ))}
        {known > 0 && (
          <span aria-hidden="true" className="absolute size-3 -translate-1/2 rounded-full border-2 border-card bg-chart-1 @max-lg:size-2.5" style={{ left: `${x(today)}%`, top: `${y(spent)}%` }} />
        )}
        {limit !== null && (
          <div
            role="slider"
            tabIndex={0}
            aria-label="Limit"
            aria-orientation="vertical"
            aria-valuemin={step}
            aria-valuemax={Math.max(ticks[ticks.length - 1] * unit, limit)}
            aria-valuenow={limit}
            aria-valuetext={money(limit)}
            onKeyDown={onKeyDown}
            onPointerDown={press}
            onPointerMove={drag}
            onPointerUp={() => setHeld(undefined)}
            onPointerCancel={() => setHeld(undefined)}
            // With a mouse the whole line can be taken. With a finger only the label, so the page still scrolls.
            className="group/limit absolute inset-x-0 z-10 h-6 -translate-y-1/2 cursor-ns-resize outline-none pointer-coarse:pointer-events-none"
            style={{ top: `${Math.max(y(shown.limit), 0)}%` }}
          >
            <span className="absolute inset-x-0 top-1/2 -mt-px border-t-2 border-dashed border-destructive" />
            <span
              className={cn(
                "absolute top-1/2 left-0 flex h-7 -translate-y-1/2 touch-none items-center gap-1.5 rounded-full bg-red-soft pr-3 pl-2 font-medium whitespace-nowrap text-red-ink outline-ring transition-[scale] pointer-coarse:pointer-events-auto",
                "after:absolute after:-inset-2 group-focus-visible/limit:outline-2 group-focus-visible/limit:outline-offset-2 group-active/limit:scale-105 motion-reduce:transition-none",
              )}
            >
              <svg viewBox="0 0 8 12" className="h-3.5 w-2.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m1.5 4 2.5-2.5L6.5 4M1.5 8 4 10.5 6.5 8" />
              </svg>
              Limit {money(limit)}
            </span>
          </div>
        )}
      </div>
      <div aria-hidden="true" className="relative col-start-2 mt-2 h-4">
        {/* The first and the last day make room for today. */}
        <span className={cn("absolute left-0", known > 0 && known < 8 && (known < 5 ? "hidden" : "@max-lg:hidden"))}>{dayLabel(0)}</span>
        {known > 0 && (
          <span className="absolute -translate-x-1/2 font-medium text-foreground" style={{ left: `${x(today)}%` }}>
            Today
          </span>
        )}
        <span className={cn("absolute right-0", known > daysInMonth - 7 && (known > daysInMonth - 4 ? "hidden" : "@max-lg:hidden"))}>{dayLabel(daysInMonth - 1)}</span>
      </div>
    </div>
  );
}
