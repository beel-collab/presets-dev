"use client";

import { type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const looks = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5", "bg-chart-6"];

/** The color of each series. */
export const seriesFill = (index: number) => looks[index % looks.length];

/** The small square that says which series a name or number belongs to. */
export function Swatch({ index, className }: { index: number; className?: string }) {
  return <span aria-hidden="true" className={cn("size-2.5 shrink-0 rounded-[3px]", seriesFill(index), className)} />;
}

const strokes = [
  { tone: "stroke-chart-1", fill: "fill-chart-1", dash: undefined },
  { tone: "stroke-chart-2", fill: "fill-chart-2", dash: undefined },
  { tone: "stroke-chart-3", fill: "fill-chart-3", dash: "6 4" },
  { tone: "stroke-chart-4", fill: "fill-chart-4", dash: "6 4" },
  { tone: "stroke-chart-5", fill: "fill-chart-5", dash: "1 4" },
  { tone: "stroke-chart-6", fill: "fill-chart-6", dash: "1 4" },
];

/** The line of each series. They differ by color and dash, so people who do not see the colors can follow them. */
export const seriesLine = (index: number) => strokes[index % strokes.length];

/** The short line that says which series a name or number belongs to. */
export function LineMark({ index }: { index: number }) {
  const { tone, dash } = seriesLine(index);
  return (
    <svg className="h-0.5 w-3.5 shrink-0 overflow-visible" aria-hidden="true">
      <line x2="14" y1="1" y2="1" strokeWidth="2" strokeDasharray={dash} className={tone} />
    </svg>
  );
}

/** Calls the action once when the element comes into view, and again for every new run. Never for people who want less movement. */
export function useWhenSeen(ref: RefObject<HTMLElement | null>, run: number | undefined, action: () => void) {
  const latest = useRef(action);
  const done = useRef<number>(undefined);
  useEffect(() => {
    latest.current = action;
  });
  useEffect(() => {
    if (!run || !ref.current || done.current === run || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
        observer.disconnect();
        done.current = run;
        latest.current();
      },
      { threshold: 0.4 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, run]);
}

export interface TipRow {
  value: string;
  name?: string;
  mark?: ReactNode;
}

/** The box with the numbers of the place people point at. Screen readers get the same words from the slider. */
export function ChartTip({ title, rows, note, className, transform }: { title: string; rows: TipRow[]; note?: string; className?: string; transform?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute top-0 left-0 z-10 w-max max-w-56 min-w-28 rounded-lg border border-transparent bg-popover shadow-(--shadow-popup) px-3 py-2.5 text-xs text-popover-foreground",
        "transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
        className,
      )}
      style={{ transform }}
    >
      <p className="text-muted-foreground">{title}</p>
      {rows.map(({ value, name, mark }, index) => (
        <p key={index} className="mt-1 flex items-center gap-2">
          {mark}
          <span className="text-sm font-semibold whitespace-nowrap tabular-nums">{value}</span>
          {name && <span className="min-w-0 truncate text-muted-foreground">{name}</span>}
        </p>
      ))}
      {note && <p className="mt-1 text-muted-foreground">{note}</p>}
    </div>
  );
}

/** The same numbers as a table that only screen readers get. */
export function ChartTable({ caption, head, rows }: { caption: string; head: string[]; rows: string[][] }) {
  return (
    <div className="sr-only">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {head.map((name, index) => (
              <th key={index} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, ...cells], row) => (
            <tr key={row}>
              <th scope="row">{name}</th>
              {cells.map((cell, index) => (
                <td key={index}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface ScrubOptions {
  label: string;
  count: number;
  /** What screen readers say for each place. */
  describe: (index: number) => string;
  /** Where the keyboard starts. */
  start?: number;
  /** The places go down the page, so the down arrow moves to the next one. */
  down?: boolean;
  /** How many places the left and right arrows move. */
  across?: number;
}

/** Reads a chart one place at a time. A slider is the control people already know for moving with the arrow keys. */
export function useScrub({ label, count, describe, start = 0, down, across = 1 }: ScrubOptions) {
  const [picked, setActive] = useState<number>();
  const active = picked !== undefined && picked < count ? picked : undefined;
  const now = active ?? start;

  function onKeyDown(event: KeyboardEvent) {
    const up = down ? now - 1 : now + 1;
    const next = { ArrowRight: now + across, ArrowLeft: now - across, ArrowUp: up, ArrowDown: now * 2 - up, Home: 0, End: count - 1 }[event.key];
    if (event.key === "Escape") setActive(undefined);
    if (next === undefined) return;
    event.preventDefault();
    setActive(Math.min(Math.max(next, 0), count - 1));
  }

  return {
    active,
    setActive,
    slider: {
      role: "slider" as const,
      tabIndex: 0,
      "aria-label": label,
      "aria-orientation": down ? ("vertical" as const) : ("horizontal" as const),
      "aria-valuemin": 1,
      "aria-valuemax": count,
      "aria-valuenow": now + 1,
      "aria-valuetext": describe(now),
      onKeyDown,
      onFocus: (event: { currentTarget: Element }) => event.currentTarget.matches(":focus-visible") && setActive(now),
      onBlur: () => setActive(undefined),
      onPointerCancel: () => setActive(undefined),
      // After a tap the numbers stay until people tap somewhere else.
      onPointerLeave: (event: PointerEvent) => event.pointerType === "mouse" && setActive(undefined),
    },
  };
}

/** Moves numbers from their old to their new values. A change halfway starts from where they are. New numbers appear at once. */
export function useTween(target: Record<string, number>, duration = 300) {
  const [shown, setShown] = useState(target);
  const now = useRef(target);
  const key = JSON.stringify(target);

  useEffect(() => {
    const to: Record<string, number> = JSON.parse(key);
    const from = now.current;
    if (Object.keys(to).every((name) => from[name] === to[name])) return;
    const instant = duration === 0 || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let begin: number | undefined;
    let frame = requestAnimationFrame(function step(time) {
      begin ??= time;
      const done = instant ? 1 : Math.min((time - begin) / duration, 1);
      const eased = 1 - (1 - done) ** 4;
      now.current = { ...from };
      for (const [name, end] of Object.entries(to)) now.current[name] = (from[name] ?? end) * (1 - eased) + end * eased;
      setShown(now.current);
      if (done < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [key, duration]);

  return Object.fromEntries(Object.entries(target).map(([name, end]) => [name, shown[name] ?? end]));
}
