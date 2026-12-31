"use client";

import { type CSSProperties, type KeyboardEvent, type PointerEvent, useRef, useState } from "react";
import { getTicks, writeTicks } from "@/components/presets/chart-math";
import { ChartTable, LineMark, seriesLine, useScrub, useTween } from "@/components/presets/chart-parts";
import { cn } from "@/lib/utils";

/** The first and the last day people look at. 0 is the oldest day in the chart. */
export type Stretch = [from: number, to: number];

export interface MetricChartProps {
  label: string;
  /** Days ago is the place in the list: 0 is the newest day. There can be more days than are shown. */
  now: (number | null)[];
  before: (number | null)[];
  /** How many days are shown. */
  range: number;
  /** The same in words, such as "4 weeks". */
  rangeName: string;
  compare: boolean;
  onCompareChange: (compare: boolean) => void;
  write: (value: number | null) => string;
  /** The day at a place in the chart, such as "Mar 4". */
  writeDay: (place: number) => string;
  format?: Intl.NumberFormatOptions;
  locale: string;
  /** Days that were added up by dragging. They stay until people clear them. */
  stretch?: Stretch;
  onStretchChange: (stretch?: Stretch) => void;
  /** The day under the pointer. */
  onPoint: (place?: number) => void;
}

/** The line of the days before, moved toward the text color, so it is also easy to see on dark and on gray. */
const beforeColor = "color-mix(in oklab, var(--chart-3) 72%, var(--foreground))";

const isNumber = (value: number | null | undefined): value is number => typeof value === "number";

export function MetricChart({ label, now, before, range, rangeName, compare, onCompareChange, write, writeDay, format, locale, stretch, onStretchChange, onPoint }: MetricChartProps) {
  const start = useRef<number>(undefined);
  const [touched, setTouched] = useState(false);
  const last = range - 1;
  const ago = (place: number) => last - place;
  const { active, setActive, slider } = useScrub({
    label: `${label} by day`,
    count: range,
    start: last,
    describe: (place) => `${writeDay(place)}: ${write(now[ago(place)] ?? null)}${compare ? `, before ${write(before[ago(place)] ?? null)}` : ""}`,
  });

  const seen = [...now.slice(0, range), ...(compare ? before.slice(0, range) : [])].filter(isNumber);
  const [lowest, highest] = [Math.min(...seen, seen.length ? Infinity : 0), Math.max(...seen, seen.length ? -Infinity : 0)];
  // Zero is the honest start. It is only left out when all numbers are far above it.
  const from = lowest < highest && lowest > highest * 0.8 ? lowest : Math.min(lowest, 0);
  // The scale that ends closest above the highest number, so the lines fill the chart.
  const ticks = [4, 5, 6].map((parts) => getTicks(from, Math.max(highest, 0), parts)).reduce((best, one) => (one[one.length - 1] < best[best.length - 1] ? one : best));
  const [bottom, top] = [ticks[0], ticks[ticks.length - 1]];
  const height = (value: number) => 100 - ((value - bottom) / (top - bottom)) * 100;

  // The heights move, not the numbers. So one metric can turn into another, also when their sizes are far apart.
  const target: Record<string, number> = { span: Math.max(last, 1), compare: Number(compare), floor: height(Math.max(bottom, 0)) };
  now.forEach((value, index) => isNumber(value) && (target[`now ${index}`] = height(value)));
  before.forEach((value, index) => isNumber(value) && (target[`before ${index}`] = height(value)));
  const shown = useTween(target);
  const x = (index: number) => 100 - (index / shown.span) * 100;

  /** One line for each stretch of days that have a number. */
  function lines(name: "now" | "before", values: (number | null)[]) {
    const found: string[][] = [[]];
    for (let index = Math.min(Math.ceil(shown.span) + 1, values.length - 1); index >= 0; index--) {
      if (isNumber(values[index])) found[found.length - 1].push(`${x(index)},${shown[`${name} ${index}`]}`);
      else if (found[found.length - 1].length) found.push([]);
    }
    return found.filter((points) => points.length);
  }
  const at = (points: string[], index: number) => points.at(index)!.split(",")[0];

  function placeOf(event: PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    return Math.min(Math.max(Math.round(((event.clientX - box.left) / box.width) * last), 0), last);
  }
  function point(place?: number) {
    setActive(place);
    onPoint(place);
  }
  function press(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = placeOf(event);
    setTouched(event.pointerType !== "mouse");
    onStretchChange(undefined);
    point(start.current);
  }
  function move(event: PointerEvent<HTMLElement>) {
    const place = placeOf(event);
    point(place);
    if (start.current !== undefined && place !== start.current) onStretchChange([Math.min(start.current, place), Math.max(start.current, place)]);
  }
  function key(event: KeyboardEvent) {
    const from = active ?? last;
    if (event.key === "Escape") {
      onStretchChange(undefined);
      start.current = undefined;
    }
    const next = { ArrowRight: from + 1, ArrowUp: from + 1, ArrowLeft: from - 1, ArrowDown: from - 1, Home: 0, End: last }[event.key];
    slider.onKeyDown(event);
    if (next === undefined) return onPoint(event.key === "Escape" ? undefined : active);
    const place = Math.min(Math.max(next, 0), last);
    onPoint(place);
    if (!event.shiftKey) return onStretchChange(undefined);
    // Shift keeps the day where it was pressed first.
    const anchor = stretch ? (stretch[0] === from ? stretch[1] : stretch[0]) : from;
    onStretchChange([Math.min(anchor, place), Math.max(anchor, place)]);
  }

  // A finger leaves its day chosen, so there has to be a way back.
  const isChosen = Boolean(stretch) || (touched && active !== undefined);
  const spot = (place: number) => (last === 0 ? 100 : (place / last) * 100);
  // The first day, the last day and two between them, always with the same step.
  const names = [...new Set([0, 1, 2, 3].map((part) => Math.round((part * last) / 3)))];

  return (
    <figure className="@container text-xs" style={{ "--before": beforeColor } as CSSProperties}>
      <div className="flex min-h-8 flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
        <span className={cn("flex items-center gap-2", isChosen && "@max-sm:hidden")}>
          <LineMark index={0} />
          Last {rangeName}
        </span>
        <button
          type="button"
          aria-pressed={compare}
          onClick={() => onCompareChange(!compare)}
          className={cn(
            "-mx-2 flex h-8 cursor-pointer items-center gap-2 rounded-(--radius-button) px-2 outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2",
            "[&_line]:[stroke:var(--before)]",
            !compare && "line-through [&>svg]:opacity-30",
          )}
        >
          <LineMark index={2} />
          {rangeName} before
        </button>
        {isChosen ? (
          <button
            type="button"
            onClick={(event) => {
              // This button goes away, so the keyboard continues at the chart.
              event.currentTarget.closest("figure")?.querySelector<HTMLElement>("[role=slider]")?.focus({ preventScroll: true });
              onStretchChange(undefined);
              point(undefined);
            }}
            className="ml-auto h-8 cursor-pointer rounded-(--radius-button) px-2 text-foreground outline-ring transition-colors hover:bg-accent focus-visible:outline-2"
          >
            Show all days
          </button>
        ) : (
          <span className="ml-auto hidden @lg:block">Drag over days to add them up</span>
        )}
      </div>
      <div className="mt-4 flex h-56 gap-3 @2xl:h-64">
        <div aria-hidden="true" className="flex flex-col-reverse justify-between text-right text-muted-foreground tabular-nums">
          {writeTicks(ticks, locale, format).map((tick, index) => (
            <span key={ticks[index]} className="flex h-0 items-center justify-end">
              {tick}
            </span>
          ))}
        </div>
        <div
          {...slider}
          {...(stretch && { "aria-valuetext": `${writeDay(stretch[0])} to ${writeDay(stretch[1])}` })}
          onKeyDown={key}
          onPointerDown={press}
          onPointerMove={move}
          onPointerUp={() => (start.current = undefined)}
          onPointerCancel={() => {
            start.current = undefined;
            point(undefined);
          }}
          onPointerLeave={(event) => {
            slider.onPointerLeave(event);
            if (event.pointerType === "mouse") onPoint(undefined);
          }}
          onFocus={(event) => {
            slider.onFocus(event);
            if (event.currentTarget.matches(":focus-visible")) onPoint(active ?? last);
          }}
          onBlur={() => {
            slider.onBlur();
            onPoint(undefined);
          }}
          className="relative min-w-0 flex-1 cursor-crosshair touch-pan-y rounded-sm outline-ring select-none focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          {ticks.map((tick) => (
            <span key={tick} className={cn("absolute inset-x-0 h-px", tick === 0 && bottom < 0 ? "bg-foreground/40" : "bg-border")} style={{ top: `${height(tick)}%` }} />
          ))}
          <div className="absolute -inset-y-1 -right-1 -left-px overflow-hidden" aria-hidden="true">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-y-1 left-px h-[calc(100%-0.5rem)] w-[calc(100%-5px)] overflow-visible" fill="none">
              {bottom <= 0 &&
                lines("now", now).map((points) => (
                  <polygon key={points[0]} points={`${at(points, 0)},${shown.floor} ${points.join(" ")} ${at(points, -1)},${shown.floor}`} className="fill-chart-1/8" />
                ))}
              {(["before", "now"] as const).flatMap((name) =>
                lines(name, name === "now" ? now : before).map((points, index) => (
                  <polyline
                    key={`${name} ${index}`}
                    // A day with no neighbors is a dot: a line with no length and round ends.
                    points={(points.length === 1 ? [points[0], points[0]] : points).join(" ")}
                    strokeWidth={points.length === 1 ? 6 : name === "now" ? 2.5 : 2}
                    strokeDasharray={name === "before" && points.length > 1 ? seriesLine(2).dash : undefined}
                    strokeLinecap={name === "now" || points.length === 1 ? "round" : "butt"}
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                    className={name === "now" ? seriesLine(0).tone : "[stroke:var(--before)]"}
                    opacity={name === "now" ? 1 : shown.compare}
                  />
                )),
              )}
            </svg>
          </div>
          {seen.length === 0 && <p className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">No numbers in these days</p>}
          {stretch ? (
            <>
              {/* The other days step back. */}
              <span className="absolute -inset-y-1 left-0 bg-card/75" style={{ width: `${spot(stretch[0])}%` }} />
              <span className="absolute -inset-y-1 right-0 bg-card/75" style={{ left: `${spot(stretch[1])}%` }} />
              {stretch.map((place, index) => (
                <span key={index} className="absolute inset-y-0 w-px bg-foreground/60" style={{ left: `${spot(place)}%` }} />
              ))}
            </>
          ) : (
            active !== undefined && (
              <>
                <span className="absolute inset-y-0 w-px bg-foreground/40" style={{ left: `${spot(active)}%` }} />
                {compare && isNumber(before[ago(active)]) && (
                  <span className="absolute size-2 -translate-1/2 rounded-full border-2 border-(--before) bg-card" style={{ left: `${spot(active)}%`, top: `${height(before[ago(active)]!)}%` }} />
                )}
                {isNumber(now[ago(active)]) && (
                  <span className="absolute size-2.5 -translate-1/2 rounded-full bg-chart-1 ring-2 ring-card" style={{ left: `${spot(active)}%`, top: `${height(now[ago(active)]!)}%` }} />
                )}
              </>
            )
          )}
          <div aria-hidden="true" className="absolute inset-x-0 top-full h-0 text-muted-foreground">
            {names.map((place) => (
              <span
                key={place}
                className="absolute top-3 whitespace-nowrap"
                // The names at the ends stay inside.
                style={{ left: `${spot(place)}%`, transform: `translateX(-${spot(place) === 0 ? 0 : spot(place) === 100 ? 100 : 50}%)` }}
              >
                {writeDay(place)}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="h-8" />
      <ChartTable
        caption={`${label} by day`}
        head={["Day", `Last ${rangeName}`, `${rangeName} before`]}
        rows={Array.from({ length: range }, (_, place) => [writeDay(place), write(now[ago(place)] ?? null), write(before[ago(place)] ?? null)])}
      />
    </figure>
  );
}
