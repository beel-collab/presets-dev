"use client";

import type { ComponentProps, PointerEvent } from "react";
import { getTicks, writeTicks } from "@/components/presets/chart-math";
import { ChartTable, ChartTip, useScrub, useTween } from "@/components/presets/chart-parts";
import { textWidth, useSize } from "@/components/presets/chart-scale";
import { cn } from "@/lib/utils";

export interface HistogramRange {
  from: number;
  to: number;
  count: number;
}

export interface HistogramProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "Rent of two-room homes". Screen readers say it. */
  label: string;
  /** Every single number, and the chart counts them. Or ranges your server has counted, all of the same width, lowest first. */
  data: number[] | HistogramRange[];
  /** What the scale measures, what is counted, and the word for the middle value. */
  names: { value: string; count: string; middle?: string };
  /** One value to find in the crowd, such as the rent somebody pays. */
  mark?: { value: number; label: string };
  /** The width of a range. Without it, the chart picks a round one. */
  step?: number;
  /** Counts everything from here on in one last range, so a few very large numbers do not squeeze the rest. */
  upTo?: number;
  /** Shows the value in the middle: half are lower, half are higher. */
  middle?: boolean;
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

const clean = (number: number) => Number(number.toPrecision(12));

/** Counts the numbers in ranges of the same width that start at round numbers. */
function countRanges(values: number[], reach: number[], step?: number, upTo?: number): HistogramRange[] {
  const low = Math.min(...values, ...reach);
  const high = Math.max(...values, ...reach);
  const top = upTo !== undefined && high > upTo ? upTo : high;
  const parts = Math.min(Math.max(Math.ceil(2 * Math.cbrt(values.length)), 5), 24);
  const ticks = getTicks(low, top, parts);
  const size = step ?? clean(ticks[1] - ticks[0]);
  const first = Math.floor(clean(low / size));
  // The highest number needs a range of its own when it stands right on an edge.
  const last = top === upTo ? Math.ceil(clean(top / size)) : Math.floor(clean(top / size)) + 1;
  const ranges = Array.from({ length: last - first + Number(top === upTo && high > top) }, (_, index) => ({ from: clean((first + index) * size), to: clean((first + index + 1) * size), count: 0 }));
  for (const value of values) ranges[Math.min(Math.max(Math.floor(clean(value / size)) - first, 0), ranges.length - 1)].count++;
  return ranges;
}

export function Histogram({ label, data, names, mark, step, upTo, middle = true, format, locale = "en-US", className, ...props }: HistogramProps) {
  const { width, ref } = useSize({ width: 640, height: 240 });
  const values = data.flatMap((item) => (typeof item === "number" ? item : []));
  const given = data.flatMap((item) => (typeof item === "number" ? [] : item));
  const ranges = values.length ? countRanges(values, mark ? [mark.value] : [], step, upTo) : given;
  const total = ranges.reduce((sum, { count }) => sum + count, 0);
  const top = getTicks(0, Math.max(...ranges.map(({ count }) => count), 1)).filter(Number.isInteger);
  const highest = top[top.length - 1];
  const now = useTween(Object.fromEntries([...ranges.map(({ from, count }) => [from, count] as const), ["top", highest]]));

  const write = new Intl.NumberFormat(locale, format).format;
  const count = new Intl.NumberFormat(locale).format;
  const share = new Intl.NumberFormat(locale, { style: "percent" }).format;
  const open = values.length > 0 && upTo !== undefined && ranges[ranges.length - 1].from >= upTo;
  const whole = values.length > 0 && values.every(Number.isInteger);
  /** The words for a range. With whole numbers it ends before the next one starts, so nobody has to guess where 30 belongs. */
  function read({ from, to }: HistogramRange) {
    if (open && from === ranges[ranges.length - 1].from) return `${write(from)} or more`;
    if (whole && Number.isInteger(from) && Number.isInteger(to)) return to - from === 1 ? write(from) : `${write(from)} to ${write(to - 1)}`;
    return `${write(from)} to ${write(to)}`;
  }

  const { active, setActive, slider } = useScrub({
    label,
    count: ranges.length,
    start: Math.max(ranges.findIndex(({ from, to }) => mark && mark.value >= from && mark.value < to), 0),
    describe: (index) => (ranges[index] ? `${read(ranges[index])}: ${count(ranges[index].count)} ${names.count}, ${share(ranges[index].count / total)}` : ""),
  });

  if (total === 0) {
    return (
      <figure data-slot="histogram" className={cn("grid h-72 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        No numbers yet
      </figure>
    );
  }

  const [start, end] = [ranges[0].from, ranges[ranges.length - 1].to];
  const place = (value: number) => Math.min(Math.max((value - start) / (end - start), 0), 1);
  /** How many are lower. When only the ranges are known, it takes them as evenly filled. */
  const below = (value: number) => (values.length ? values.filter((other) => other < value).length : ranges.reduce((sum, { from, to, count }) => sum + count * Math.min(Math.max((value - from) / (to - from), 0), 1), 0));
  function findMiddle() {
    if (values.length) {
      const sorted = values.toSorted((a, b) => a - b);
      return (sorted[Math.floor((sorted.length - 1) / 2)] + sorted[Math.ceil((sorted.length - 1) / 2)]) / 2;
    }
    const at = ranges.findIndex(({ to }) => below(to) >= total / 2);
    // Only a guess inside its range, so it is rounded to a tenth of the width.
    const tenth = (ranges[at].to - ranges[at].from) / 10;
    return clean(ranges[at].from + Math.round(((total / 2 - below(ranges[at].from)) / ranges[at].count) * 10) * tenth);
  }

  const flags = [
    ...(mark ? [{ value: mark.value, name: mark.label, note: `higher than ${share(Math.floor((below(mark.value) / total) * 100) / 100)}`, strong: true }] : []),
    ...(middle ? [{ value: findMiddle(), name: names.middle ?? "Middle", note: "", strong: false }] : []),
  ];
  const home = mark && ranges.findIndex(({ from, to }, index) => mark.value >= from && (mark.value < to || index === ranges.length - 1));
  const edges = open ? ranges.map(({ from }) => from) : [...ranges.map(({ from }) => from), end];
  const words = writeTicks(edges, locale, format).map((word, index) => (open && index === edges.length - 1 ? `${word}+` : word));
  // As many names as fit, always at the same distance and at round numbers.
  const widest = Math.max(...words.map(textWidth));
  const least = (widest + 14) / (width / ranges.length);
  const every = [1, 2, 4, 5, 10, 20].find((size) => size >= least) ?? 50;
  // The last name would move inward, too close to the one before it. It is only there when every range has its name.
  const endFits = open || (every === 1 && width / ranges.length >= widest * 1.5 + 8);
  const named = words.map((_, index) => (open && index === words.length - 1) || ((endFits || index < words.length - 1) && Math.round(edges[index] / (ranges[0].to - start)) % every === 0 && (!open || words.length - 0.5 - index >= least)));
  const shown = active === undefined ? undefined : ranges[active];
  const center = active === undefined ? 0 : ((active + 0.5) / ranges.length) * 100;

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    setActive(Math.min(Math.max(Math.floor(((event.clientX - box.left) / box.width) * ranges.length), 0), ranges.length - 1));
  }

  return (
    <figure data-slot="histogram" className={cn("relative flex h-72 w-full flex-col text-xs", className)} {...props}>
      <div className="flex min-h-0 flex-1 gap-3" style={{ paddingTop: flags.length * 22 + 8 }}>
        <div aria-hidden="true" className="grid text-right text-muted-foreground tabular-nums">
          {top.map((tick) => (
            <span key={tick} className="relative flex h-0 items-center justify-end [grid-area:1/1]" style={{ top: `${100 - (tick / highest) * 100}%` }}>
              {count(tick)}
            </span>
          ))}
        </div>
        <div
          {...slider}
          ref={ref}
          onPointerDown={point}
          onPointerMove={point}
          className="relative min-w-0 flex-1 touch-pan-y outline-ring select-none [container-type:size] focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          {top.map((tick) => (
            <span key={tick} className={cn("absolute inset-x-0 h-px", tick === 0 ? "bg-foreground/30" : "bg-border")} style={{ top: `${100 - (tick / highest) * 100}%` }} />
          ))}
          {ranges.map(({ from, count: amount }, index) => (
            <span
              key={from}
              className={cn(
                "absolute bottom-0 rounded-t-[4px] bg-chart-1 transition-opacity duration-150 motion-reduce:transition-none",
                // With a marked value its range is the one to see. Pointing at another one brings that forward.
                (active === undefined ? home !== undefined && home !== index : active !== index) && "opacity-40",
              )}
              style={{
                left: `calc(${(index / ranges.length) * 100}% + 1px)`,
                width: `calc(${100 / ranges.length}% - 2px)`,
                height: `${(now[from] / now.top) * 100}%`,
                // Even a single one can be seen.
                minHeight: amount > 0 ? 2 : 0,
              }}
            />
          ))}
          {flags.map(({ value, name, note, strong }, index) => {
            const at = (place(value) * 100).toFixed(2);
            // The middle keeps to its own side of the marked value, so no line goes through its name.
            const before = strong || !mark ? place(value) > 0.5 : value < mark.value;
            return (
              <div key={name} aria-hidden="true" className="pointer-events-none">
                <span className={cn("absolute bottom-0 border-s", strong ? "border-s-2 border-foreground" : "border-dashed border-foreground/60")} style={{ left: `${at}%`, top: -(flags.length - index) * 22 + 17, marginInlineStart: strong ? -1 : 0 }} />
                <span
                  className="absolute left-0 flex h-5 items-center gap-1.5 pe-1 whitespace-nowrap"
                  // Never outside the chart.
                  style={{ top: -(flags.length - index) * 22 - 4, transform: `translate(clamp(0px, ${at}cqw ${before ? "- 100% - 4px" : "+ 6px"}, 100cqw - 100%))` }}
                >
                  <span className={strong ? "text-sm font-semibold" : "text-muted-foreground"}>{name}</span>
                  <span className={cn("tabular-nums", strong ? "text-sm font-semibold" : "font-medium")}>{write(value)}</span>
                  {note && <span className="text-muted-foreground">{note}</span>}
                </span>
              </div>
            );
          })}
          {shown && (
            <ChartTip
              title={read(shown)}
              rows={[{ value: count(shown.count), name: names.count }]}
              note={`${share(shown.count / total)} of all`}
              transform={`translate(clamp(0px, ${center.toFixed(2)}cqw ${center > 50 ? "- 100% -" : "+"} ${(width / ranges.length / 2 + 8).toFixed(1)}px, 100cqw - 100%), 8px)`}
            />
          )}
          <div aria-hidden="true" className="absolute inset-x-0 top-full text-muted-foreground tabular-nums">
            {words.map((word, index) => {
              if (!named[index]) return null;
              const last = open && index === words.length - 1;
              const at = ((index + (last ? 0.5 : 0)) / ranges.length) * 100;
              return (
                <span key={word} className={cn("absolute top-2.5 whitespace-nowrap", at > 96 ? "-translate-x-full" : "-translate-x-1/2")} style={{ left: at > 96 ? "100%" : `${at}%` }}>
                  {word}
                </span>
              );
            })}
          </div>
        </div>
      </div>
      <p aria-hidden="true" className="shrink-0 pt-7 text-end text-muted-foreground">
        {names.value}
      </p>
      <ChartTable caption={label} head={[names.value, names.count, "Share"]} rows={ranges.map((range) => [read(range), count(range.count), share(range.count / total)])} />
      {flags.length > 0 && <p className="sr-only">{flags.map(({ value, name, note }) => `${name} ${write(value)}${note && `, ${note}`}`).join(". ")}</p>}
    </figure>
  );
}
