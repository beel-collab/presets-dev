"use client";

import type { ComponentProps, CSSProperties, PointerEvent } from "react";
import { ChartDots, mix } from "@/components/presets/chart-dots";
import { ChartTable, ChartTip, useScrub } from "@/components/presets/chart-parts";
import { cn } from "@/lib/utils";

export interface FunnelChartStep {
  /** What people did to get here, such as "Added to cart". */
  label: string;
  /** How many people reached this step. */
  value: number;
}

export interface FunnelChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "From visit to order". Screen readers say it. */
  label: string;
  /** The steps, in the order people take them. */
  steps: FunnelChartStep[];
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  /** Small dots move along the chart once when it comes into view, and again each time this number goes up. Without it nothing moves. */
  run?: number;
}

/** How many dots start at the first step. As many of them get to each step as people did. */
const dotCount = 48;
const dotLook = "bg-card ring-1 ring-chart-1";

const motion = "transition-[clip-path] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";

export function FunnelChart({ label, steps, format, locale = "en-US", run, className, ...props }: FunnelChartProps) {
  const write = new Intl.NumberFormat(locale, format).format;
  const percent = new Intl.NumberFormat(locale, { style: "percent" });
  /** Whole percents. Some people never read as 0%, and not all of them never read as 100%. */
  function share(part: number, whole: number) {
    if (whole <= 0) return undefined;
    const rounded = Math.round((part / whole) * 100);
    if (part > 0 && rounded === 0) return `<${percent.format(0.01)}`;
    if (part < whole && rounded === 100) return `>${percent.format(0.99)}`;
    return percent.format(part / whole);
  }

  const most = Math.max(...steps.map(({ value }) => value), 1);
  const list = steps.map(({ label: name, value }, index) => {
    const before = steps[index - 1]?.value;
    const next = steps[index + 1]?.value;
    const lost = next === undefined ? 0 : Math.max(value - next, 0);
    return {
      name,
      count: write(value),
      height: (Math.max(value, 0) / most) * 100,
      // Even a very small number stays visible.
      cut: value > 0 ? `min(${100 - (value / most) * 100}%, 100% - 2px)` : "100%",
      ofBefore: before === undefined ? undefined : share(value, before),
      ofAll: index > 1 ? share(value, steps[0].value) : undefined,
      lostShare: value > 0 ? lost / value : 0,
      left: lost > 0 ? `${write(lost)} dropped out` : undefined,
    };
  });
  // The step that the smallest share of people gets to is the one to look at first.
  const worst = list.reduce((found, step, index) => (step.lostShare > (list[found - 1]?.lostShare ?? 0) ? index + 1 : found), 0);

  const { active, setActive, slider } = useScrub({
    label,
    count: list.length,
    describe: (index) => {
      const step = list[index];
      if (!step) return "";
      return `${step.name}: ${[step.count, step.ofBefore && `${step.ofBefore} of the step before`, step.ofAll && `${step.ofAll} of the first step`, step.left && `then ${step.left}`].filter(Boolean).join(", ")}`;
    },
  });

  if (!steps.some(({ value }) => value > 0)) {
    return (
      <figure data-slot="funnel-chart" className={cn("grid h-64 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        No numbers yet
      </figure>
    );
  }

  function point(event: PointerEvent<HTMLElement>) {
    const step = (event.target as Element).closest<HTMLElement>("[data-step]");
    if (step) setActive(Number(step.dataset.step));
  }

  const shown = active === undefined ? undefined : list[active];
  const fade = (index: number) => cn("transition-opacity duration-150 motion-reduce:transition-none", active !== undefined && active !== index && "opacity-40");
  // The last column is only as wide as a bar, so the last bar ends where the chart ends.
  const bar = `min(6.75rem, ${(66 / (list.length - 0.34)).toFixed(3)}cqw)`;
  const edge = (index: number) => (list.length < 2 ? "0px" : `(100cqw - ${bar}) / ${list.length - 1} * ${index}`);

  /** Side by side, a dot goes from bar to bar. One that drops out sinks to the ground on the way to the next bar. */
  const across = Array.from({ length: dotCount }, (_, index) => {
    const failed = steps.findIndex(({ value }) => value < ((index + 0.5) / dotCount) * steps[0].value);
    const reached = (failed < 0 ? list.length : failed) - 1;
    const parts = reached + 1;
    const stops = list.slice(0, parts).flatMap(({ height }, step) => {
      const top = `${100 - height * (0.1 + 0.8 * mix(index, 0.755))}%`;
      return [
        { left: `calc(${edge(step)})`, top, offset: step / parts, opacity: step ? 1 : 0 },
        { left: `calc(${edge(step)} + ${bar})`, top, offset: (step + 0.5) / parts, opacity: 1 },
      ];
    });
    const end = failed < 0 ? { ...stops[stops.length - 1], opacity: 0 } : { left: `calc((${edge(reached)} + ${bar} + ${edge(reached + 1)}) / 2)`, top: "100%", opacity: 0 };
    return { key: `${index}`, look: dotLook, delay: mix(index, 0.57) * 1400, duration: parts * 700, frames: [...stops, { ...end, offset: 1 }] };
  });
  /** In rows, the dots go to the end of each bar, one bar after the other. */
  const along = (height: number, row: number) =>
    Array.from({ length: Math.round(height / 9) }, (_, index) => ({
      key: `${index}`,
      look: dotLook,
      delay: row * 400 + index * 90,
      duration: 900,
      frames: [
        { left: "0%", opacity: 0 },
        { left: `${height * 0.2}%`, opacity: 1 },
        { left: `${height * 0.8}%`, opacity: 1 },
        { left: `calc(${height}% - 6px)`, opacity: 0 },
      ].map((frame) => ({ ...frame, top: `${25 + 50 * mix(index)}%` })),
    }));
  // With other numbers the dots start again.
  const numbers = steps.map(({ value }) => value).join(" ");
  const red = "rounded-full bg-red-soft px-2 font-medium text-red-ink";

  return (
    <figure data-slot="funnel-chart" className={cn("@container w-full text-xs", className)} {...props}>
      <div {...slider} onPointerDown={point} onPointerMove={point} className="relative touch-pan-y rounded-sm outline-ring select-none focus-visible:outline-2 focus-visible:outline-offset-8">
        {/* With enough room: columns, with the way to the next step between them. */}
        <div className="relative hidden @2xl:flex">
          {list.map((step, index) => (
            <div key={`${step.name} ${index}`} data-step={index} className={cn("min-w-0", index < list.length - 1 ? "flex-1" : "w-(--bar) shrink-0", fade(index))} style={{ "--bar": bar } as CSSProperties}>
              <div className={cn(index < list.length - 1 && "pr-3")}>
                <p className="truncate text-muted-foreground">{step.name}</p>
                <p className="mt-1.5 truncate text-xl leading-none font-semibold tracking-tight">{step.count}</p>
                <p className="mt-1.5 flex h-5 leading-5 whitespace-nowrap text-muted-foreground tabular-nums">{step.ofBefore && <span className={cn(index === worst && cn(red, "-ms-2"))}>{step.ofBefore} of step before</span>}</p>
              </div>
              <div className="relative mt-4 h-44">
                <span className={cn("absolute inset-y-0 left-0 w-(--bar) bg-chart-1", motion)} style={{ clipPath: `inset(${step.cut} 0 0 0 round 8px 0 0 0)` }} />
                {list[index + 1] && <span className={cn("absolute inset-y-0 right-0 left-(--bar) bg-chart-1/18", motion)} style={{ clipPath: `polygon(0 ${100 - step.height}%, 100% ${100 - list[index + 1].height}%, 100% 100%, 0 100%)` }} />}
              </div>
              <p className="mt-2 h-5 truncate pr-3 leading-5 text-muted-foreground tabular-nums">{step.left}</p>
            </div>
          ))}
          <div className="pointer-events-none absolute inset-x-0 bottom-7 h-44">
            <ChartDots key={numbers} run={run} dots={across} />
          </div>
        </div>
        {/* On small screens: one row for each step. */}
        <div className="flex flex-col gap-5 @2xl:hidden">
          {list.map((step, index) => (
            <div key={`${step.name} ${index}`} data-step={index} className={fade(index)}>
              <p className="flex items-baseline justify-between gap-4 text-sm">
                <span className="min-w-0 truncate text-muted-foreground">{step.name}</span>
                <span className="font-medium tabular-nums">{step.count}</span>
              </p>
              <div className="relative mt-1.5 h-5">
                <span className="absolute inset-0 rounded-sm bg-chart-1/15" />
                <span className={cn("absolute inset-0 bg-chart-1", motion)} style={{ clipPath: `inset(0 ${step.cut} 0 0 round 8px)` }} />
                <ChartDots key={numbers} run={run} dots={along(step.height, index)} />
              </div>
              {(step.ofBefore || step.left) && (
                <p className="mt-2 flex justify-between gap-4 text-muted-foreground tabular-nums">
                  <span className={cn(index === worst && cn(red, "-my-0.5 -ms-2 py-0.5"))}>{step.ofBefore && `${step.ofBefore} of step before`}</span>
                  <span>{step.left}</span>
                </p>
              )}
            </div>
          ))}
        </div>
        {shown && (
          <div className="pointer-events-none absolute inset-x-0 top-20 hidden [container-type:inline-size] @2xl:block">
            <ChartTip
              title={shown.name}
              transform={active! * 2 >= list.length ? `translateX(calc(${edge(active!)} - 100% - 8px))` : `translateX(calc(${edge(active! + 1)} + 8px))`}
              rows={[
                { value: shown.count },
                ...(shown.ofBefore ? [{ value: shown.ofBefore, name: "of step before" }] : []),
                ...(shown.ofAll ? [{ value: shown.ofAll, name: "of first step" }] : []),
              ]}
              note={shown.left && `${shown.left} after this`}
            />
          </div>
        )}
      </div>
      <ChartTable
        caption={label}
        head={["Step", "Count", "Of step before", "Of first step", "Dropped out after this"]}
        rows={list.map((step, index) => [step.name, step.count, step.ofBefore ?? "", index === 1 ? (step.ofBefore ?? "") : (step.ofAll ?? ""), step.left ?? ""])}
      />
    </figure>
  );
}
