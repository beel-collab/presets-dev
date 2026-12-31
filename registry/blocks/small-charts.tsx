"use client";

import { type PointerEvent, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { getTicks } from "@/components/presets/chart-math";
import { ChartTable, LineMark, seriesLine, useScrub } from "@/components/presets/chart-parts";
import { EmptyState } from "@/components/presets/empty-state";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Skeleton } from "@/components/presets/skeleton";
import { isOutside, middleLine, oddness, rangeOf, type SmallSeries, stretches } from "@/components/presets/small-charts-math";
import { cn } from "@/lib/utils";

/** How many charts it starts with. */
const few = 12;

export interface SmallChartsProps {
  title: string;
  /** The days, such as "2026-12-23", oldest first. Leave it out while you load. */
  days?: string[];
  /** The things to compare. All of them have the same days. Leave it out while you load. */
  series?: SmallSeries[];
  /** The range that is all right. It is a band in every chart. Leave it out when there is none. */
  normal?: [low: number, high: number] | null;
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  /** Shows gray shapes, also when the days or the numbers are missing. */
  loading?: boolean;
  /** Says that loading did not work. */
  failed?: boolean;
  onRetry?: () => void;
  locale?: string;
}

const noDays: string[] = [];
const noSeries: SmallSeries[] = [];

export function SmallCharts({ title, days: givenDays, series: givenSeries, normal: given, format = { maximumFractionDigits: 1 }, loading, failed, onRetry, locale = "en-US" }: SmallChartsProps) {
  const [order, setOrder] = useState<"odd" | "name">("odd");
  /** The series that is drawn into all other charts. */
  const [pinned, setPinned] = useState<string>();
  const [long, setLong] = useState(false);
  const grid = useRef<HTMLUListElement>(null);
  /** Where the charts were before the order changed. */
  const places = useRef<Map<string, DOMRect>>(null);

  const days = givenDays ?? noDays;
  const series = givenSeries ?? noSeries;
  const normal = given ?? undefined;
  const { usual, byOdd, range } = useMemo(() => {
    const line = middleLine(series, days.length);
    const far = new Map(series.map((one) => [one, oddness(one, line)]));
    return { usual: line, byOdd: series.toSorted((a, b) => far.get(b)! - far.get(a)!), range: rangeOf(series, normal) };
  }, [series, days.length, normal]);

  const write = new Intl.NumberFormat(locale, format).format;
  const short = new Intl.NumberFormat(locale, { ...format, minimumFractionDigits: 0 }).format;
  const count = new Intl.NumberFormat(locale).format;
  const writeDay = (day: number) => new Date(days[day]).toLocaleDateString(locale, { month: "short", day: "numeric", timeZone: "UTC" });
  const read = (value?: number | null) => (typeof value === "number" ? write(value) : "No number");
  const limits = normal && `${short(normal[0])} to ${short(normal[1])}`;

  function describe(day: number) {
    if (!days[day]) return "";
    const outside = series.filter(({ values }) => isOutside(values[day], normal));
    const known = series.flatMap(({ values }) => values[day] ?? []);
    const spread = known.length ? `${writeDay(day)}: ${write(Math.min(...known))} to ${write(Math.max(...known))}` : `${writeDay(day)}: no numbers`;
    return normal ? `${spread}. ${outside.length === 0 ? "All are within" : `${count(outside.length)} of ${count(series.length)} ${outside.length === 1 ? "is" : "are"} outside of`} ${limits}` : spread;
  }
  const { active, setActive, slider } = useScrub({ label: "Day in all charts", count: days.length, start: days.length - 1, describe });

  useLayoutEffect(() => {
    const before = places.current;
    places.current = null;
    if (!before || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const cell of grid.current?.children ?? []) {
      const from = before.get((cell as HTMLElement).dataset.name ?? "");
      const to = cell.getBoundingClientRect();
      if (from) cell.animate([{ translate: `${from.left - to.left}px ${from.top - to.top}px` }, { translate: "0 0" }], { duration: 400, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
      else cell.animate({ opacity: [0, 1] }, { duration: 200 });
    }
  }, [order]);

  if (loading || failed || series.length === 0 || days.length === 0 || !range) return <Without title={title} loading={loading || (!failed && !(givenDays && givenSeries))} failed={failed} onRetry={onRetry} />;

  const ticks = getTicks(range[0], range[1], 6);
  const [low, high] = [ticks[0], ticks[ticks.length - 1]];
  const x = (day: number) => (days.length === 1 ? 50 : (day / (days.length - 1)) * 100);
  const y = (value: number) => 100 - ((value - low) / (high - low)) * 100;
  const collator = new Intl.Collator(locale, { numeric: true });
  const sorted = order === "odd" ? byOdd : series.toSorted((a, b) => collator.compare(a.name, b.name));
  const shown = long || sorted.length <= few + 3 ? sorted : sorted.slice(0, few);
  const other = series.find(({ name }) => name === pinned);
  const otherLine = stretches(other?.values ?? usual, x, y);
  const day = active ?? days.length - 1;
  const ever = series.filter(({ values }) => values.some((value) => isOutside(value, normal))).length;
  const summary = [series.length > 2 && `${byOdd[0].name} is the most different.`, normal && (ever === 0 ? `All stayed within ${limits}.` : `${count(ever)} of ${count(series.length)} left the range of ${limits}.`)].filter(Boolean).join(" ");

  function changeOrder(next: typeof order) {
    places.current = new Map([...(grid.current?.children ?? [])].map((cell) => [(cell as HTMLElement).dataset.name ?? "", cell.getBoundingClientRect()]));
    setOrder(next);
  }

  function point(event: PointerEvent<HTMLElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    setActive(Math.min(Math.max(Math.round(((event.clientX - left) / width) * (days.length - 1)), 0), days.length - 1));
  }

  return (
    <Card className="@container w-full max-w-5xl gap-0 overflow-hidden p-0">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 p-4 @lg:p-5">
        <div className="min-w-0 flex-1 basis-72 @max-lg:min-h-17">
          <h2 className="text-lg leading-7 font-semibold">{title}</h2>
          <p className="text-sm text-pretty text-muted-foreground tabular-nums">{active === undefined ? summary : `${describe(active)}.`}</p>
        </div>
        {series.length > 1 && (
          <SegmentedControl
            aria-label="Order"
            value={order}
            onValueChange={changeOrder}
            options={[
              { value: "odd", label: "Most different" },
              { value: "name", label: "By name" },
            ]}
            className="@max-lg:w-full"
          />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 pb-3 text-xs @max-md:gap-x-2.5 text-muted-foreground @lg:px-5">
        <span className="flex min-w-0 items-center gap-2 @max-md:gap-1.5">
          {series.length > 1 && (
            <>
              <LineMark index={2} />
              <span className="truncate">{other?.name ?? "Middle of all"}</span>
            </>
          )}
          {other && (
            <button
              type="button"
              onClick={() => {
                setPinned(undefined);
                // This button goes away, so the keyboard continues at the chart it was about.
                grid.current?.querySelector<HTMLElement>(`[data-name="${CSS.escape(other.name)}"] button`)?.focus({ preventScroll: true });
              }}
              className="-my-1 h-6 cursor-pointer rounded-(--radius-button) px-1.5 text-foreground outline-ring hover:bg-accent focus-visible:outline-2"
            >
              Clear
            </button>
          )}
        </span>
        {normal && (
          <span className="flex items-center gap-2 tabular-nums @max-md:gap-1.5">
            <span aria-hidden="true" className="h-3 w-4 rounded-[3px] bg-success/20" />
            {limits}
          </span>
        )}
        {ever > 0 && (
          <span className="flex items-center gap-2 @max-md:gap-1.5">
            <span aria-hidden="true" className="h-0.5 w-4 rounded-full bg-destructive" />
            <span>Left <span className="@max-md:hidden">the </span>range</span>
          </span>
        )}
      </div>

      {/* One slider for all charts, so the keyboard needs one stop and not one for each. */}
      <div className="px-4 pb-4 @lg:px-5">
        <div {...slider} onPointerMove={point} onPointerDown={point} className="relative flex h-11 cursor-ew-resize touch-pan-y items-start justify-between rounded-sm text-xs text-muted-foreground tabular-nums outline-ring select-none focus-visible:outline-2 focus-visible:outline-offset-4">
          <span className={cn("transition-opacity", x(day) < 45 && "opacity-0")}>{writeDay(0)}</span>
          <span className={cn("transition-opacity", x(day) > 55 && "opacity-0")}>{days.length > 1 && writeDay(days.length - 1)}</span>
          <span aria-hidden="true" className="absolute inset-x-0 bottom-1.25 h-1.5 rounded-full bg-input" />
          <span aria-hidden="true" className="absolute bottom-0 size-4 rounded-full border-4 border-primary bg-card" style={{ left: `${x(day)}%`, translate: `-${x(day)}%` }} />
          <span aria-hidden="true" className="absolute top-0 whitespace-nowrap text-foreground" style={{ left: `${x(day)}%`, translate: `-${x(day)}%` }}>
            Showing {writeDay(day)}
          </span>
        </div>
      </div>

      <ul ref={grid} aria-label={title} className="grid grid-cols-2 gap-x-4 gap-y-12 px-4 pb-6 @lg:px-5 @2xl:grid-cols-3 @2xl:gap-x-6 @4xl:grid-cols-4">
        {shown.map((one) => {
          const value = one.values[day];
          const isPinned = one.name === pinned;
          const outside = isOutside(value, normal);
          const left = one.values.some((number) => isOutside(number, normal));
          return (
            <li key={one.name} data-name={one.name} className="group/chart flex min-w-0 flex-col">
              <button
                type="button"
                aria-pressed={isPinned}
                title={isPinned ? undefined : `Draw ${one.name} into all charts`}
                onClick={() => setPinned(isPinned ? undefined : one.name)}
                className="-mx-1.5 mb-5 flex min-h-8 @max-lg:mb-6 w-[calc(100%+0.75rem)] cursor-pointer flex-wrap content-start items-center justify-between gap-x-1 rounded-md @lg:gap-x-2 px-1.5 text-left text-sm outline-ring transition-colors hover:bg-accent focus-visible:outline-2 aria-pressed:bg-muted"
              >
                <span className="max-w-full truncate font-medium">{one.name}</span>
                <Badge variant={outside ? "destructive" : "secondary"} className={cn("tabular-nums @max-lg:px-1.5", !outside && "bg-transparent px-0 text-muted-foreground @max-lg:px-0")}>
                  {outside && (
                    <svg viewBox="0 0 24 24" className="@max-lg:hidden" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 4 2.8 19.5h18.4zM12 10v4M12 17h.01" />
                    </svg>
                  )}
                  {typeof value === "number" ? write(value) : "None"}
                  {outside && <span className="sr-only">, outside of {limits}</span>}
                </Badge>
              </button>
              <div aria-hidden="true" onPointerMove={point} onPointerDown={point} onPointerLeave={(event) => event.pointerType === "mouse" && setActive(undefined)} onPointerCancel={() => setActive(undefined)} className="relative mt-auto h-20 w-full cursor-crosshair touch-pan-y select-none @2xl:h-24">
                {normal && <span className="absolute inset-x-0 rounded-sm bg-success/12" style={{ top: `${y(normal[1])}%`, bottom: `${100 - y(normal[0])}%` }} />}
                {[low, high].map((tick) => (
                  <span key={tick} className="absolute inset-x-0 h-px bg-border" style={{ top: `${y(tick)}%` }}>
                    {/* The scale is the same everywhere, so only the first chart of each line says it. */}
                    <span className={cn("absolute left-0 hidden text-xs text-muted-foreground tabular-nums group-nth-[2n+1]/chart:block @2xl:group-nth-[2n+1]/chart:hidden @2xl:group-nth-[3n+1]/chart:block @4xl:group-nth-[3n+1]/chart:hidden @4xl:group-nth-[4n+1]/chart:block", tick === low ? "top-1" : "bottom-1")}>{short(tick)}</span>
                  </span>
                ))}
                {active !== undefined && <span className="absolute inset-y-0 w-px bg-foreground/40" style={{ left: `${x(day)}%` }} />}
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  {!isPinned && series.length > 1 && otherLine.map((points) => <polyline key={points} points={points} strokeWidth="1.5" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" className={cn(seriesLine(2).tone, "transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none")} />)}
                  {stretches(one.values, x, y).map((points) => (
                    <polyline key={points} points={points} strokeWidth="2" vectorEffect="non-scaling-stroke" className={left ? "stroke-destructive" : "stroke-chart-1"} />
                  ))}
                </svg>
                {typeof value === "number" && <span className={cn("absolute size-2 -translate-1/2 rounded-full ring-2 ring-card", left ? "bg-destructive" : "bg-chart-1")} style={{ left: `${x(day)}%`, top: `${y(value)}%` }} />}
              </div>
            </li>
          );
        })}
      </ul>
      {sorted.length > few + 3 && (
        <div className="border-t p-2">
          <Button variant="ghost" size="sm" aria-expanded={long} onClick={() => setLong(!long)}>
            {long ? "Show fewer" : `Show ${count(sorted.length - few)} more`}
          </Button>
        </div>
      )}
      <ChartTable caption={title} head={["Day", ...series.map(({ name }) => name)]} rows={days.map((_, index) => [writeDay(index), ...series.map(({ values }) => read(values[index]))])} />
    </Card>
  );
}

/** What shows while there are no numbers: loading, a problem, or nothing yet. */
function Without({ title, loading, failed, onRetry }: Pick<SmallChartsProps, "title" | "loading" | "failed" | "onRetry">) {
  return (
    <Card aria-busy={loading} className="@container w-full max-w-5xl gap-0 overflow-hidden p-0">
      <h2 className="p-4 text-lg leading-7 font-semibold @lg:p-5">{title}</h2>
      {loading ? (
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 px-4 pt-5 pb-4 @lg:px-5 @2xl:grid-cols-3 @4xl:grid-cols-4">
          <span role="status" className="sr-only">
            Loading numbers
          </span>
          {Array.from({ length: few }, (_, index) => (
            <div key={index}>
              <Skeleton className="w-24 max-w-full" />
              <Skeleton className="mt-3 h-20 opacity-60 @2xl:h-24" />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          className="border-t"
          kind={failed ? "error" : "first"}
          title={failed ? "The numbers did not load" : "No numbers yet"}
          description={failed ? "Check your connection and try again." : "Each thing you measure gets its own small chart."}
          action={
            failed &&
            onRetry && (
              <Button variant="secondary" onClick={onRetry}>
                Try again
              </Button>
            )
          }
        />
      )}
    </Card>
  );
}
