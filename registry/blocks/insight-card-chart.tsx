"use client";

import { useState } from "react";
import type { Bar, InsightUnits, InsightView, Reading } from "@/components/presets/insight-card-parts";
import { cn } from "@/lib/utils";

export interface InsightChartProps {
  view: InsightView;
  reading: Reading;
  units: InsightUnits;
  /** The bars a number in the sentence is about, while people point at it. */
  lit?: "found" | "rest" | "both";
  onToggle: (bar: Bar) => void;
  locale: string;
}

const ease = "duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";

/** The bars behind the sentence. Every bar is a button that leaves it out, or puts it back. */
export function InsightChart({ view, reading: { bars, line, share, isThin }, units, lit, onToggle, locale }: InsightChartProps) {
  const [pointed, setPointed] = useState<string>();
  const { format } = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const isLarge = bars.some(({ value }) => value >= 10_000);
  /** Two bars of different height never say the same number, so averages get one more digit then. */
  const isClose = view.value === "average" && !isLarge && new Set(bars.map(({ value }) => format(value))).size < new Set(bars.map(({ value }) => value.toFixed(1))).size;
  const short = new Intl.NumberFormat(locale, isLarge ? { notation: "compact", maximumFractionDigits: 1 } : { minimumFractionDigits: isClose ? 1 : 0, maximumFractionDigits: isClose ? 1 : 0 });
  const highest = Math.max(...bars.map(({ value }) => value), line ?? 0) || 1;
  const at = bars.find(({ id }) => id === pointed);
  const unit = view.value === "average" ? units.amount : units.count;
  const found = bars.flatMap(({ isFound }, index) => (isFound ? [index] : []));
  const columns = { gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))` };
  /** Numbers stand at the foot of their bars, away from the line. A bar that is too low has its number above it. */
  const isTall = (value: number) => value / highest > 0.2;
  const head = share ? "pt-13" : "pt-7";

  if (bars.length === 0)
    return (
      <figure className="min-w-0">
        <figcaption className="font-medium text-pretty">{view.chart}</figcaption>
        <p className="mt-3 grid h-40 place-items-center rounded-xl bg-muted p-5 text-center text-pretty text-muted-foreground">Everything this chart shows is left out.</p>
      </figure>
    );

  return (
    <figure className="min-w-0">
      <figcaption className="font-medium text-pretty">{view.chart}</figcaption>
      <p className="min-h-10 text-pretty text-muted-foreground tabular-nums @lg:min-h-5">
        {at ? (
          <>
            <span className="font-medium text-foreground">{at.name}: </span>
            {view.value === "average" ? `${format(at.amount)} ${units.amount} ÷ ${format(at.count)} ${units.count}` : `${format(at.count)} ${units.count}`}
            {at.isOut && ", left out"}
          </>
        ) : (
          "Press a bar to leave it out. The sentence changes with it."
        )}
      </p>
      <div className={cn("relative mt-2", line !== undefined && "pr-18")}>
        <div role="group" aria-label={view.chart} style={columns} className="grid gap-x-1 @lg:gap-x-2">
          {bars.map((bar, index) => (
            // The place is the key, so the bars grow and shrink into the next view.
            <button
              key={index}
              type="button"
              onClick={() => onToggle(bar)}
              onPointerEnter={() => setPointed(bar.id)}
              onPointerLeave={() => setPointed(undefined)}
              onFocus={(event) => event.currentTarget.matches(":focus-visible") && setPointed(bar.id)}
              onBlur={() => setPointed(undefined)}
              className="group/bar relative z-10 cursor-pointer rounded-lg outline-ring focus-visible:outline-2"
            >
              <span className="sr-only">{bar.isOut ? "Put back: " : "Leave out: "}</span>
              <span className={cn("flex h-52 flex-col items-center justify-end @3xl:h-64", head)}>
                <span className={cn("flex w-full flex-col items-center justify-end transition-[height]", ease)} style={{ height: `${(bar.value / highest) * 100}%` }}>
                  <span className={cn("shrink-0 px-1 text-xs leading-5 font-semibold tabular-nums @lg:text-sm @lg:leading-5", isTall(bar.value) ? cn("absolute bottom-12 z-10", bar.isFound && !bar.isOut && "text-card") : "-mt-6 mb-1 rounded-sm bg-card", !bar.isFound && "font-medium", !bar.isFound && !isTall(bar.value) && "text-muted-foreground", bar.isOut && "line-through", bars.length > 9 && !bar.isFound && "@max-lg:opacity-0")}>{short.format(bar.value)}</span>
                  <span className="sr-only">{` ${unit}, `}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "min-h-1 w-full max-w-16 flex-1 rounded-t-md border-2 border-b-0 border-transparent transition-[background-color,border-color,opacity] duration-200 motion-reduce:transition-none",
                      bar.isOut ? "border-dashed border-muted-foreground/60 group-hover/bar:bg-secondary" : bar.isFound ? "bg-chart-1 group-hover/bar:opacity-80" : "bg-muted-foreground/35 group-hover/bar:bg-muted-foreground/55",
                      lit && lit !== "both" && (lit === "found") !== bar.isFound && "opacity-30",
                    )}
                  />
                </span>
              </span>
              <span className={cn("flex min-h-10 justify-center pt-[0.4375rem] text-xs leading-4 text-muted-foreground", bar.isFound && "font-semibold text-foreground", bar.isOut && "line-through")}>
                <span className={cn("line-clamp-2 wrap-anywhere", bars.length > 6 && "@max-lg:w-min @max-lg:wrap-normal")}>{bar.label}</span>
              </span>
            </button>
          ))}
        </div>

        <div aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0 top-0 h-52 @3xl:h-64", head)}>
          <span className={cn("absolute top-full left-0 border-t", line === undefined ? "right-0" : "right-18")} />
          {line !== undefined && (
            <div className="relative h-full">
              <div className={cn("absolute right-16 left-0 border-t-2 border-dashed border-foreground/45 transition-[bottom]", ease)} style={{ bottom: `${(line / highest) * 100}%` }}>
                <p className="absolute top-0 left-full w-16 -translate-y-1/2 pl-2 text-xs leading-4 text-muted-foreground">
                  <span className="block font-semibold text-foreground tabular-nums">{short.format(line)}</span>
                  {view.restName ?? "The others"}
                </p>
              </div>
            </div>
          )}
          {share && !isThin && (
            <div className="absolute inset-x-0 top-0 grid gap-x-1 @lg:gap-x-2" style={columns}>
              <p className="flex flex-col items-center text-xs leading-5 font-semibold text-chosen-ink @lg:text-sm @lg:leading-5" style={{ gridColumn: `${found[0] + 1} / ${(found.at(-1) ?? 0) + 2}` }}>
                {share}
                <span className="h-1.5 w-full rounded-t-sm border-2 border-b-0 border-chart-1" />
              </p>
            </div>
          )}
        </div>
      </div>
    </figure>
  );
}
