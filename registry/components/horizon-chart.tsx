"use client";

import { type ComponentProps, type KeyboardEvent, type PointerEvent, useMemo } from "react";
import { ChartTable, useScrub } from "@/components/presets/chart-parts";
import { textWidth, useSize } from "@/components/presets/chart-scale";
import { cn } from "@/lib/utils";

export interface HorizonChartRow {
  label: string;
  /** One number for each time. Use null when there is no number. */
  values: (number | null)[];
  /** What is usual here: one number, or one for each time. Without it, it is the median of the row. */
  normal?: number | number[];
}

const words = { below: "Below normal", above: "Above normal", change: "Change from normal", value: "Value", away: "Change", none: "No number", row: "Row", most: "Furthest from normal" };

export interface HorizonChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "Water use by shop". Screen readers say it. */
  label: string;
  /** The names of the times, such as "Dec 4", oldest first. */
  times: string[];
  data: HorizonChartRow[];
  /** Measures the distance from normal in percent of normal, or as a plain amount. */
  by?: "percent" | "amount";
  /** How far from normal each step of color goes, such as 0.1 for 10%. Without it, it follows from the numbers. */
  step?: number;
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  /** Your own words, such as for another language. */
  names?: Partial<typeof words>;
}

const steps = 3;
/** The height of a row, the same as h-8. On small screens it is higher. */
const rowHeight = 32;
const tones = {
  above: ["fill-[color-mix(in_oklab,var(--chart-1)_34%,var(--muted))]", "fill-[color-mix(in_oklab,var(--chart-1)_68%,var(--muted))]", "fill-[color-mix(in_oklab,var(--chart-1)_78%,var(--foreground))]"],
  below: ["fill-[color-mix(in_oklab,var(--chart-2)_36%,var(--muted))]", "fill-[color-mix(in_oklab,var(--chart-2)_74%,var(--muted))]", "fill-[color-mix(in_oklab,var(--chart-2)_72%,var(--foreground))]"],
};
const blocks = [
  ...["bg-[color-mix(in_oklab,var(--chart-2)_72%,var(--foreground))]", "bg-[color-mix(in_oklab,var(--chart-2)_74%,var(--muted))]", "bg-[color-mix(in_oklab,var(--chart-2)_36%,var(--muted))]"],
  ...["bg-[color-mix(in_oklab,var(--chart-1)_34%,var(--muted))]", "bg-[color-mix(in_oklab,var(--chart-1)_68%,var(--muted))]", "bg-[color-mix(in_oklab,var(--chart-1)_78%,var(--foreground))]"],
];

function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length ? (sorted[(sorted.length - 1) >> 1] + sorted[sorted.length >> 1]) / 2 : 0;
}

/** How far each number is from normal. */
export function getDistances({ values, normal }: HorizonChartRow, by: "percent" | "amount") {
  const usual = normal ?? median(values.filter((value) => value !== null));
  return values.map((value, index) => {
    const base = typeof usual === "number" ? usual : usual[index];
    if (value === null || value === undefined || base === undefined || (by === "percent" && base === 0)) return null;
    return by === "percent" ? (value - base) / Math.abs(base) : value - base;
  });
}

/** One layer of one row: the part of the distance that lies in this step. More grows from the ground, less hangs from the top. */
function layer(distances: (number | null)[], sign: 1 | -1, index: number, size: number) {
  let path = "";
  let start: number | undefined;
  const ground = sign === 1 ? 1 : 0;
  distances.forEach((distance, place) => {
    if (distance === null) {
      if (start !== undefined) path += `L${place} ${ground}Z`;
      start = undefined;
      return;
    }
    const part = Math.min(Math.max((distance * sign) / size - index, 0), 1);
    const y = (sign === 1 ? 1 - part : part).toFixed(3);
    if (start === undefined) path += `M${place} ${ground}`;
    start ??= place;
    // The first and the last number of a stretch reach the edge of their place, so a single one can be seen too.
    if (distances[place - 1] === undefined || distances[place - 1] === null) path += `L${place} ${y}`;
    path += `L${place + 0.5} ${y}`;
    if (distances[place + 1] === undefined || distances[place + 1] === null) path += `L${place + 1} ${y}`;
  });
  return start === undefined ? path : `${path}L${distances.length} ${ground}Z`;
}

/** The names under the chart. When many times share a day, such as "Dec 4, 9 PM", it is the day where it starts. */
function getMarks(times: string[], width: number) {
  const days = times.map((time) => time.slice(0, Math.max(time.lastIndexOf(", "), 0)));
  const isDays = days.every(Boolean) && new Set(days).size < times.length;
  const all = times.map((time, index) => ({ index, name: isDays ? days[index] : time })).filter(({ index }) => !isDays || days[index] !== days[index - 1]);
  const last = all.length - 1;
  const least = Math.max(Math.ceil((last * (Math.max(...all.map(({ name }) => textWidth(name))) + 44)) / width), 1);
  // Even steps that begin at the first name and end at the last one, as long as they do not get much too large.
  let step = least;
  while (step < last && last % step) step++;
  if (step > least * 2.5) step = least;
  return all.filter((_, at) => at % step === 0);
}

export function HorizonChart({ label, times, data, by = "percent", step, format, locale = "en-US", names, className, ...props }: HorizonChartProps) {
  const text = { ...words, ...names };
  const { width, ref: measure } = useSize({ width: 600, height: 300 });
  const last = times.length - 1;

  const { rows, size } = useMemo(() => {
    const distances = data.map((row) => getDistances(row, by));
    const sizes = distances.flat().flatMap((distance) => (distance ? [Math.abs(distance)] : [])).sort((a, b) => a - b);
    // One wild number would make all others pale, so the strongest color starts a little below the largest distance.
    const most = sizes[Math.floor((sizes.length - 1) * 0.98)] || 1;
    const power = 10 ** Math.floor(Math.log10(most / steps));
    const used = step ?? ([1, 1.5, 2, 2.5, 3, 4, 5, 7.5].find((size) => size * power >= most / steps) ?? 10) * power;
    return { size: used, rows: distances.map((all) => ({ all, layers: [0, 1, 2].flatMap((index) => [{ tone: tones.above[index], d: layer(all, 1, index, used) }, { tone: tones.below[index], d: layer(all, -1, index, used) }]) })) };
  }, [data, by, step]);

  const writeValue = new Intl.NumberFormat(locale, format).format;
  const writeDistance = new Intl.NumberFormat(locale, { ...(by === "percent" ? { style: "percent", maximumFractionDigits: 0 } : format), signDisplay: "exceptZero" }).format;
  const valueAt = (row: number, time: number) => {
    const value = data[row].values[time];
    return typeof value === "number" ? writeValue(value) : text.none;
  };
  const distanceAt = (row: number, time: number) => {
    const distance = rows[row].all[time];
    return typeof distance === "number" ? writeDistance(distance) : "";
  };

  const count = data.length;
  // The places go down the rows first, so up and down change the row, and left and right the time.
  const { active, setActive, slider } = useScrub({
    label,
    count: Math.max(count * times.length, 1),
    start: Math.max(last * count, 0),
    down: true,
    across: count,
    describe: (index) => {
      const [row, time] = [index % count, Math.floor(index / count)];
      return data[row] && time <= last ? `${data[row].label}, ${times[time]}: ${valueAt(row, time)}${distanceAt(row, time) && `, ${distanceAt(row, time)}`}` : "";
    },
  });

  if (!data.some(({ values }) => values.some((value) => value !== null))) {
    return (
      <figure data-slot="horizon-chart" className={cn("grid h-72 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        No numbers yet
      </figure>
    );
  }

  const time = active === undefined ? last : Math.floor(active / count);
  const row = active === undefined ? undefined : active % count;

  // With a normal of 0, the number and its distance are the same.
  const isSame = by === "amount" && data.every(({ normal }) => normal === 0);

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const [across, down] = [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height];
    const place = (part: number, all: number) => Math.min(Math.max(Math.floor(part * all), 0), all - 1);
    setActive(place(across, times.length) * count + place(down, count));
  }

  function onKeyDown(event: KeyboardEvent) {
    const [now, at] = [row ?? 0, time];
    // At the edge the arrows stay in their row and at their time.
    const isEnd = { ArrowLeft: at === 0, ArrowRight: at === last, ArrowUp: now === 0, ArrowDown: now === count - 1 }[event.key];
    if (isEnd) return event.preventDefault();
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      return setActive((event.key === "Home" ? 0 : last) * count + now);
    }
    slider.onKeyDown(event);
  }

  return (
    <figure data-slot="horizon-chart" className={cn("@container w-full text-xs", className)} {...props}>
      <div aria-hidden="true" className="mb-4 flex flex-wrap items-end @max-md:mb-0 justify-between gap-x-6 gap-y-3">
        <div className="grid w-64 max-w-full grid-cols-2 gap-x-0.5 gap-y-1.5 text-muted-foreground">
          <span>{text.below}</span>
          <span className="text-end">{text.above}</span>
          <span className="col-span-2 flex gap-0.5">
            {blocks.map((tone, index) => (
              <span key={tone} className={cn("flex-1 first:rounded-s-[3px] last:rounded-e-[3px]", tone, index === 3 && "ms-1.5", "h-2")} />
            ))}
          </span>
          <span className="tabular-nums">{writeDistance(-size * steps)}</span>
          <span className="text-end tabular-nums">{writeDistance(size * steps)}</span>
        </div>
        {/* It stands above the numbers that belong to it. */}
        <div className="@max-md:mt-3 @max-md:w-full">
          <p className="flex justify-between gap-4 text-sm @md:justify-end">
            <span className="text-muted-foreground @md:hidden">{text.change}</span>
            <span className="font-medium tabular-nums">{times[time]}</span>
          </p>
          <p className="mt-1.5 flex justify-end gap-3 text-muted-foreground @max-md:hidden">
            {!isSame && <span className="hidden @xl:inline">{text.value}</span>}
            <span className="min-w-12 text-end">{text.away}</span>
          </p>
        </div>
      </div>
      {/* Time always goes from left to right. */}
      <div dir="ltr" className="flex gap-3">
        <div aria-hidden="true" className="hidden max-w-44 shrink-0 @md:block">
          {data.map(({ label: name }, index) => (
            <p key={`${name} ${index}`} className={cn("truncate text-sm transition-colors", row !== undefined && row !== index && "text-muted-foreground")} style={{ lineHeight: `${rowHeight}px` }}>
              {name}
            </p>
          ))}
        </div>
        <div
          {...slider}
          onKeyDown={onKeyDown}
          onPointerDown={point}
          onPointerMove={point}
          className="relative min-w-0 flex-1 cursor-crosshair touch-pan-y rounded-sm outline-ring select-none focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <div ref={measure} aria-hidden="true">
            {rows.map(({ layers }, index) => (
              <div key={index} className="flex h-17 flex-col pt-4 pb-0.5 @md:h-8 @md:pt-0.5">
                {/* On small screens the name and the number stand above the row, so the row gets the full width. */}
                <p className="flex justify-between gap-3 text-sm leading-6 @md:hidden">
                  <span className="truncate">{data[index].label}</span>
                  <span className="font-medium tabular-nums">{distanceAt(index, time) || "–"}</span>
                </p>
                <svg viewBox={`0 0 ${times.length} 1`} preserveAspectRatio="none" className={cn("min-h-0 w-full flex-1 rounded-sm bg-muted", row === index && "outline outline-foreground")}>
                  {layers.map(({ tone, d }, at) => d && <path key={at} d={d} className={tone} />)}
                </svg>
              </div>
            ))}
          </div>
          {active !== undefined && <span className="pointer-events-none absolute inset-y-0 w-px bg-foreground" style={{ left: `${((time + 0.5) / times.length) * 100}%` }} />}
          <div aria-hidden="true" className="absolute inset-x-0 top-full h-0 text-muted-foreground">
            {getMarks(times, width).map(({ name, index }) => {
              const place = ((index + 0.5) / times.length) * 100;
              // Names near the sides slide inward, so they never stick out.
              const shift = place < 8 ? place * 6.25 : place > 92 ? 100 - (100 - place) * 6.25 : 50;
              return (
                <span key={index} className="absolute top-2 whitespace-nowrap" style={{ left: `${place}%`, transform: `translateX(-${shift}%)` }}>
                  {name}
                </span>
              );
            })}
          </div>
        </div>
        <div aria-hidden="true" className="hidden shrink-0 text-end tabular-nums @md:block">
          {data.map(({ label: name }, index) => (
            <p key={`${name} ${index}`} className={cn("flex justify-end gap-3 text-sm whitespace-nowrap transition-colors", row !== undefined && row !== index && "text-muted-foreground")} style={{ lineHeight: `${rowHeight}px` }}>
              {!isSame && <span className="hidden text-muted-foreground @xl:inline">{valueAt(index, time)}</span>}
              <span className="min-w-12 font-medium">{distanceAt(index, time) || "–"}</span>
            </p>
          ))}
        </div>
      </div>
      <div className="h-6" />
      <ChartTable
        caption={label}
        head={[text.row, times[last], text.most]}
        rows={data.map(({ label: name }, index) => {
          const { all } = rows[index];
          const far = all.reduce<number>((best, distance, at) => (Math.abs(distance ?? 0) > Math.abs(all[best] ?? 0) ? at : best), 0);
          return [name, `${valueAt(index, last)} ${distanceAt(index, last)}`, `${times[far]}: ${valueAt(index, far)} ${distanceAt(index, far)}`];
        })}
      />
    </figure>
  );
}
