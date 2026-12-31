"use client";

import { type ComponentProps, type PointerEvent, useId, useMemo, useRef, useState } from "react";
import { getTimeMarks, writeTime } from "@/components/presets/candlestick-chart-math";
import { getTicks, smallestStep, writeTicks } from "@/components/presets/chart-math";
import { ChartTable, ChartTip, useScrub, useTween } from "@/components/presets/chart-parts";
import { textWidth, useSize } from "@/components/presets/chart-scale";
import { ChartWindow, type View } from "@/components/presets/chart-window";
import { cn } from "@/lib/utils";

export interface BrushChartPoint {
  /** A day such as "2026-12-21", or a moment such as "2026-12-21T15:40". It is shown as it is, in no other time zone. */
  time: string;
  /** Use null when there is no number. The line stops there. */
  value: number | null;
}

const words = { all: "Show all", empty: "No numbers yet", none: "No number", time: "Time", value: "Value", average: "Thick line: average of 7 days", first: "First moment to show", last: "Last moment to show" };

export interface BrushChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "Active users by day". Screen readers say it. */
  label: string;
  /** The moments, oldest first, with the same step between them. */
  data: BrushChartPoint[];
  /** How many moments are shown at first, counted from the newest one. */
  show?: number;
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  /** Your own words, such as for another language. */
  names?: Partial<typeof words>;
}

/** The points of the line, with a new line after each missing number. */
function getLines(data: { x: number; value: number | null }[], y: (value: number) => number) {
  const lines: string[][] = [[]];
  for (const { x, value } of data) {
    if (value !== null) lines[lines.length - 1].push(`${x.toFixed(3)},${y(value).toFixed(2)}`);
    else if (lines[lines.length - 1].length) lines.push([]);
  }
  return lines.filter((points) => points.length);
}

const at = (point: string) => point.split(",")[0];

/** The whole time in at most 110 averages. Every single day would only be noise in a strip this low. */
function getOverview(data: BrushChartPoint[]) {
  const size = Math.ceil(data.length / 110);
  const averages = Array.from({ length: Math.ceil(data.length / size) }, (_, index) => {
    const known = data.slice(index * size, (index + 1) * size).flatMap(({ value }) => value ?? []);
    return known.length ? known.reduce((sum, value) => sum + value, 0) / known.length : null;
  });
  const [low, high] = [Math.min(0, ...averages.map(Number)), Math.max(0, ...averages.map(Number))];
  return getLines(averages.map((value, index) => ({ x: (index / Math.max(averages.length - 1, 1)) * 100, value })), (value) => 100 - ((value - low) / (high - low || 1)) * 100);
}

export function BrushChart({ label, data, show = 90, format, locale = "en-US", names, className, ...props }: BrushChartProps) {
  const text = { ...words, ...names };
  const last = Math.max(data.length - 1, 0);
  const smallest = Math.min(4, last);
  const [chosen, setChosen] = useState<View>();
  const [held, setHeld] = useState(false);
  const plot = useRef<HTMLDivElement>(null);
  const fade = useId();
  const { width, ref } = useSize({ width: 720, height: 32 });

  const to = Math.min(chosen?.[1] ?? last, last);
  const from = Math.max(Math.min(chosen?.[0] ?? last - Math.max(show - 1, smallest), to - smallest), 0);
  const view: View = [from, to];
  const [first, end] = [Math.ceil(from), Math.floor(to)];

  const write = new Intl.NumberFormat(locale, format).format;
  const read = ({ value }: BrushChartPoint) => (value === null ? text.none : write(value));
  const when = (index: number) => (data[index] ? writeTime(data[index], "one", locale, String) : "");
  const seen = data.slice(first, end + 1).map(({ value }) => value ?? 0);
  const ticks = getTicks(Math.min(0, ...seen), Math.max(0, ...seen), 4, smallestStep(locale, format));
  // The window follows the finger. The scale glides, so a new peak does not make the line jump.
  const scale = useTween({ low: ticks[0], high: ticks[ticks.length - 1] }, 250);
  const place = useTween({ from, to }, held ? 0 : 250);
  const [start, stop] = held ? view : [place.from, place.to];

  const { active, setActive, slider } = useScrub({ label, count: end - first + 1, start: end - first, describe: (index) => (data[first + index] ? `${when(first + index)}: ${read(data[first + index])}` : "") });
  const overview = useMemo(() => getOverview(data), [data]);
  // Hundreds of rows, so they are not made again on every step of a drag.
  const table = useMemo(() => {
    const { none, time, value } = { ...words, ...names };
    const write = new Intl.NumberFormat(locale, format).format;
    return <ChartTable caption={label} head={[time, value]} rows={data.map((point) => [writeTime(point, "one", locale, String), point.value === null ? none : write(point.value)])} />;
  }, [data, format, label, locale, names]);

  if (!data.some(({ value }) => value !== null)) {
    return (
      <figure data-slot="brush-chart" className={cn("grid h-80 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        {text.empty}
      </figure>
    );
  }

  const x = (index: number) => (last === 0 ? 50 : ((index - start) / (stop - start || 1)) * 100);
  const y = (value: number) => 100 - ((value - scale.low) / (scale.high - scale.low)) * 100;
  // Only what can be seen is drawn, with one moment more on each side.
  const drawn = Math.max(Math.floor(start) - 1, 0);
  const lines = getLines(data.slice(drawn, Math.ceil(stop) + 2).map(({ value }, index) => ({ x: x(drawn + index), value })), y);
  // Days that stand too close together become one scribble, so then a line with the average of the week stands out.
  const isDense = data[0].time.length === 10 && width / (stop - start || 1) < 7;
  const week = (index: number) => {
    // Near an end the seven days stay seven, or a few quiet days would bend the line there.
    const first = Math.max(Math.min(index - 3, data.length - 7), 0);
    const known = data.slice(first, first + 7).flatMap(({ value }) => value ?? []);
    return data[index].value === null ? null : known.reduce((sum, value) => sum + value, 0) / known.length;
  };
  const strong = isDense ? getLines(data.slice(drawn, Math.ceil(stop) + 2).map((_, index) => ({ x: x(drawn + index), value: week(drawn + index) })), y) : lines;
  const marks = [44, 64]
    .map((each) => getTimeMarks(data, start, stop, Math.floor(width / each), locale))
    .find((list, at) => at === 1 || list.every(({ index, name }, place) => place === 0 || ((x(index) - x(list[place - 1].index)) / 100) * width > textWidth(name) + 12))!;
  const shown = active === undefined ? undefined : first + active;
  const day = (index: number, year = true) => new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: year ? "numeric" : undefined, timeZone: "UTC" }).format(new Date(`${data[index].time.slice(0, 10)}T00:00Z`));

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const index = Math.round(from + ((event.clientX - box.left) / box.width) * (to - from));
    setActive(Math.min(Math.max(index, first), end) - first);
  }

  // The names and the strip start where the drawing starts. For that they repeat the scale without showing it.
  const side = (
    <div aria-hidden="true" className="invisible grid h-0 text-end tabular-nums">
      {writeTicks(ticks, locale, format).map((tick) => (
        <span key={tick} className="h-0">
          {tick}
        </span>
      ))}
    </div>
  );

  return (
    <figure data-slot="brush-chart" className={cn("relative flex h-80 w-full flex-col text-xs", className)} {...props}>
      <div className="mb-2 flex min-h-8 items-center justify-between gap-3 text-sm">
        <div>
          <p className="font-medium tabular-nums">
            {day(Math.round(from), data[Math.round(from)].time.slice(0, 4) !== data[Math.round(to)].time.slice(0, 4))} – {day(Math.round(to))}
          </p>
          {isDense && <p className="mt-0.5 text-xs text-muted-foreground">{text.average}</p>}
        </div>
        {end - first < last && (
          <button
            type="button"
            onClick={() => {
              setChosen([0, last]);
              // This button goes away, so the keyboard continues at the chart.
              plot.current?.focus({ preventScroll: true });
            }}
            className="h-8 shrink-0 cursor-pointer rounded-(--radius-button) bg-secondary px-3 font-medium text-secondary-foreground outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {text.all}
          </button>
        )}
      </div>
      <div className="flex min-h-0 flex-1 gap-3 pt-2">
        <div aria-hidden="true" className="grid text-end text-muted-foreground tabular-nums">
          {writeTicks(ticks, locale, format).map((tick, index) => (
            <span key={ticks[index]} className="relative flex h-0 items-center justify-end [grid-area:1/1]" style={{ top: `${y(ticks[index])}%` }}>
              {tick}
            </span>
          ))}
        </div>
        <div
          {...slider}
          ref={plot}
          onPointerDown={point}
          onPointerMove={point}
          className="relative min-w-0 flex-1 cursor-crosshair touch-pan-y rounded-sm outline-ring select-none [container-type:size] focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <div className="absolute inset-0 -my-1 overflow-hidden py-1" aria-hidden="true">
            <div className="relative size-full">
              {ticks.map((tick) => (
                <span key={tick} className="absolute inset-x-0 h-px bg-border" style={{ top: `${y(tick)}%` }} />
              ))}
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" fill="none">
                <linearGradient id={fade} x2="0" y2="100" gradientUnits="userSpaceOnUse" className="text-chart-1">
                  <stop stopColor="currentColor" stopOpacity="0.3" />
                  <stop offset="1" stopColor="currentColor" stopOpacity="0.04" />
                </linearGradient>
                {strong.map((points) => (
                  <polygon key={points[0]} points={`${at(points[0])},${y(0)} ${points.join(" ")} ${at(points[points.length - 1])},${y(0)}`} fill={`url(#${fade})`} />
                ))}
                {isDense && lines.map((points) => <polyline key={points[0]} points={points.join(" ")} vectorEffect="non-scaling-stroke" className="stroke-chart-1/35" />)}
                {strong.map((points) => (
                  <polyline
                    key={points[0]}
                    // A number with no neighbors is a dot: a line with no length and round ends.
                    points={points.length === 1 ? `${points[0]} ${points[0]}` : points.join(" ")}
                    strokeWidth={points.length === 1 ? 6 : stop - start > 250 && !isDense ? 1.25 : 2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                    className="stroke-chart-1"
                  />
                ))}
              </svg>
            </div>
          </div>
          {shown !== undefined && data[shown] && (
            <>
              <span className="absolute inset-y-0 w-px bg-foreground/40" style={{ left: `${x(shown)}%` }} />
              {data[shown].value !== null && <span className="absolute size-2.5 -translate-1/2 rounded-full bg-chart-1 ring-2 ring-background" style={{ left: `${x(shown)}%`, top: `${y(data[shown].value)}%` }} />}
              <ChartTip title={when(shown)} rows={[{ value: read(data[shown]) }]} transform={`translate(calc(${x(shown)}cqw ${x(shown) > 50 ? "- 100% - 12px" : "+ 12px"}), 0)`} />
            </>
          )}
        </div>
      </div>
      <div aria-hidden="true" className="flex h-8 shrink-0 gap-3 text-muted-foreground">
        {side}
        <div ref={ref} className="relative flex-1">
          {marks.map(({ index, name }) => {
            // Names near the sides slide inward, so they never stick out.
            const shift = x(index) < 8 ? x(index) * 6.25 : x(index) > 92 ? 100 - (100 - x(index)) * 6.25 : 50;
            return (
              <span key={index} className="absolute top-3 whitespace-nowrap" style={{ left: `${x(index)}%`, transform: `translateX(-${shift}%)` }}>
                {name}
              </span>
            );
          })}
        </div>
      </div>
      {last > 4 && (
        <div className="mt-2 flex shrink-0 gap-3">
          {side}
          <ChartWindow
            max={last}
            view={view}
            smallest={smallest}
            names={[text.first, text.last]}
            read={when}
            onViewChange={(next, moving) => {
              setChosen(next);
              setHeld(moving);
            }}
            className="h-12 bg-muted"
          >
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-x-0 top-1.5 h-[calc(100%-0.375rem)] w-full" fill="none" aria-hidden="true">
              {overview.map((points) => (
                <g key={points[0]}>
                  <polygon points={`${at(points[0])},100 ${points.join(" ")} ${at(points[points.length - 1])},100`} className="fill-chart-1/20" />
                  <polyline points={points.join(" ")} strokeWidth="1.5" vectorEffect="non-scaling-stroke" className="stroke-chart-1" />
                </g>
              ))}
            </svg>
            <span className="absolute inset-y-0 left-0 bg-muted/45" style={{ width: `${(from / last) * 100}%` }} />
            <span className="absolute inset-y-0 right-0 bg-muted/45" style={{ width: `${100 - (to / last) * 100}%` }} />
          </ChartWindow>
        </div>
      )}
      {last > 4 && (
        <div aria-hidden="true" className="flex h-6 shrink-0 gap-3 text-muted-foreground">
          {side}
          <div className="flex flex-1 items-end justify-between gap-3 whitespace-nowrap">
            <span>{day(0)}</span>
            <span>{day(last)}</span>
          </div>
        </div>
      )}
      {table}
    </figure>
  );
}
