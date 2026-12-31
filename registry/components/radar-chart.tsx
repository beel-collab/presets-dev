"use client";

import type { ComponentProps, PointerEvent } from "react";
import { getTicks } from "@/components/presets/chart-math";
import { ChartTable, LineMark, seriesFill, seriesLine, useScrub, useTween } from "@/components/presets/chart-parts";
import { cn } from "@/lib/utils";

export interface RadarChartMeasure {
  /** What is measured, such as "Speed". Short names fit best. */
  label: string;
  /** One number for each profile. Use null when there is no number. */
  values: (number | null)[];
}

export interface RadarChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "Skills of two people". Screen readers say it. */
  label: string;
  /** The measures, clockwise from the top. All of them share one scale. */
  data: RadarChartMeasure[];
  /** The names of the profiles, in the same order as the numbers. */
  series: string[];
  /** The number at the outer edge. Without it, a round number above the highest value. */
  max?: number;
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

/** The size of the drawing. The names and numbers stand around the outer ring. */
const [across, high] = [400, 372];
const [centerX, centerY] = [across / 2, high / 2];
/** How far the names stand from the outer ring. */
const away = 20;

export function RadarChart({ label, data, series, max, format, locale = "en-US", className, ...props }: RadarChartProps) {
  const write = new Intl.NumberFormat(locale, format).format;
  const read = (value?: number | null) => (typeof value === "number" ? write(value) : "No number");
  const numbers = data.flatMap(({ values }) => values).filter((value) => typeof value === "number");
  const ticks = getTicks(0, max ?? Math.max(...numbers, 0), 5);
  const top = max ?? ticks[ticks.length - 1];
  const rings = [...ticks.filter((tick) => tick > 0 && tick < top), top];
  /** With more profiles, a small chart has no room for all numbers. They then stand below, for the measure people point at. */
  const many = series.length > 2;

  const target: Record<string, number> = {};
  data.forEach(({ values }, axis) => values.forEach((value, index) => typeof value === "number" && (target[`${index} ${axis}`] = Math.min(Math.max(value / top, 0), 1))));
  const now = useTween(target);

  const { active, setActive, slider } = useScrub({
    label,
    count: data.length,
    describe: (index) => (data[index] ? `${data[index].label}: ${series.map((name, at) => `${name} ${read(data[index].values[at])}`).join(", ")}` : ""),
  });

  if (numbers.length === 0 || data.length < 3) {
    return (
      <figure data-slot="radar-chart" className={cn("grid h-72 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        No numbers yet
      </figure>
    );
  }

  const angle = (axis: number) => ((axis / data.length) * 2 - 0.5) * Math.PI;
  /** As large as the names at the sides allow. */
  const radius = Math.min(114 / Math.max(...data.map((_, axis) => Math.abs(Math.cos(angle(axis))))), 132);
  const spot = (axis: number, share: number) => [(centerX + Math.cos(angle(axis)) * share * radius).toFixed(1), (centerY + Math.sin(angle(axis)) * share * radius).toFixed(1)];

  /** The outline of a profile. It stops at a measure without a number, and is then not filled. */
  function outline(index: number) {
    const known = data.map(({ values }) => typeof values[index] === "number");
    const whole = !known.includes(false);
    const order = data.map((_, axis) => (axis + Math.max(known.indexOf(false), 0)) % data.length);
    const path = order.map((axis, at) => (known[axis] ? `${at > 0 && known[order[at - 1]] ? "L" : "M"}${spot(axis, now[`${index} ${axis}`]).join(" ")}` : "")).join("");
    return { path: whole ? `${path}Z` : path, whole };
  }

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const [x, y] = [event.clientX - box.left - box.width / 2, event.clientY - box.top - box.height / 2];
    const turn = (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1;
    setActive(Math.round(turn * data.length) % data.length);
  }

  return (
    <figure data-slot="radar-chart" className={cn("@container w-full py-4 text-xs @md:py-2", className)} {...props}>
      <div {...slider} onPointerDown={point} onPointerMove={point} className="relative mx-auto aspect-[400/372] w-full max-w-xl touch-pan-y rounded-sm outline-ring select-none focus-visible:outline-2">
        <svg viewBox={`0 0 ${across} ${high}`} className="absolute inset-0 size-full overflow-visible" fill="none" aria-hidden="true">
          {rings.map((ring) => (
            <polygon key={ring} points={data.map((_, axis) => spot(axis, ring / top).join()).join(" ")} className="stroke-border" />
          ))}
          {data.map((_, axis) => {
            const [x, y] = spot(axis, 1);
            return <line key={axis} x1={centerX} y1={centerY} x2={x} y2={y} className={cn("transition-[stroke] motion-reduce:transition-none", axis === active ? "stroke-foreground/60" : "stroke-border")} />;
          })}
          {series.map((name, index) => {
            const { path, whole } = outline(index);
            return (
              <g key={name}>
                {whole && <path d={path} fillOpacity="0.12" className={seriesLine(index).fill} />}
                <path d={path} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" strokeDasharray={seriesLine(index).dash} className={seriesLine(index).tone} />
              </g>
            );
          })}
          {data.flatMap(({ values }, axis) =>
            series.map((name, index) => {
              const [x, y] = spot(axis, now[`${index} ${axis}`] ?? 0);
              // Without neighbors there is no line to see, so the dot stays.
              const alone = values[(axis + 1) % data.length] === null && values[(axis + data.length - 1) % data.length] === null;
              return (
                typeof values[index] === "number" &&
                (axis === active || alone) && <circle key={`${name} ${axis}`} cx={x} cy={y} r="4.5" strokeWidth="2" className={cn("stroke-background", seriesLine(index).fill)} />
              );
            }),
          )}
        </svg>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 [container-type:inline-size]">
          {data.map(({ label: name, values }, axis) => {
            const [cos, sin] = [Math.cos(angle(axis)), Math.sin(angle(axis))];
            const middle = Math.abs(cos) < 0.1;
            return (
              <div
                key={name}
                className={cn("absolute flex w-max flex-col gap-0.5", middle ? "items-center text-center" : cos < 0 && "items-end text-right")}
                style={{
                  left: `${((centerX + cos * (radius + away)) / across) * 100}%`,
                  top: `${((centerY + sin * (radius + away)) / high) * 100}%`,
                  maxWidth: `${middle ? 50 : (((centerX - Math.abs(cos) * (radius + away)) / across) * 100).toFixed(1)}cqw`,
                  transform: `translate(${(-50 + cos * 50).toFixed(1)}%, ${(-50 + sin * 50).toFixed(1)}%)`,
                }}
              >
                <span className={cn("line-clamp-2 leading-4 wrap-anywhere transition-colors motion-reduce:transition-none @md:text-sm @md:leading-4.5", axis === active ? "font-medium text-foreground" : "text-muted-foreground")}>{name}</span>
                {/* In the order of the names below. The line has the color of the profile. */}
                <span className={cn("gap-2 leading-4 font-medium tabular-nums @md:text-sm", many ? "hidden @lg:flex" : "flex")}>
                  {series.map((profile, index) => (
                    <span key={profile} className="flex flex-col items-center gap-px">
                      {typeof values[index] === "number" ? write(values[index]) : "–"}
                      <span className={cn("h-0.5 w-full rounded-full", seriesFill(index))} />
                    </span>
                  ))}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <div aria-hidden="true" className="mt-11 flex flex-wrap justify-center @md:mt-7 gap-x-6 gap-y-2 text-sm">
        {series.map((name, index) => (
          <p key={name} className="flex min-w-0 items-center gap-2">
            <LineMark index={index} />
            <span className="min-w-0 truncate">{name}</span>
            {many && <span className={cn("min-w-6 font-medium tabular-nums @lg:hidden", active === undefined && "invisible")}>{read(data[active ?? 0].values[index])}</span>}
          </p>
        ))}
      </div>
      <ChartTable caption={label} head={["Measure", ...series]} rows={data.map((row) => [row.label, ...series.map((_, index) => read(row.values[index]))])} />
    </figure>
  );
}
