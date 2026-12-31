"use client";

import { type ComponentProps, useMemo, useState } from "react";
import { Badge } from "@/components/presets/badge";
import { getTimeMarks, writeTime } from "@/components/presets/candlestick-chart-math";
import { ChartTable } from "@/components/presets/chart-parts";
import { textWidth, useSize } from "@/components/presets/chart-scale";
import { ChartWindow, type View } from "@/components/presets/chart-window";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { cn } from "@/lib/utils";

export interface ChartRangeDay {
  /** The day, such as "2026-12-21". */
  time: string;
  /** Use null when there is no number. */
  value: number | null;
}

/** The first and the last day, both included. */
export interface ChartRange {
  from: string;
  to: string;
}

const words = {
  days: (count: number) => `${count} days`,
  choices: "Time",
  first: "First day",
  last: "Last day",
  before: "Before",
  than: (count: number) => `vs the ${count} days before`,
  up: "Up",
  down: "Down",
  same: "No change",
  alone: "No earlier days to compare with",
  empty: "No numbers yet",
  none: "No number",
  time: "Day",
  value: "Value",
};

export interface ChartRangePickerProps extends Omit<ComponentProps<"figure">, "children" | "defaultValue"> {
  /** What the chart shows, such as "Revenue by day". Screen readers say it. */
  label: string;
  /** One number for each day, oldest first, without missing days. */
  data: ChartRangeDay[];
  /** The chosen days, when you keep them yourself. */
  value?: ChartRange;
  /** Runs when people let go of the window, press a key or press a choice. */
  onValueChange?: (range: ChartRange) => void;
  /** The number of days in each choice. The first drawing shows the one in defaultDays. */
  choices?: number[];
  defaultDays?: number;
  /** Adds the days up, or takes their average. */
  by?: "sum" | "average";
  /** Shows a fall in green and a rise in red, for numbers such as refunds or errors. */
  lessIsBetter?: boolean;
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  /** Your own words, such as for another language. */
  names?: Partial<typeof words>;
}

function add(days: ChartRangeDay[], by: "sum" | "average") {
  const known = days.flatMap(({ value }) => value ?? []);
  const sum = known.reduce((total, value) => total + value, 0);
  return by === "sum" ? sum : sum / (known.length || 1);
}

export function ChartRangePicker({ label, data, value, onValueChange, choices = [7, 30, 90], defaultDays = 30, by = "sum", lessIsBetter = false, format, locale = "en-US", names, className, ...props }: ChartRangePickerProps) {
  const text = { ...words, ...names };
  const count = data.length;
  const smallest = Math.min(3, count);
  const [inner, setInner] = useState<View>();
  // While people drag, the window follows the finger and not the value from outside.
  const [moving, setMoving] = useState<{ view: View; held: boolean }>();
  const { width, ref } = useSize({ width: 720, height: 144 });

  // The window stands between days: [0, 1] is the first day alone.
  function findView(): View {
    if (!value) return inner ?? [count - defaultDays, count];
    const from = data.findIndex(({ time }) => time >= value.from);
    return [from < 0 ? count : from, data.findLastIndex(({ time }) => time <= value.to) + 1];
  }
  const wanted = moving?.view ?? findView();
  const to = Math.min(Math.max(wanted[1], smallest), count);
  const view: View = [Math.max(Math.min(wanted[0], to - smallest), 0), to];
  const size = Math.round(view[1] - view[0]);
  const from = Math.round(view[0]);

  const glide = !moving && "transition-[clip-path,left] duration-250 ease-out motion-reduce:transition-none";

  function choose([first, end]: View) {
    setMoving(undefined);
    setInner([first, end]);
    onValueChange?.({ from: data[first].time, to: data[end - 1].time });
  }

  // Hundreds of rows, so they are not made again on every step of a drag.
  const table = useMemo(() => {
    const { none, time, value: amount } = { ...words, ...names };
    const write = new Intl.NumberFormat(locale, format).format;
    return <ChartTable caption={label} head={[time, amount]} rows={data.map((point) => [writeTime(point, "one", locale, String), point.value === null ? none : write(point.value)])} />;
  }, [data, format, label, locale, names]);

  if (!data.some(({ value: number }) => number !== null)) {
    return (
      <figure data-slot="chart-range-picker" className={cn("grid h-60 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        {text.empty}
      </figure>
    );
  }

  const day = (index: number, year = true) => new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: year ? "numeric" : undefined, timeZone: "UTC" }).format(new Date(`${data[index].time}T00:00Z`));
  const total = add(data.slice(from, from + size), by);
  const before = from >= size ? add(data.slice(from - size, from), by) : 0;
  const change = before > 0 ? total / before - 1 : undefined;
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 }).format(Math.abs(change ?? 0));
  const changed = /[1-9]/.test(percent);

  // Days that are too thin to be seen apart become one bar for each week, or for four weeks. A bar is the average of its days.
  const group = [1, 7, 28].find((days) => (width / count) * days > 3.5) ?? 28;
  const groups = Array.from({ length: Math.ceil(count / group) }, (_, index) => {
    const [first, end] = [Math.max(count - (index + 1) * group, 0), count - index * group];
    return { first, days: end - first, value: Math.max(add(data.slice(first, end), "average"), 0) };
  });
  const highest = Math.max(...groups.map(({ value: number }) => number)) || 1;
  const bars = groups.map(({ first, days, value: number }) => (number ? `M${first + days * 0.15} 100V${(100 - (number / highest) * 100).toFixed(2)}h${days * 0.7}V100Z` : "")).join("");
  /** The nearest edge of a bar, so no bar has two colors. */
  const edge = (place: number) => (group === 1 ? place : Math.max(count - Math.round((count - place) / group) * group, 0));
  const marks = [44, 64]
    .map((each) => getTimeMarks(data, 0, count - 1, Math.floor(width / each), locale))
    .find((list, at) => at === 1 || list.every(({ index, name }, place) => place === 0 || ((index - list[place - 1].index) / count) * width > textWidth(name) + 12))!;
  // At rest the window stands in the gap between two bars, also when a bar is a whole week. While people drag, it follows the finger.
  const start = Math.min(edge(view[0]), count - group);
  const drawn: View = moving ? view : [start, Math.max(edge(view[1]), start + 1)];
  const early = Math.max(drawn[0] * 2 - drawn[1], 0);
  const layer = (first: number, end: number) => ({ clipPath: `inset(0 ${(100 - (end / count) * 100).toFixed(3)}% 0 ${((first / count) * 100).toFixed(3)}%)` });
  const room = ((drawn[0] - early) / count) * width;

  return (
    <figure data-slot="chart-range-picker" className={cn("relative flex w-full flex-col gap-5", className)} {...props}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <p className="text-3xl leading-tight font-semibold tracking-tight tabular-nums">{new Intl.NumberFormat(locale, format).format(total)}</p>
          <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {change !== undefined && (
              <Badge variant={!changed ? "secondary" : change > 0 !== lessIsBetter ? "green" : "destructive"} className="tabular-nums">
                {changed ? (
                  <>
                    <svg viewBox="0 0 24 24" className={change < 0 ? "rotate-90" : undefined} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M7 17 17 7M8 7h9v9" />
                    </svg>
                    <span className="sr-only">{change > 0 ? text.up : text.down}</span>
                    {percent}
                  </>
                ) : (
                  text.same
                )}
              </Badge>
            )}
            {change === undefined ? text.alone : text.than(size)}
          </p>
        </div>
        {choices.length > 1 && (
          <SegmentedControl
            aria-label={text.choices}
            value={choices.includes(size) && from + size === count ? String(size) : ""}
            onValueChange={(days) => choose([Math.max(count - Number(days), 0), count])}
            options={choices.map((days) => ({ value: String(days), label: text.days(days), disabled: days > count }))}
          />
        )}
      </div>
      {/* The last handle stands half outside its chart, so it ends in line with the rest here. */}
      <div className="pe-1 text-xs">
        <p className="mb-2 text-sm font-medium tabular-nums">
          {day(from, data[from].time.slice(0, 4) !== data[from + size - 1].time.slice(0, 4))} – {day(from + size - 1)}
        </p>
        <div ref={ref} role="group" aria-label={label}>
          <ChartWindow
            max={count}
            view={view}
            drawn={drawn}
            glide={!moving}
            smallest={smallest}
            names={[text.first, text.last]}
            read={(place, end) => writeTime(data[Math.min(Math.max(place - end, 0), count - 1)], "one", locale, String)}
            onViewChange={(next, held) => setMoving({ view: next, held })}
            onViewDone={choose}
            className="h-36"
            // Up here, above the bars, the two ends cover no day.
            thumbClassName="top-3.5! h-5"
          >
            <span className={cn("absolute inset-0 bg-muted", glide)} style={layer(early, drawn[0])} />
            <span className={cn("absolute inset-0 bg-chart-1/10", glide)} style={layer(...drawn)} />
            {[
              { tone: "fill-foreground/20", place: undefined },
              { tone: "fill-[color-mix(in_oklab,var(--chart-1)_45%,var(--muted))]", place: layer(edge(early), start) },
              { tone: "fill-chart-1", place: layer(start, Math.max(edge(view[1]), start + 1)) },
            ].map(({ tone, place }) => (
              <svg key={tone} viewBox={`0 0 ${count} 100`} preserveAspectRatio="none" className={cn("absolute inset-x-0 bottom-0 h-[calc(100%-1.75rem)] w-full", glide)} style={place} aria-hidden="true">
                <path d={bars} className={tone} />
              </svg>
            ))}
            {change !== undefined && room > 52 && (
              <span aria-hidden="true" className={cn("absolute top-1.5 -translate-x-1/2 text-muted-foreground", glide)} style={{ left: `calc(${((early + drawn[0]) / 2 / count) * 100}% - 3px)` }}>
                {text.before}
              </span>
            )}
          </ChartWindow>
        </div>
        <div aria-hidden="true" className="relative h-6 text-muted-foreground">
          {marks.map(({ index, name }) => {
            const place = (index / count) * 100;
            return (
              <span key={index} className="absolute top-2 whitespace-nowrap" style={{ left: `${place}%`, transform: `translateX(-${place < 5 ? place * 10 : place > 95 ? 100 - (100 - place) * 10 : 50}%)` }}>
                {name}
              </span>
            );
          })}
        </div>
      </div>
      {table}
    </figure>
  );
}
