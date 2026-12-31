"use client";

import { type ReactNode, useState } from "react";
import { AllRows, type AnalyticsListProps } from "@/components/presets/analytics-list";
import { addUp, dayTimes, type Metric, type Numbers, type SourceDays, type TimeWeek } from "@/components/presets/analytics-report";
import { BarChart } from "@/components/presets/bar-chart";
import { ringPoints } from "@/components/presets/chart-math";
import { ChartTable, seriesLine, Swatch } from "@/components/presets/chart-parts";
import { textWidth, useSize } from "@/components/presets/chart-scale";
import { layoutTreemap } from "@/components/presets/treemap-layout";
import { cn } from "@/lib/utils";

type ChartProps = Omit<AnalyticsListProps, "rows">;

const press = "cursor-pointer outline-ring transition-[background-color,opacity] focus-visible:outline-2 motion-reduce:transition-none";
const total = (metric: Metric, numbers: Numbers[]) => metric.of(addUp(numbers)) ?? 0;

function Nothing() {
  return <p className="text-sm text-muted-foreground">Nothing in these days</p>;
}

/** The names in the order in which people first saw them, from large to small. So a name keeps its color when the numbers change. */
function useOrder(rows: { name: string; size: number }[]) {
  const [order, setOrder] = useState<string[]>([]);
  const fresh = rows.filter(({ name, size }) => size > 0 && !order.includes(name));
  const all = fresh.length ? [...order, ...fresh.sort((a, b) => b.size - a.size).map(({ name }) => name)] : order;
  if (fresh.length) setOrder(all);
  return all;
}

/** The name of a color. Pressing it filters the page. */
function Key({ index, isChosen, isFaint, children, className, ...props }: { index: number; isChosen?: boolean; isFaint: boolean; children: ReactNode; className?: string; onClick?: () => void; onPointerEnter?: () => void; onPointerLeave?: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={isChosen}
      className={cn("flex h-8 min-w-0 items-center gap-2 rounded-md px-2 text-left text-sm hover:bg-accent @max-3xl/analytics:h-11", press, isFaint && "text-muted-foreground [&>:first-child]:opacity-40", isChosen && "bg-accent font-medium", className)}
      {...props}
    >
      <Swatch index={index} />
      {children}
    </button>
  );
}

/** How many sources have a color of their own. All others are one more. */
const most = 5;

export interface AnalyticsSourcesProps extends AnalyticsListProps {
  /** Every source, day by day. */
  sources: SourceDays[];
  /** The days to draw, as days ago. */
  newest: number;
  oldest: number;
  writeDay: (ago: number) => string;
}

/** Where visits come from, day by day. Longer times are drawn by week. */
export function AnalyticsSources({ sources, newest, oldest, writeDay, ...props }: AnalyticsSourcesProps) {
  const { title, metric, chosen, onToggle, locale } = props;
  const order = useOrder(sources.map(({ name, days }) => ({ name, size: addUp(days).visits })));
  const isIn = (name: string) => chosen.length === 0 || chosen.includes(name);
  const named = order.slice(0, most);
  const rest = order.slice(most);
  const restName = `${rest.length} ${rest.length === 1 ? "other" : "others"}`;
  const daysOf = (names: string[], from: number, to: number) => sources.filter(({ name }) => names.includes(name)).flatMap(({ days }) => days.slice(from, to + 1));

  const step = oldest - newest >= 31 ? 7 : 1;
  const bars = Array.from({ length: Math.ceil((oldest - newest + 1) / step) }, (_, index) => {
    const from = newest + index * step;
    const to = Math.min(from + step - 1, oldest);
    return { label: writeDay(to), value: [...named.map((name) => total(metric, daysOf([name], from, to))), ...(rest.length ? [total(metric, daysOf(rest.filter(isIn), from, to))] : [])] };
  }).reverse();
  const series = rest.length ? [...named, restName] : named;
  const isRestIn = rest.some(isIn);
  const write = new Intl.NumberFormat(locale, metric.format).format;

  if (!bars.some(({ value }) => value.some((number) => number > 0))) return <Nothing />;
  return (
    <div className="flex h-full flex-col">
      <div role="group" aria-label={title} className="-mx-2 mb-3 flex flex-wrap gap-x-1">
        {named.map((name, index) => (
          <Key key={name} index={index} isChosen={chosen.includes(name)} isFaint={!isIn(name)} onClick={() => onToggle(name)}>
            <span className="truncate">{name}</span>
            <span className="text-muted-foreground tabular-nums">{write(total(metric, daysOf([name], newest, oldest)))}</span>
          </Key>
        ))}
        {rest.length > 0 && (
          <AllRows {...props}>
            <button type="button" className={cn("flex h-8 items-center gap-2 rounded-md px-2 text-sm hover:bg-accent @max-3xl/analytics:h-11", press, !isRestIn && "text-muted-foreground [&>:first-child]:opacity-40")}>
              <Swatch index={most} />
              <span className="underline decoration-foreground/30 underline-offset-4">{restName}</span>
            </button>
          </AllRows>
        )}
      </div>
      <BarChart
        label={`${title}, ${metric.name} by ${step === 1 ? "day" : "week"}`}
        data={bars}
        series={series}
        without={series.filter((name, index) => (index < named.length ? !isIn(name) : !isRestIn))}
        legend={false}
        stacked
        format={metric.format}
        locale={locale}
        className="h-auto min-h-64 flex-1"
      />
    </div>
  );
}

/** The parts of a whole as a ring. The middle has the whole, or the part people point at. */
export function AnalyticsRing({ title, rows, metric, chosen, onToggle, locale }: AnalyticsListProps) {
  const [pointed, setPointed] = useState<string>();
  const order = useOrder(rows.map(({ name, now }) => ({ name, size: now.visits })));
  const parts = order.map((name, index) => ({ name, index, value: metric.of(rows.find((row) => row.name === name)?.now ?? addUp([])) ?? 0 }));
  const all = parts.reduce((sum, { value }) => sum + value, 0);
  const write = new Intl.NumberFormat(locale, metric.format).format;
  const percent = new Intl.NumberFormat(locale, { style: "percent" }).format;
  const isIn = (name: string) => (pointed ? name === pointed : chosen.length === 0 || chosen.includes(name));
  const inside = parts.filter(({ name }) => isIn(name));
  const share = inside.reduce((sum, { value }) => sum + value, 0);

  if (all === 0) return <Nothing />;
  return (
    <div className="flex h-full flex-col items-center justify-between gap-4">
      {/* The names below do the same for the keyboard and for screen readers. */}
      <div aria-hidden="true" className="relative my-auto w-full max-w-52">
        <svg viewBox="0 0 100 100" className="block w-full">
          {parts.map(({ name, index, value }) => {
            const start = parts.slice(0, index).reduce((sum, part) => sum + part.value, 0);
            return (
              value > 0 && (
                <polygon
                  key={name}
                  points={ringPoints((start / all) * 360, ((start + value) / all) * 360, 35, 50, value < all ? 1.2 : 0).join(" ")}
                  onClick={() => onToggle(name)}
                  onPointerEnter={(event) => event.pointerType === "mouse" && setPointed(name)}
                  onPointerLeave={() => setPointed(undefined)}
                  className={cn("cursor-pointer transition-opacity motion-reduce:transition-none", seriesLine(index).fill, !isIn(name) && "opacity-30")}
                />
              )
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-semibold tracking-tight tabular-nums">{write(share)}</span>
          <span className="max-w-28 truncate text-sm text-muted-foreground">{inside.length === 1 ? inside[0].name : metric.name}</span>
        </div>
      </div>
      <div role="group" aria-label={title} className="-mx-2 w-[calc(100%+1rem)]">
        {parts.map(({ name, index, value }) => (
          <Key
            key={name}
            index={index}
            isChosen={chosen.includes(name)}
            isFaint={chosen.length > 0 && !chosen.includes(name)}
            onClick={() => onToggle(name)}
            onPointerEnter={() => setPointed(name)}
            onPointerLeave={() => setPointed(undefined)}
            className="w-full"
          >
            <span className="min-w-0 flex-1 truncate">{name}</span>
            <span className="text-muted-foreground tabular-nums">{write(value)}</span>
            <span className="w-10 text-right font-medium tabular-nums">{percent(value / all)}</span>
          </Key>
        ))}
      </div>
    </div>
  );
}

/** How the name and the number fit into a box. A long name may take two lines. */
function fitText(name: string, number: string, wide: number, high: number) {
  const isWide = textWidth(name) <= wide;
  const lines = isWide ? 1 : 2;
  const hasName = high >= lines * 16 && (isWide || (name.includes(" ") && name.split(" ").every((word) => textWidth(word) <= wide)));
  return { isWide, hasName, hasNumber: hasName && high >= (lines + 1) * 16 && textWidth(number) <= wide };
}

/** Boxes as large as their numbers. A box that is too small for its name shows it when people point at it. */
export function AnalyticsTiles({ title, rows, metric, chosen, onToggle, locale }: AnalyticsListProps) {
  const { width, height, ref } = useSize({ width: 340, height: 300 });
  const tiles = rows
    .map(({ name, now }) => ({ name, value: metric.of(now) ?? 0 }))
    .filter(({ value }) => value > 0)
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
  const all = tiles.reduce((sum, { value }) => sum + value, 0);
  const write = new Intl.NumberFormat(locale, metric.format).format;
  const percent = new Intl.NumberFormat(locale, { style: "percent" }).format;

  if (all === 0) return <Nothing />;
  // Wider boxes have more room for names. The layout with the most names wins, and between equals the one closest to squares.
  const layouts = [1, 0.8, 0.6, 0.5, 0.4].map((squeeze) => {
    const areas = layoutTreemap(tiles.map(({ value }) => value), width * squeeze, height);
    const texts = tiles.map(({ name, value }, index) => fitText(name, write(value), (areas[index].width / 100) * width - 18, (areas[index].height / 100) * height - 14));
    return { areas, texts, names: texts.filter(({ hasName }) => hasName).length };
  });
  const { areas, texts } = layouts.reduce((best, layout) => (layout.names > best.names ? layout : best));
  return (
    <div ref={ref} role="group" aria-label={title} className="relative -m-px h-full min-h-72">
      {tiles.map(({ name, value }, index) => {
        const area = areas[index];
        const { isWide, hasName, hasNumber } = texts[index];
        const isChosen = chosen.includes(name);
        // The others step back, but people can still read them.
        const isFaint = chosen.length > 0 && !isChosen;
        return (
          <button
            key={name}
            type="button"
            aria-label={`${name}, ${write(value)}, ${percent(value / all)}`}
            aria-pressed={isChosen}
            title={`${name}: ${write(value)}, ${percent(value / all)}`}
            onClick={() => onToggle(name)}
            className={cn("group absolute p-px text-left focus-visible:z-10", press, "transition-[left,top,width,height] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]", isFaint && "text-muted-foreground")}
            style={{ left: `${area.x}%`, top: `${area.y}%`, width: `${area.width}%`, height: `${area.height}%` }}
          >
            {/* The larger the number, the stronger the color. */}
            <span
              className={cn("flex size-full flex-col overflow-hidden rounded-md px-2 py-1.5 text-xs leading-4 transition-[filter] group-hover:brightness-95 dark:group-hover:brightness-115", isChosen && "ring-2 ring-foreground ring-inset")}
              style={{ background: `color-mix(in oklab, var(--chart-1) ${Math.round((12 + 36 * (value / tiles[0].value)) * (isFaint ? 0.25 : 1))}%, var(--card))` }}
            >
              {hasName && <span className={cn("font-medium", isWide && "whitespace-nowrap")}>{name}</span>}
              {hasNumber && <span className="tabular-nums">{write(value)}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export interface AnalyticsWeekProps extends ChartProps {
  times: TimeWeek[];
  /** The newest complete day, such as "2026-12-20". */
  newestDay: string;
}

/** Times of day by day of the week. Pressing a time filters the page. */
export function AnalyticsWeek({ title, times, newestDay, metric, chosen, onToggle, locale }: AnalyticsWeekProps) {
  const newest = new Date(`${newestDay}T00:00:00Z`);
  // Monday comes first. Each column finds its place in the report, which counts back from the newest day.
  const columns = [1, 2, 3, 4, 5, 6, 0].map((weekday) => {
    const ago = (newest.getUTCDay() - weekday + 7) % 7;
    const day = new Date(newest.getTime() - ago * 86_400_000);
    const write = (length: "short" | "long") => new Intl.DateTimeFormat(locale, { weekday: length, timeZone: "UTC" }).format(day);
    return { ago, short: write("short"), long: write("long") };
  });
  const place = (name: string) => (dayTimes.includes(name) ? dayTimes.indexOf(name) : dayTimes.length);
  const rows = times.map(({ name, weekdays }) => ({ name, all: total(metric, weekdays), cells: columns.map(({ ago }) => total(metric, [weekdays[ago]])) })).sort((a, b) => place(a.name) - place(b.name));
  const highest = Math.max(...rows.flatMap(({ cells }) => cells), 0);
  const write = new Intl.NumberFormat(locale, metric.format).format;
  // The cells are small, so 1,240 becomes 1.2K and the currency stands only in the title.
  const short = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });

  if (highest === 0) return <Nothing />;
  return (
    <div className="flex h-full flex-col text-xs">
      <div aria-hidden="true" className="mb-1 grid grid-cols-[4.25rem_repeat(7,minmax(0,1fr))] text-center text-muted-foreground">
        <span />
        {columns.map((column) => (
          <span key={column.long}>{column.short}</span>
        ))}
      </div>
      <div role="group" aria-label={title} className="-mx-2 flex min-h-60 flex-1 flex-col">
        {rows.map(({ name, all, cells }) => {
          const isFaint = chosen.length > 0 && !chosen.includes(name);
          return (
            <button
              key={name}
              type="button"
              aria-label={`${name}, ${write(all)}`}
              aria-pressed={chosen.includes(name)}
              onClick={() => onToggle(name)}
              className={cn("grid max-h-16 flex-1 grid-cols-[4.25rem_repeat(7,minmax(0,1fr))] items-stretch rounded-md px-2 hover:bg-accent", press, isFaint && "text-muted-foreground")}
            >
              <span className={cn("self-center text-left", chosen.includes(name) && "font-semibold")}>{name}</span>
              {cells.map((value, index) => (
                <span key={columns[index].long} className="p-px">
                  <span className="grid size-full place-items-center rounded-sm tabular-nums" style={{ background: `color-mix(in oklab, var(--chart-1) ${Math.round((6 + 50 * (value / highest)) * (isFaint ? 0.25 : 1))}%, var(--card))` }}>
                    {value > 0 && short.format(value)}
                  </span>
                </span>
              ))}
            </button>
          );
        })}
      </div>
      <ChartTable caption={`${title}, ${metric.name}`} head={["Time", ...columns.map((column) => column.long)]} rows={rows.map(({ name, cells }) => [name, ...cells.map((value) => write(value))])} />
    </div>
  );
}
