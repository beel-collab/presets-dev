"use client";

import type { ComponentProps, PointerEvent } from "react";
import { ChartTable, useScrub, useTween } from "@/components/presets/chart-parts";
import { moveApart, textWidth, useSize } from "@/components/presets/chart-scale";
import { cn } from "@/lib/utils";

export interface SlopeChartItem {
  label: string;
  /** Use null when it did not exist yet. */
  before: number | null;
  /** Use null when it no longer exists. */
  after: number | null;
}

export interface SlopeChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "How customers found us". Screen readers say it. */
  label: string;
  data: SlopeChartItem[];
  /** The two moments, such as "2025" and "2026". */
  names: { before: string; after: string };
  /** The label of the one the chart is about. Pointing at another one brings that forward for a moment. */
  focus?: string;
  /** How to say the change: as a difference in the same unit, or in percent of the number before. */
  change?: "difference" | "percent";
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

const gap = 22;

export function SlopeChart({ label, data, names, focus, change = "difference", format, locale = "en-US", className, style, ...props }: SlopeChartProps) {
  const { width, height, ref } = useSize({ width: 320, height: 280 });

  const write = new Intl.NumberFormat(locale, format).format;
  const points = format?.style === "percent" || format?.unit === "percent";
  const signed = new Intl.NumberFormat(locale, { ...(points ? { maximumFractionDigits: format?.maximumFractionDigits ?? 1 } : format), signDisplay: "exceptZero" }).format;
  const signedPercent = new Intl.NumberFormat(locale, { style: "percent", signDisplay: "exceptZero" }).format;
  function readChange({ before, after }: SlopeChartItem) {
    if (before === null) return "new";
    if (after === null) return "gone";
    if (change === "percent" && before !== 0) return signedPercent((after - before) / Math.abs(before));
    // From 6% to 17% is 11 points, and not 11%.
    const difference = Number((after - before).toPrecision(12)) * (format?.style === "percent" ? 100 : 1);
    return points ? `${signed(difference)} ${Math.abs(difference) === 1 ? "pt" : "pts"}` : signed(difference);
  }

  const known = data.filter(({ before, after }) => before !== null || after !== null);
  const numbers = known.flatMap(({ before, after }) => [before, after]).filter((number) => number !== null);
  const [low, high] = [Math.min(...numbers), Math.max(...numbers)];
  const place = (value: number) => (high === low ? 0.5 : 0.04 + ((high - value) / (high - low)) * 0.92);

  // Equal numbers stand in the order of the other side, so their lines cross less.
  const sort = (side: "before" | "after", other: "before" | "after") =>
    known.filter((item) => item[side] !== null).sort((a, b) => b[side]! - a[side]! || (b[other] ?? 0) - (a[other] ?? 0));
  const [left, right] = [sort("before", "after"), sort("after", "before")];
  const target: Record<string, number> = {};
  for (const [side, items] of [["before", left], ["after", right]] as const) {
    const spots = moveApart(items.map((item) => place(item[side]!) * height), gap, height);
    items.forEach((item, index) => {
      target[`${side} ${item.label}`] = place(item[side]!) * 100;
      target[`${side} name ${item.label}`] = (spots[index] / height) * 100;
    });
  }
  const now = useTween(target, 400);
  // A small chart names both sides only when the lines still have enough room between the names.
  const longest = (items: SlopeChartItem[], side: "before" | "after") => Math.max(0, ...items.map((item) => textWidth(`${item.label} ${write(item[side]!)}`)));
  const named = width - longest(left, "before") - longest(right, "after") >= 90;

  // From top to bottom, first by the left side and then the ones that are new.
  const items = [...left, ...right.filter(({ before }) => before === null)];
  const describe = (item: SlopeChartItem) =>
    `${item.label}: ${[item.before === null ? "" : `${names.before} ${write(item.before)}`, item.after === null ? "" : `${names.after} ${write(item.after)}`, readChange(item)].filter(Boolean).join(", ")}`;
  const { active, setActive, slider } = useScrub({
    label,
    count: items.length,
    start: Math.max(items.findIndex((item) => item.label === focus), 0),
    describe: (index) => (items[index] ? describe(items[index]) : ""),
    down: true,
  });

  if (items.length === 0) {
    return (
      <figure data-slot="slope-chart" className={cn("grid h-80 w-full place-items-center text-sm text-muted-foreground", className)} style={style} {...props}>
        No numbers yet
      </figure>
    );
  }

  const first = active === undefined ? focus : items[active].label;
  const strong = items.some((item) => item.label === first) ? first : undefined;
  const tone = (name: string) => cn("transition-colors duration-150 motion-reduce:transition-none", name === strong ? "text-foreground" : strong === undefined || (active === undefined && focus) ? "text-muted-foreground" : "text-muted-foreground/70");

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const plot = event.currentTarget.querySelector("[data-plot]")!.getBoundingClientRect();
    const across = Math.min(Math.max((event.clientX - plot.left) / plot.width, 0), 1);
    const down = ((event.clientY - box.top) / box.height) * 100;
    // Beside the lines, the names count. Between them, the nearest line.
    const beside = event.clientX < plot.left - 12 ? "before name" : event.clientX > plot.right + 12 ? "after name" : undefined;
    const away = items.map(({ label: name }) => {
      const [from, to] = beside ? [now[`${beside} ${name}`], now[`${beside} ${name}`]] : [now[`before ${name}`] ?? now[`after ${name}`], now[`after ${name}`] ?? now[`before ${name}`]];
      return from === undefined ? Infinity : Math.abs(from + (to - from) * across - down);
    });
    const best = away.indexOf(Math.min(...away));
    setActive((away[best] / 100) * box.height < 28 ? best : undefined);
  }

  return (
    // It grows when there are more names than fit in its height.
    <figure data-slot="slope-chart" className={cn("@container flex h-80 w-full flex-col text-sm", className)} style={{ minHeight: Math.max(left.length, right.length) * gap + 64, ...style }} {...props}>
      <div
        {...slider}
        ref={ref}
        onPointerDown={point}
        onPointerMove={point}
        className="relative my-2 mt-9 grid min-h-0 flex-1 touch-pan-y grid-cols-[minmax(0,auto)_minmax(4.75rem,1fr)_minmax(0,auto)] text-xs @sm:text-sm rounded-sm outline-ring select-none focus-visible:outline-2 focus-visible:outline-offset-8"
      >
        <div aria-hidden="true" className="grid min-w-0">
          {left.map((item) => (
            <p key={item.label} className={cn("relative flex h-0 min-w-0 items-center justify-end gap-1 @sm:gap-1.5 whitespace-nowrap [grid-area:1/1]", tone(item.label))} style={{ top: `${now[`before name ${item.label}`]}%` }}>
              <span className={cn("truncate leading-5", item.label === strong && "font-semibold", !named && item.after !== null && "@max-sm:hidden")}>{item.label}</span>
              <span className="font-medium tabular-nums">{write(item.before!)}</span>
            </p>
          ))}
        </div>
        <div data-plot="" className="relative mx-2.5 @sm:mx-5">
          {(["before", "after"] as const).map((side) => (
            <span key={side} aria-hidden="true" className={cn("absolute -inset-y-1 w-px bg-border", side === "before" ? "left-0" : "right-0")}>
              <span className={cn("absolute bottom-full pb-2 text-xs whitespace-nowrap text-muted-foreground", side === "before" ? "right-0 translate-x-1/2" : "left-0 -translate-x-1/2")}>{names[side]}</span>
            </span>
          ))}
          {(["before", "after"] as const).map((side) => (
            <svg key={side} viewBox="0 0 16 100" preserveAspectRatio="none" className={cn("absolute top-0 h-full w-2 overflow-visible @sm:w-4", side === "before" ? "right-full" : "left-full -scale-x-100")} fill="none" aria-hidden="true">
              {(side === "before" ? left : right).map(({ label: name }) => {
                const [at, to] = [now[`${side} ${name}`], now[`${side} name ${name}`]];
                // Only a name that had to move far needs a line, from its point all the way to the name.
                return Math.abs(at - to) * height > 800 && <path key={name} d={`M16 ${at}L0 ${to}`} vectorEffect="non-scaling-stroke" className={name === strong ? "stroke-foreground/70" : "stroke-muted-foreground/60"} />;
              })}
            </svg>
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
            {/* The one in focus comes last, so it lies on top. */}
            {items
              .toSorted((a, b) => Number(a.label === strong) - Number(b.label === strong))
              .map(
                ({ label: name, before, after }) =>
                  before !== null &&
                  after !== null && (
                    <line
                      key={name}
                      y1={now[`before ${name}`]}
                      x2="100"
                      y2={now[`after ${name}`]}
                      strokeWidth={name === strong ? 3 : 1.5}
                      vectorEffect="non-scaling-stroke"
                      className={cn("transition-[stroke] duration-150 motion-reduce:transition-none", name === strong ? "stroke-chart-1" : active === undefined ? "stroke-muted-foreground/60" : "stroke-muted-foreground/35")}
                    />
                  ),
              )}
          </svg>
          {items.flatMap(({ label: name, before, after }) =>
            [before === null ? undefined : "before", after === null ? undefined : "after"].map(
              (side) =>
                side && (
                  <span
                    key={`${side} ${name}`}
                    aria-hidden="true"
                    className={cn("absolute -translate-1/2 rounded-full ring-2 ring-background", name === strong ? "z-1 size-3 bg-chart-1" : "size-2 bg-muted-foreground")}
                    style={{ left: side === "before" ? 0 : "100%", top: `${now[`${side} ${name}`]}%` }}
                  />
                ),
            ),
          )}
        </div>
        <div aria-hidden="true" className="grid min-w-0">
          {right.map((item) => (
            <p key={item.label} className={cn("relative flex h-0 min-w-0 items-center gap-1 @sm:gap-1.5 whitespace-nowrap [grid-area:1/1]", tone(item.label))} style={{ top: `${now[`after name ${item.label}`]}%` }}>
              <span className="font-medium tabular-nums">{write(item.after!)}</span>
              <span className={cn("max-w-28 truncate leading-5", item.label === strong && "font-semibold")}>{item.label}</span>
              <span className={cn("hidden text-xs tabular-nums @sm:inline", item.label === strong && "font-medium")}>{readChange(item)}</span>
            </p>
          ))}
        </div>
      </div>
      {/* A small chart needs the room for its lines, so it only says the change of the one in front. */}
      <p aria-hidden="true" className="mt-3 h-5 truncate text-center @sm:hidden">
        {strong !== undefined && (
          <>
            <span className="font-semibold">{strong}</span> <span className="text-muted-foreground tabular-nums">{readChange(items.find((item) => item.label === strong)!)}</span>
          </>
        )}
      </p>
      <ChartTable
        caption={label}
        head={["Name", names.before, names.after, "Change"]}
        rows={known.map((item) => [item.label, item.before === null ? "No number" : write(item.before), item.after === null ? "No number" : write(item.after), readChange(item)])}
      />
    </figure>
  );
}
