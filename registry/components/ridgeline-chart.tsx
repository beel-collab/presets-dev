"use client";

import { type ComponentProps, type PointerEvent, useMemo, useState } from "react";
import { getTicks, writeTicks } from "@/components/presets/chart-math";
import { ChartTable, ChartTip, useScrub, useTween } from "@/components/presets/chart-parts";
import { textWidth, useSize } from "@/components/presets/chart-scale";
import { countBelow, getHill, quantile } from "@/components/presets/ridgeline-chart-math";
import { cn } from "@/lib/utils";

export interface RidgelineChartRow {
  /** The group or the month. */
  label: string;
  /** All single numbers, in any order. The chart works out the shape. */
  values: number[];
}

const words = { median: "Median", half: "Middle half", count: "Numbers", group: "Group", under: (value: string) => `up to ${value}`, none: "No numbers" };

export interface RidgelineChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "Waiting time by month". Screen readers say it. */
  label: string;
  /** The rows, from top to bottom. */
  data: RidgelineChartRow[];
  /** The ends of the scale. Without it, every number is in view. */
  range?: [low: number, high: number];
  /** A line across all rows, such as a goal. */
  line?: { value: number; label: string };
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  /** Your own words, such as for another language. */
  names?: Partial<typeof words>;
}

export function RidgelineChart({ label, data, range, line, format, locale = "en-US", names, className, ...props }: RidgelineChartProps) {
  const text = { ...words, ...names };
  /** The number under the mouse or finger, on the scale. */
  const [at, setAt] = useState<number>();
  const { width, ref: measure } = useSize({ width: 640, height: 320 });
  const [first, last] = range ?? [];

  const { rows, ticks } = useMemo(() => {
    const sorted = data.map(({ values }) => Float64Array.from(values.filter(Number.isFinite)).sort()).map((values) => Array.from(values));
    const known = sorted.filter((values) => values.length);
    const [low, high] = [first ?? Math.min(...known.map((values) => values[0])), last ?? Math.max(...known.map((values) => values[values.length - 1]))];
    const scale = known.length ? getTicks(low, high, 6) : [0, 1];
    return { rows: sorted.map((values, index) => ({ label: data[index].label, values, hill: getHill(values, scale[0], scale[scale.length - 1]) })), ticks: scale };
  }, [data, first, last]);

  const [low, high] = [ticks[0], ticks[ticks.length - 1]];
  const top = Math.max(...rows.flatMap(({ hill }) => hill), 1e-9);
  const target: Record<string, number> = {};
  rows.forEach(({ label: name, hill }) => hill.forEach((size, place) => (target[`${name} ${place}`] = Number((size / top).toFixed(4)))));
  const now = useTween(target, 400);

  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1, ...format });
  const facts = ({ values }: { values: number[] }) => (values.length ? { median: number.format(quantile(values, 0.5)), half: number.formatRange(quantile(values, 0.25), quantile(values, 0.75)) } : undefined);
  const { active, setActive, slider } = useScrub({
    label,
    count: rows.length,
    down: true,
    describe: (index) => {
      const row = rows[index];
      const known = row && facts(row);
      return row ? `${row.label}: ${known ? `${text.median} ${known.median}, ${text.half} ${known.half}` : text.none}` : "";
    },
  });

  if (!rows.some(({ values }) => values.length)) {
    return (
      <figure data-slot="ridgeline-chart" className={cn("grid h-72 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        No numbers yet
      </figure>
    );
  }

  // Few rows get more room each. The highest hill reaches only a little into the row above it, so the middle lines do not run into one another.
  const step = Math.min(Math.max(360 / rows.length, 44), 72);
  const peak = Math.round(step * 1.02) + 18;
  const height = Math.round(peak + (rows.length - 1) * step) + 4;
  const base = (index: number) => peak + index * step;
  const x = (value: number) => ((value - low) / (high - low)) * width;
  const tickWords = writeTicks(ticks, locale, format);
  const every = Math.ceil((Math.max(...tickWords.map(textWidth)) * 1.5 + 8) / (width / (ticks.length - 1)));
  const share = new Intl.NumberFormat(locale, { style: "percent" }).format;

  const shown = active === undefined ? undefined : rows[active];
  const known = shown && facts(shown);
  // Up to the mouse, or the middle half for the keyboard.
  const part = shown?.values.length ? (at === undefined ? [quantile(shown.values, 0.25), quantile(shown.values, 0.75)] : [low, at]) : [low, low];

  /** The hill as points, between two numbers on the scale. */
  function shape(index: number, from = low, to = high) {
    const { label: name, hill } = rows[index];
    const last = hill.length - 1;
    const size = (value: number) => {
      const place = Math.min(Math.max(((value - low) / (high - low)) * last, 0), last);
      const [before, after] = [Math.floor(place), Math.ceil(place)];
      return now[`${name} ${before}`] + (now[`${name} ${after}`] - now[`${name} ${before}`]) * (place - before);
    };
    const values = [from, ...hill.map((_, place) => low + (place / last) * (high - low)).filter((value) => value > from && value < to), to];
    return values.map((value) => `${x(value).toFixed(1)},${(base(index) - size(value) * (peak - 18)).toFixed(1)}`);
  }

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const [left, down] = [((event.clientX - box.left) / box.width) * width, event.clientY - box.top];
    // The room above each line belongs to it, because that is where its hill is.
    setActive(Math.min(Math.max(Math.ceil((down - peak + step * 0.15) / step), 0), rows.length - 1));
    setAt(low + (left / width) * (high - low));
  }

  // The word stands once, above the first hill.
  const named = rows.findIndex(({ values }) => values.length);
  const namedAt = Math.min(Math.max(quantile(rows[named].values, 0.5), low), high);
  // The active hill is drawn last, so the ones below do not cover it.
  const order = rows.map((_, index) => index).sort((a, b) => Number(a === active) - Number(b === active) || a - b);
  const tipX = at === undefined ? (shown?.values.length ? x(quantile(shown.values, 0.5)) : 0) : x(at);
  const tipY = active === undefined ? 0 : base(active);

  return (
    <figure data-slot="ridgeline-chart" className={cn("relative w-full text-xs", className)} {...props}>
      {/* Numbers always go from left to right. */}
      <div dir="ltr" className="flex gap-3">
        <div aria-hidden="true" className="relative max-w-28 shrink-0 sm:max-w-40" style={{ height }}>
          {rows.map((row, index) => (
            <span key={`${row.label} ${index}`} className="block h-0">
              <span className={cn("relative block -translate-y-full truncate pb-0.5 leading-4 transition-colors", active === index ? "font-medium text-foreground" : "text-muted-foreground")} style={{ top: base(index) }}>
                {row.label}
              </span>
            </span>
          ))}
        </div>
        <div
          {...slider}
          onPointerDown={point}
          onPointerMove={point}
          onPointerLeave={(event) => {
            slider.onPointerLeave(event);
            if (event.pointerType === "mouse") setAt(undefined);
          }}
          onKeyDown={(event) => {
            setAt(undefined);
            slider.onKeyDown(event);
          }}
          onBlur={() => {
            slider.onBlur();
            setAt(undefined);
          }}
          className="relative min-w-0 flex-1 cursor-crosshair touch-pan-y rounded-sm outline-ring select-none [container-type:inline-size] focus-visible:outline-2 focus-visible:outline-offset-4"
          style={{ height }}
        >
          <div ref={measure} aria-hidden="true" className="absolute inset-0">
            <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="size-full overflow-visible" fill="none">
              {ticks.map((tick) => (
                <line key={tick} x1={x(tick)} x2={x(tick)} y2={height} className="stroke-border" />
              ))}
              {order.map((index) => {
                const row = rows[index];
                const isOn = active === index;
                const points = shape(index);
                const middle = row.values.length ? quantile(row.values, 0.5) : undefined;
                const mark = middle !== undefined && middle >= low && middle <= high ? shape(index, middle, middle)[0].split(",") : undefined;
                return (
                  <g key={`${row.label} ${index}`} className={cn("transition-opacity duration-150 motion-reduce:transition-none", active !== undefined && !isOn && "opacity-45")}>
                    {/* A thin edge in the color of the card, so two hills that touch stay apart. The hill itself is solid and hides what is behind it. */}
                    <polyline points={points.join(" ")} strokeWidth="5" strokeLinejoin="round" className="stroke-card" />
                    <polygon points={[`0,${base(index)}`, ...points, `${width},${base(index)}`].join(" ")} className="fill-[color-mix(in_oklab,var(--chart-1)_20%,var(--card))]" />
                    {isOn && row.values.length > 0 && <polygon points={[`${x(part[0])},${base(index)}`, ...shape(index, part[0], part[1]), `${x(part[1])},${base(index)}`].join(" ")} className="fill-chart-1" fillOpacity="0.45" />}
                    {mark && <line x1={mark[0]} x2={mark[0]} y1={mark[1]} y2={base(index)} strokeWidth="1.5" className="stroke-chart-1" />}
                    <polyline points={points.join(" ")} strokeWidth={isOn ? 2 : 1.5} strokeLinejoin="round" className="stroke-chart-1" />
                  </g>
                );
              })}
              {line && line.value >= low && line.value <= high && <line x1={x(line.value)} x2={x(line.value)} y2={height} strokeDasharray="4 4" className="stroke-foreground/60" />}
              {at !== undefined && active !== undefined && <line x1={x(at)} x2={x(at)} y1={base(active) - step} y2={base(active)} className="stroke-foreground" />}
            </svg>
            <span className={cn("absolute -translate-x-1/2 -translate-y-full pb-1 whitespace-nowrap text-muted-foreground", shown && "opacity-0")} style={{ left: `${(x(namedAt) / width) * 100}%`, top: Number(shape(named, namedAt, namedAt)[0].split(",")[1]) }}>
              {text.median}
            </span>
            {line && line.value >= low && line.value <= high && (
              <span
                className="absolute -top-1 rounded-sm bg-card px-1.5 whitespace-nowrap text-foreground"
                style={{ left: `${(x(line.value) / width) * 100}%`, transform: `translateX(${x(line.value) > width * 0.75 ? "-100%" : "0"})` }}
              >
                {line.label}
              </span>
            )}
          </div>
          {shown && (
            <ChartTip
              title={shown.label}
              rows={known ? [...(at === undefined ? [] : [{ value: share(countBelow(shown.values, at) / shown.values.length), name: text.under(number.format(at)) }]), { value: known.median, name: text.median }, { value: known.half, name: text.half }] : [{ value: text.none }]}
              transform={`translate(calc(${(tipX / width) * 100}cqw ${tipX > width / 2 ? "- 100% - 14px" : "+ 14px"}), ${tipY > height * 0.6 ? `calc(${tipY - step}px - 100%)` : `${tipY + 8}px`})`}
            />
          )}
          <div className="absolute inset-x-0 top-full h-0 text-muted-foreground tabular-nums" aria-hidden="true">
            {tickWords.map((tick, index) => (
              <span
                key={ticks[index]}
                className={cn("absolute top-2.5 whitespace-nowrap", index === ticks.length - 1 ? "-translate-x-full" : index > 0 && "-translate-x-1/2")}
                hidden={(ticks.length - 1 - index) % every !== 0}
                style={{ left: `${(x(ticks[index]) / width) * 100}%` }}
              >
                {tick}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="h-7" />
      <ChartTable caption={label} head={[text.group, text.median, text.half, text.count]} rows={rows.map((row) => [row.label, facts(row)?.median ?? text.none, facts(row)?.half ?? "", new Intl.NumberFormat(locale).format(row.values.length)])} />
    </figure>
  );
}
