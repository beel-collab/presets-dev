"use client";

import type { ComponentProps, PointerEvent } from "react";
import { getTicks, smallestStep, writeTicks } from "@/components/presets/chart-math";
import { ChartTable, ChartTip, seriesFill, Swatch, useScrub } from "@/components/presets/chart-parts";
import { cn } from "@/lib/utils";

export interface BarChartItem {
  /** What the bar stands for, such as "Germany". */
  label: string;
  /** One number, or one for each series. Use null when there is no number. */
  value: number | null | (number | null)[];
}

export interface BarChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "Orders by country". Screen readers say it. */
  label: string;
  data: BarChartItem[];
  /** The names of the series, in the same order as the numbers. Needed when an item has more than one number. */
  series?: string[];
  /** The names of series to leave out. The others keep their colors. */
  without?: string[];
  /** Set it to false when the names of the series already stand next to the chart. */
  legend?: boolean;
  /** Puts the series of an item on top of each other. Use it when they add up to a whole. */
  stacked?: boolean;
  /** Bars that go to the right. Best for long names and for many items. */
  horizontal?: boolean;
  /** Draws a line at the average. For one series, or for the totals of a stacked chart. */
  average?: boolean;
  /** The label of the item the chart is about. The others are lighter until people point at them. */
  highlight?: string;
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

const sum = (numbers: number[]) => numbers.reduce((total, number) => total + number, 0);
const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

/** The dashes stand behind the bars. Each bar that is clearly longer has them once more on itself, in the color of the card. */
function AverageLine({ at, horizontal, className }: { at: number; horizontal: boolean; className: string }) {
  return (
    <span
      className={cn("absolute top-0 left-0 border-dashed transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", horizontal ? "h-full border-l-[1.5px]" : "w-full border-t-[1.5px]", className)}
      style={{ transform: horizontal ? `translateX(${at}cqw)` : `translateY(${100 - at}cqh)` }}
    />
  );
}

export function BarChart({ label, data, series, without = [], legend = true, stacked = false, horizontal = false, average = false, highlight, format, locale = "en-US", className, style, ...props }: BarChartProps) {
  const isShown = (index: number) => !series || !without.includes(series[index]);
  const items = data.map((item) => ({ label: item.label, values: (Array.isArray(item.value) ? item.value : [item.value]).map((value, index) => (isShown(index) ? value : null)) }));
  const count = Math.max(series?.length ?? 1, 1);
  const several = count > 1;
  /** The places of the series that are not left out. */
  const places = Array.from({ length: count }, (_, index) => index).filter(isShown);
  const write = new Intl.NumberFormat(locale, format).format;
  const read = (value: number | null | undefined) => (isNumber(value) ? write(value) : "No number");
  const totals = items.map(({ values }) => (values.some(isNumber) ? sum(values.filter(isNumber)) : null));
  const known = totals.filter(isNumber);
  const mean = average && known.length > 1 && (stacked || !several) ? sum(known) / known.length : undefined;

  const { active, setActive, slider } = useScrub({
    label,
    count: items.length,
    down: horizontal,
    describe: (index) => {
      const item = items[index];
      if (!item) return "";
      if (!several) return `${item.label}: ${[read(item.values[0]), compare(index)].filter(Boolean).join(", ")}`;
      const each = places.map((at) => `${series![at]} ${read(item.values[at])}`).join(", ");
      return `${item.label}: ${each}${stacked ? `, total ${read(totals[index])}` : ""}`;
    },
  });

  /** How far an item is from the average, such as "18% above average". */
  function compare(index: number) {
    const total = totals[index];
    if (!isNumber(total) || !mean || mean < 0 || total < 0) return undefined;
    const share = Math.round((total / mean - 1) * 100);
    return share === 0 ? "About average" : `${new Intl.NumberFormat(locale, { style: "percent" }).format(Math.abs(share) / 100)} ${share > 0 ? "above" : "below"} average`;
  }

  if (known.length === 0) {
    return (
      <figure data-slot="bar-chart" className={cn("grid h-64 w-full place-items-center text-sm text-muted-foreground", className)} style={style} {...props}>
        No numbers yet
      </figure>
    );
  }

  const ends = items.flatMap(({ values }) => {
    const numbers = values.filter(isNumber);
    return stacked ? [sum(numbers.filter((n) => n > 0)), sum(numbers.filter((n) => n < 0))] : numbers;
  });
  // One horizontal series has its numbers beside the bars, so it needs no scale.
  const beside = horizontal && !several;
  const ticks = getTicks(Math.min(...ends, 0), Math.max(...ends, 0), 4, smallestStep(locale, format));
  const [bottom, top] = beside ? [Math.min(...ends, 0), Math.max(...ends, 0) || (Math.min(...ends, 0) < 0 ? 0 : 1)] : [ticks[0], ticks[ticks.length - 1]];
  const at = (number: number) => ((number - bottom) / (top - bottom)) * 100;
  /** Room for the longest number on one side of the bars. */
  const room = (negative: boolean) => {
    const texts = items.filter(({ values: [value] }) => (isNumber(value) && value < 0) === negative).map(({ values }) => read(values[0]).length);
    return texts.length ? `calc(${Math.max(...texts)}ch + 8px)` : 0;
  };

  /** Bars fill their whole track and are cut to size. That way a change moves the ends without moving the layout. */
  function cut(from: number, to: number, outer: boolean) {
    const [low, high] = [at(Math.min(from, to)), at(Math.max(from, to))];
    const gap = stacked && several ? 1 : 0;
    // Even a very small number stays visible.
    const start = to < from ? `min(${low}%, ${high}% - 2px)` : `${low}% + ${from === 0 ? 0 : gap}px`;
    const end = to < from ? `${100 - high}% + ${from === 0 ? 0 : gap}px` : `min(${100 - high}%, ${100 - low}% - 2px)`;
    const r = outer ? "6px" : "0px";
    const flip = to < from;
    const corners = horizontal ? (flip ? `${r} 0px 0px ${r}` : `0px ${r} ${r} 0px`) : flip ? `0px 0px ${r} ${r}` : `${r} ${r} 0px 0px`;
    // A number next to a bar must not lie on the part that is cut off, or contrast checks read it as text on the bar.
    if (beside) return { marginLeft: `calc(${start})`, marginRight: `calc(${end})`, borderRadius: corners };
    return { clipPath: horizontal ? `inset(0 calc(${end}) 0 calc(${start}) round ${corners})` : `inset(calc(${end}) 0 calc(${start}) 0 round ${corners})` };
  }

  function bars(values: (number | null)[]) {
    let [up, down] = [0, 0];
    const last = { up: values.findLastIndex((v) => isNumber(v) && v > 0), down: values.findLastIndex((v) => isNumber(v) && v < 0) };
    return Array.from({ length: count }, (_, index) => {
      const value = values[index];
      const number = isNumber(value) ? value : 0;
      const from = stacked ? (number < 0 ? down : up) : 0;
      if (number < 0) down += number;
      else up += number;
      return (
        <span
          key={index}
          className={cn(
            "transition-[clip-path,margin,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
            stacked ? "absolute inset-0" : "relative min-h-0 min-w-0 flex-1",
            // A loss gets its own color, unless the colors already stand for the series.
            seriesFill(!several && number < 0 ? 1 : index),
            number === 0 && "opacity-0",
          )}
          style={cut(from, from + number, !stacked || index === last.up || index === last.down)}
        >
          {/* Not on a bar that ends right at the line, because the dashes would bite into its round end. */}
          {mean !== undefined && at(sum(values.filter(isNumber))) - at(mean) > 4 && <AverageLine at={at(mean) - (beside ? at(Math.min(from, from + number)) : 0)} horizontal={horizontal} className="border-card" />}
        </span>
      );
    });
  }

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const part = horizontal ? (event.clientY - box.top) / box.height : (event.clientX - box.left) / box.width;
    setActive(Math.min(Math.max(Math.floor(part * items.length), 0), items.length - 1));
  }

  const every = Math.ceil(items.length / 12);
  // On a phone, seven names of three letters still fit. Longer ones need more room.
  const wide = items.length > (items.every((item) => item.label.length <= 3) ? 8 : 6);
  const shown = active === undefined ? undefined : items[active];
  const band = active === undefined ? [0, 0] : [(active / items.length) * 100, ((active + 1) / items.length) * 100];
  const farthest = active === undefined ? 0 : at(stacked ? sum(items[active].values.filter(isNumber).filter((n) => n > 0)) : Math.max(0, ...items[active].values.filter(isNumber)));

  function tipPlace() {
    if (!horizontal) return band[0] + band[1] > 100 ? `translate(calc(${band[0]}cqw - 100% - 4px), 0)` : `translate(calc(${band[1]}cqw + 4px), 0)`;
    const y = band[0] + band[1] > 100 ? `calc(${band[0]}cqh - 100% - 2px)` : `calc(${band[1]}cqh + 2px)`;
    return `translate(calc(${farthest}cqw - ${farthest}%), ${y})`;
  }

  return (
    <figure data-slot="bar-chart" className={cn("@container relative flex w-full flex-col text-xs", horizontal ? "h-auto" : "h-64", className)} style={style} {...props}>
      {((several && legend) || mean !== undefined) && (
        <div aria-hidden="true" className="mb-5 flex flex-wrap gap-x-5 gap-y-1 text-muted-foreground">
          {several &&
            legend &&
            places.map((index) => (
              <span key={series![index]} className="flex items-center gap-2">
                <Swatch index={index} />
                {series![index]}
              </span>
            ))}
          {mean !== undefined && (
            <span className="flex items-center gap-2">
              <span className="w-4 border-t-[1.5px] border-dashed border-muted-foreground" />
              Average <span className="text-foreground tabular-nums">{write(mean)}</span>
            </span>
          )}
        </div>
      )}
      <div className={cn("flex min-h-0 flex-1 gap-3", !horizontal && "pt-2")}>
        {horizontal ? (
          <div aria-hidden="true" className="grid max-w-[40%] shrink-0 auto-rows-fr text-right text-sm">
            {items.map((item, index) => (
              <span key={`${item.label} ${index}`} className={cn("flex min-w-0 items-center justify-end transition-colors", active === index ? "text-foreground" : "text-muted-foreground")}>
                <span className="line-clamp-2 leading-tight wrap-anywhere">{item.label}</span>
              </span>
            ))}
          </div>
        ) : (
          <div aria-hidden="true" className="flex flex-col-reverse justify-between text-right text-muted-foreground tabular-nums">
            {writeTicks(ticks, locale, format).map((tick, index) => (
              <span key={ticks[index]} className="flex h-0 items-center justify-end">
                {tick}
              </span>
            ))}
          </div>
        )}
        <div
          {...slider}
          onPointerDown={point}
          onPointerMove={point}
          className="relative min-w-0 flex-1 touch-pan-y rounded-sm outline-ring select-none focus-visible:outline-2 focus-visible:outline-offset-4"
          style={horizontal ? { minHeight: `${items.length * (several && !stacked ? count * 0.75 + 1 : 2.25)}rem` } : undefined}
        >
          {/* The room for the drawing. Horizontal bars leave space at the end for their numbers. */}
          <div className="absolute inset-0 text-sm tabular-nums [container-type:size]" style={beside ? { left: room(true), right: room(false) } : undefined}>
            {!beside &&
              ticks.map((tick) => (
                <span key={tick} className={cn("absolute bg-border", horizontal ? "inset-y-0 w-px" : "inset-x-0 h-px")} style={horizontal ? { left: `${at(tick)}%` } : { bottom: `${at(tick)}%` }} />
              ))}
            {mean !== undefined && <AverageLine at={at(mean)} horizontal={horizontal} className="border-muted-foreground" />}
            <div className={cn("absolute inset-0 flex", horizontal && "flex-col")}>
              {items.map((item, index) => {
                const value = item.values[0];
                return (
                  <div
                    key={`${item.label} ${index}`}
                    className={cn(
                      "relative flex min-h-0 min-w-0 flex-1 items-stretch justify-center transition-opacity duration-150 motion-reduce:transition-none",
                      horizontal && "flex-col",
                      (active === undefined ? highlight !== undefined && highlight !== item.label : active !== index) && "opacity-35",
                    )}
                  >
                    <div
                      className={cn(
                        "relative flex",
                        horizontal ? "w-full flex-col" : "h-full",
                        items.length > 40 ? (horizontal ? "h-[84%]" : "w-[84%]") : horizontal ? "h-[60%]" : "w-[62%]",
                        !several || stacked ? (horizontal ? "max-h-5" : "max-w-10") : horizontal ? "h-[72%] gap-0.5" : "w-[72%] max-w-24 gap-0.5",
                      )}
                    >
                      {bars(item.values)}
                    </div>
                    {beside && (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute top-1/2 left-0 whitespace-nowrap transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                          !isNumber(value) && "text-muted-foreground",
                        )}
                        style={{ transform: `translate(calc(${at(isNumber(value) ? value : 0)}cqw ${isNumber(value) && value < 0 ? "- 100% - 8px" : "+ 8px"}), -50%)` }}
                      >
                        {isNumber(value) ? write(value) : "No number"}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            {horizontal &&
              !beside &&
              writeTicks(ticks, locale, format).map((tick, index) => (
                <span
                  key={ticks[index]}
                  aria-hidden="true"
                  className={cn(
                    "absolute top-full mt-2 text-xs text-muted-foreground",
                    index === ticks.length - 1 ? "-translate-x-full" : index > 0 && "-translate-x-1/2",
                    (ticks.length - 1 - index) % 2 === 1 && "@max-md:hidden",
                  )}
                  style={{ left: `${at(ticks[index])}%` }}
                >
                  {tick}
                </span>
              ))}
            {bottom < 0 && <span className={cn("absolute bg-foreground/40", horizontal ? "inset-y-0 w-px" : "inset-x-0 h-px")} style={horizontal ? { left: `${at(0)}%` } : { bottom: `${at(0)}%` }} />}
            {active !== undefined && shown && (!beside || compare(active)) && (
              <ChartTip
                title={shown.label}
                transform={tipPlace()}
                rows={[
                  ...places.map((index) => ({ value: read(shown.values[index]), name: several ? series![index] : undefined, mark: several && <Swatch index={index} /> })),
                  ...(several && stacked ? [{ value: read(totals[active]), name: "Total" }] : []),
                ]}
                note={compare(active)}
              />
            )}
          </div>
        </div>
      </div>
      {horizontal && !beside && <div className="h-7 shrink-0" />}
      {!horizontal && (
        // The same columns as the bars. The scale on the left is repeated without being seen, so both start at the same place.
        <div aria-hidden="true" className="mt-3 flex shrink-0 gap-3 text-muted-foreground">
          <div className="invisible grid h-0 text-right tabular-nums">
            {writeTicks(ticks, locale, format).map((tick) => (
              <span key={tick} className="h-0">
                {tick}
              </span>
            ))}
          </div>
          <div className={cn("flex min-w-0 flex-1", items.some((item) => item.label.length > 6) ? "h-8" : "h-4")}>
            {items.map((item, index) => (
              <span key={`${item.label} ${index}`} className={cn("relative min-w-0 flex-1 text-center transition-colors", active === index && "text-foreground")}>
                {index % every === 0 && (
                  <span
                    className={cn(
                      "absolute px-0.5",
                      every > 1 && index === 0 ? "left-0" : every > 1 && index === items.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2",
                      every > 1 ? "whitespace-nowrap" : "line-clamp-2 w-full leading-4 wrap-break-word",
                      wide && (index / every) % (every > 1 ? 3 : 2) > 0 && "@max-md:hidden",
                      wide && every === 1 && "@max-md:w-[200%]",
                    )}
                  >
                    {item.label}
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      )}
      <ChartTable
        caption={label}
        head={["Name", ...(several ? places.map((index) => series![index]) : [label]), ...(several && stacked ? ["Total"] : [])]}
        rows={items.map(({ label: name, values }, row) => [name, ...places.map((index) => read(values[index])), ...(several && stacked ? [read(totals[row])] : [])])}
      />
    </figure>
  );
}
