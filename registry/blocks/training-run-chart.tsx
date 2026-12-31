"use client";

import type { PointerEvent } from "react";
import { getTicks, writeTicks } from "@/components/presets/chart-math";
import { ChartTable, ChartTip, useScrub } from "@/components/presets/chart-parts";
import { thin, type TrainingPoint } from "@/components/presets/training-run-judge";
import { cn } from "@/lib/utils";

interface TrainingChartProps {
  points: TrainingPoint[];
  /** How many steps are planned. The chart is that wide from the start. */
  steps: number;
  saves: number[];
  bestSave?: number;
  /** Where it broke. */
  brokeAt?: number;
  locale: string;
}

const names = { train: "Examples it learns from", check: "Examples it has not seen" };

export function TrainingChart({ points: all, steps, saves, bestSave, brokeAt, locale }: TrainingChartProps) {
  const points = thin(all);
  const numbers = points.flatMap(({ train, check }) => [train, check]).filter((value): value is number => Number.isFinite(value));
  // When the loss shoots up, the line leaves the chart at the top. Otherwise the rest would be flat.
  const ticks = getTicks(0, Math.min(Math.max(...numbers, 0.001), (numbers[0] ?? 1) * 1.4));
  const words = writeTicks(ticks, locale);
  const top = ticks[ticks.length - 1];
  const count = new Intl.NumberFormat(locale).format;
  const loss = (value: number | null | undefined) => (Number.isFinite(value) ? new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value!) : "No number");
  const x = (step: number) => Math.min((step / steps) * 100, 100);
  const y = (value: number) => 100 - (value / top) * 100;
  const lineOf = (key: "train" | "check") =>
    points
      .filter((point) => Number.isFinite(point[key]))
      .map((point) => `${x(point.step)},${y(point[key]!)}`)
      .join(" ");

  const describe = (index: number) => {
    const { step, train, check } = points[index];
    return `Step ${count(step)}: ${names.train} ${loss(train)}${check === undefined ? "" : `, ${names.check} ${loss(check)}`}`;
  };
  const { active, setActive, slider } = useScrub({ label: "Mistakes at each step", count: points.length, describe, start: points.length - 1 });
  const shown = active === undefined ? undefined : points[active];
  const marks = [0, 0.25, 0.5, 0.75, 1].map((part) => Math.round(steps * part));

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const step = ((event.clientX - box.left) / box.width) * steps;
    let near = 0;
    points.forEach((point, index) => Math.abs(point.step - step) < Math.abs(points[near].step - step) && (near = index));
    setActive(near);
  }

  return (
    <figure className="@container text-xs">
      <div aria-hidden="true" className="flex flex-wrap gap-x-5 gap-y-1 text-muted-foreground">
        <span className="flex items-center gap-2">
          <span className="h-1 w-4 rounded-full bg-chart-3" />
          {names.check}
        </span>
        <span className="flex items-center gap-2">
          <span className="h-0.5 w-4 rounded-full bg-chart-1" />
          {names.train}
        </span>
        {saves.length > 0 && (
          <span className="flex items-center gap-2">
            <span className="mx-1 size-2 rotate-45 rounded-[2px] bg-muted-foreground" />
            Saved version
          </span>
        )}
      </div>
      <div className="mt-5 flex h-56 gap-3">
        <div aria-hidden="true" className="flex flex-col-reverse justify-between text-end text-muted-foreground tabular-nums">
          {ticks.map((tick, index) => (
            <span key={tick} className="flex h-0 items-center justify-end">
              {words[index]}
            </span>
          ))}
        </div>
        {/* Time goes from left to right in every language here, like the numbers on the scale. */}
        <div dir="ltr" {...slider} onPointerDown={point} onPointerMove={point} className="relative min-w-0 flex-1 cursor-crosshair touch-pan-y rounded-sm outline-ring select-none focus-visible:outline-2 focus-visible:outline-offset-8">
          {ticks.map((tick) => (
            <span key={tick} className="absolute inset-x-0 h-px bg-border" style={{ top: `${y(tick)}%` }} />
          ))}
          {bestSave !== undefined && <span className="absolute inset-y-0 w-px bg-success" style={{ left: `${x(bestSave)}%` }} />}
          {brokeAt !== undefined && <span className="absolute inset-y-0 w-px bg-destructive" style={{ left: `${x(brokeAt)}%` }} />}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-hidden" fill="none" strokeLinejoin="round" aria-hidden="true">
            <polyline points={lineOf("train")} strokeWidth="1.5" vectorEffect="non-scaling-stroke" className="stroke-chart-1" />
            <polyline points={lineOf("check")} strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="stroke-chart-3" />
          </svg>
          {/* Each saved version is a small flag on the bottom line. */}
          {saves.map((step) => (
            <span key={step} aria-hidden="true" className={cn("absolute top-full -translate-1/2 rotate-45 rounded-[2px] ring-2 ring-card", step === bestSave ? "size-3 bg-success" : "size-2 bg-muted-foreground")} style={{ left: `${x(step)}%` }} />
          ))}
          {bestSave !== undefined && (
            <span aria-hidden="true" className={cn("absolute -top-1 rounded-full bg-green-soft px-2 py-0.5 font-medium whitespace-nowrap text-green-ink", x(bestSave) > 60 ? "-translate-x-[calc(100%+0.375rem)]" : "translate-x-1.5")} style={{ left: `${x(bestSave)}%` }}>
              Best version
            </span>
          )}
          {shown && active !== undefined && (
            <>
              <span className="absolute inset-y-0 w-px bg-foreground/40" style={{ left: `${x(shown.step)}%` }} />
              {(["train", "check"] as const).map(
                (key) =>
                  Number.isFinite(shown[key]) &&
                  shown[key]! <= top && <span key={key} className={cn("absolute size-2.5 -translate-1/2 rounded-full ring-2 ring-card", key === "train" ? "bg-chart-1" : "bg-chart-3")} style={{ left: `${x(shown.step)}%`, top: `${y(shown[key]!)}%` }} />,
              )}
              <div className="pointer-events-none absolute inset-0">
                <span className="absolute top-0" style={{ left: `${x(shown.step)}%` }}>
                  <ChartTip
                    title={`Step ${count(shown.step)}`}
                    rows={[...(shown.check === undefined ? [] : [{ value: loss(shown.check), name: "not seen", mark: <span className="size-2 rounded-full bg-chart-3" /> }]), { value: loss(shown.train), name: "learns from", mark: <span className="size-2 rounded-full bg-chart-1" /> }]}
                    note={saves.includes(shown.step) ? "A version was saved here." : undefined}
                    transform={x(shown.step) > 50 ? "translateX(calc(-100% - 0.75rem))" : "translateX(0.75rem)"}
                  />
                </span>
              </div>
            </>
          )}
          <div aria-hidden="true" className="absolute inset-x-0 top-full h-0 text-muted-foreground tabular-nums">
            {marks.map((step, index) => (
              <span key={index} className={cn("absolute top-3.5 whitespace-nowrap", index === 0 ? "" : index === 4 ? "-translate-x-full" : "-translate-x-1/2", index % 2 === 1 && "@max-md:hidden")} style={{ left: `${x(step)}%` }}>
                {index === 0 ? "Step 0" : count(step)}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="h-12" />
      <ChartTable
        caption="Mistakes on examples it has not seen"
        head={["Step", names.check, names.train]}
        rows={points.filter(({ check }) => check !== undefined).map(({ step, train, check }) => [count(step), loss(check), loss(train)])}
      />
    </figure>
  );
}
