"use client";

import { type ReactNode, useId, useState } from "react";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { getShares, writeShare } from "@/components/presets/chart-math";
import { seriesFill } from "@/components/presets/chart-parts";
import { EmptyState } from "@/components/presets/empty-state";
import { MetricChart, type Stretch } from "@/components/presets/metric-explorer-chart";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

/** What one group did on one day. */
export interface MetricRow {
  /** Year, month and day, such as "2026-12-20". */
  date: string;
  /** What the numbers are split by, such as a shop or a country. */
  group: string;
  values: Record<string, number>;
}

export interface Metric {
  name: string;
  /** Gets the values of all chosen days and groups, already added up. */
  of: (sums: Record<string, number>) => number;
  /** The groups add up to the whole, so each one has a share. Leave it out for averages. */
  adds?: boolean;
  /** A smaller number is good news, such as for waste or waiting time. */
  lessIsBetter?: boolean;
  format?: Intl.NumberFormatOptions;
}

/** In days. Whole weeks, so a Saturday is always compared with a Saturday. */
const ranges = [
  { days: 7, label: "1 week" },
  { days: 28, label: "4 weeks" },
  { days: 84, label: "12 weeks" },
];
const dayLength = 86_400_000;

export interface MetricExplorerProps {
  title: string;
  /** Two to four numbers. */
  metrics: Metric[];
  /** One row for each day and group. A day without rows shows as missing. Leave it out while you load. */
  rows?: MetricRow[];
  /** What the groups are, such as "shop". */
  groupName: string;
  /** Shows gray shapes, also when the rows are missing. */
  loading?: boolean;
  /** Says that loading did not work. */
  failed?: boolean;
  onRetry?: () => void;
  locale?: string;
}

export function MetricExplorer({ title, metrics, rows, groupName, loading, failed, onRetry, locale = "en-US" }: MetricExplorerProps) {
  const [open, setOpen] = useState<string | undefined>(metrics[0]?.name);
  const [range, setRange] = useState(28);
  const [compare, setCompare] = useState(true);
  const [chosen, setGroup] = useState<string>();
  const [stretch, setStretch] = useState<Stretch>();
  const [pointed, setPointed] = useState<number>();
  const panel = useId();
  // The panel keeps its last chart while it closes.
  const [lastOpen, setLastOpen] = useState(open);
  if (open && open !== lastOpen) setLastOpen(open);

  if (loading || failed || !rows?.length || metrics.length === 0) return <Without title={title} loading={loading || (!rows && !failed)} failed={failed} onRetry={onRetry} />;

  const newest = rows.reduce((latest, { date }) => Math.max(latest, Date.parse(date)), -Infinity);
  const groups = [...new Set(rows.map((row) => row.group))];
  // New rows can come without the group people chose.
  const group = groups.find((name) => name === chosen);
  /** The rows of each day. 0 is the newest day. */
  const days: MetricRow[][] = [];
  for (const row of rows) (days[Math.round((newest - Date.parse(row.date)) / dayLength)] ??= []).push(row);

  /** A metric over some days. It is null when there are no rows, or nothing to divide by. */
  function measure({ of }: Metric, from: number, to: number, only = group) {
    const sums: Record<string, number> = {};
    for (let day = from; day <= to; day++)
      for (const row of days[day] ?? []) if (!only || row.group === only) for (const [name, value] of Object.entries(row.values)) sums[name] = (sums[name] ?? 0) + value;
    const value = of(sums);
    return Number.isFinite(value) ? value : null;
  }

  const last = range - 1;
  // One day, some days or the whole range: everything on the screen is about these days.
  const [from, to] = stretch ?? (pointed === undefined ? [0, last] : [pointed, pointed]);
  const [near, far] = [last - to, last - from];
  const writeDate = (place: number, options?: Intl.DateTimeFormatOptions) =>
    new Date(newest - (last - place) * dayLength).toLocaleDateString(locale, { month: "short", day: "numeric", timeZone: "UTC", ...options });
  const periodOf = (start: number, end: number) => (start === end ? writeDate(start, { weekday: "short" }) : `${writeDate(start)} to ${writeDate(end)}`);
  const write = (metric: Metric, value: number | null) => (value === null ? "No number" : new Intl.NumberFormat(locale, metric.format).format(value));

  const metric = metrics.find(({ name }) => name === lastOpen) ?? metrics[0];
  const longest = Math.max(...ranges.map((one) => one.days));
  const daily = (shift: number) => Array.from({ length: longest }, (_, ago) => measure(metric, ago + shift, ago + shift));
  const parts = groups
    .map((name) => ({ name, value: measure(metric, near, far, name), before: measure(metric, near + range, far + range, name), whole: measure(metric, 0, last, name) }))
    // The order follows the whole range, so rows do not jump while people point at days.
    .sort((a, b) => (b.whole ?? -Infinity) - (a.whole ?? -Infinity));
  const largest = Math.max(...parts.map(({ value }) => Math.abs(value ?? 0))) || 1;
  const total = parts.reduce((sum, { value }) => sum + (value ?? 0), 0);
  const shares = getShares(parts.map(({ value }) => value ?? 0));
  // A share only makes sense when every part adds to the whole.
  const hasShares = metric.adds && parts.every(({ value }) => (value ?? 0) >= 0) && parts.some(({ value }) => value);

  return (
    <Card className="@container w-full max-w-4xl gap-0 overflow-hidden p-0">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-4 @lg:p-5">
        <div className="min-w-0">
          <h2 className="text-lg leading-7 font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground tabular-nums">
            {periodOf(from, to)}
            {group && `, ${group}`}
          </p>
          <p className="text-sm text-muted-foreground tabular-nums">compared with {periodOf(from - range, to - range)}</p>
        </div>
        <SegmentedControl
          aria-label="Time"
          value={String(range)}
          onValueChange={(value) => {
            setRange(Number(value));
            setStretch(undefined);
          }}
          options={ranges.map(({ days, label }) => ({ value: String(days), label }))}
          className="@max-lg:w-full @lg:min-w-72"
        />
      </div>

      <div className="grid grid-cols-2 border-t @2xl:auto-cols-fr @2xl:grid-flow-col @2xl:grid-cols-none">
        {metrics.map((one) => {
          const value = measure(one, near, far);
          const isOpen = one.name === open;
          return (
            <button
              key={one.name}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panel}
              onClick={() => setOpen(isOpen ? undefined : one.name)}
              className={cn(
                "group relative -mr-px -mb-px min-w-0 cursor-pointer border-r border-b p-4 text-left outline-ring transition-colors duration-200 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 @lg:px-5",
                // The open number and its chart are one surface.
                open && !isOpen && "bg-muted/40 hover:bg-muted/70",
                !open && "hover:bg-accent",
                isOpen && "@2xl:border-b-transparent",
              )}
            >
              <span className={cn("absolute inset-x-0 top-0 h-1 origin-left bg-chart-1 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", !isOpen && "scale-x-0")} />
              <span className="flex items-center justify-between gap-2 text-sm @max-xs:gap-0.5 text-muted-foreground group-hover:text-foreground">
                <span className="truncate">{one.name}</span>
                <Icon path="m6 9 6 6 6-6" className={cn("size-4 opacity-60 @max-xs:-mr-1.5 transition-transform duration-200 motion-reduce:transition-none", isOpen && "rotate-180")} />
              </span>
              <span className={cn("mt-2 block truncate leading-9 font-semibold tracking-tight tabular-nums", value === null ? "text-base text-muted-foreground" : "text-2xl @lg:text-[1.75rem]")}>{write(one, value)}</span>
              <Change now={value} before={measure(one, near + range, far + range)} lessIsBetter={one.lessIsBetter} locale={locale} className="mt-2" />
            </button>
          );
        })}
      </div>

      <Fold id={panel} open={Boolean(open)}>
        <div className="border-t p-4 @lg:p-5 @2xl:border-t-0">
          <MetricChart
            label={group ? `${metric.name}, ${group}` : metric.name}
            now={daily(0)}
            before={daily(range)}
            range={range}
            rangeName={ranges.find((one) => one.days === range)?.label ?? `${range} days`}
            compare={compare}
            onCompareChange={setCompare}
            write={(value) => write(metric, value)}
            writeDay={writeDate}
            format={metric.format}
            locale={locale}
            stretch={stretch}
            onStretchChange={setStretch}
            onPoint={setPointed}
          />
        </div>
        {groups.length > 1 && (
          <div className="border-t p-2 @lg:p-4">
            <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-4 px-2">
              <h3 className="text-sm font-semibold">
                {metric.name} by {groupName}
              </h3>
              {group && (
                <span className="text-xs text-muted-foreground" role="status">
                  All numbers are for {group}
                </span>
              )}
            </div>
            <ul>
              {parts.map(({ name, value, before }, index) => (
                <li key={name}>
                  <button
                    type="button"
                    aria-pressed={group === name}
                    onClick={() => setGroup(group === name ? undefined : name)}
                    className={cn(
                      "grid min-h-9 w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto_4.5rem] items-center gap-x-3 rounded-md px-2 py-2 text-left text-sm outline-ring transition-[background-color,opacity] hover:bg-accent focus-visible:outline-2 @xl:grid-cols-[9rem_minmax(0,1fr)_7.5rem_5.5rem] @xl:gap-x-4",
                      group === name && "bg-muted",
                      group && group !== name && "opacity-60 hover:opacity-100",
                    )}
                  >
                    <span className="truncate font-medium">{name}</span>
                    <span className="order-last col-span-full mt-2 h-2 overflow-hidden rounded-full bg-muted @xl:order-none @xl:col-span-1 @xl:mt-0" aria-hidden="true">
                      <span
                        className={cn("block h-full rounded-full transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", seriesFill((value ?? 0) < 0 ? 2 : 0))}
                        style={{ transform: `translateX(${(Math.abs(value ?? 0) / (hasShares ? total : largest)) * 100 - 100}%)` }}
                      />
                    </span>
                    <span className={cn("text-right tabular-nums", value === null && "text-muted-foreground")}>
                      {hasShares && value !== null && <span className="text-muted-foreground @max-xs:hidden">{writeShare(shares[index], value, locale)}</span>}
                      <span className="inline-block min-w-18 font-medium">{write(metric, value)}</span>
                    </span>
                    <Change now={value} before={before} lessIsBetter={metric.lessIsBetter} locale={locale} short className="justify-end" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Fold>
    </Card>
  );
}

/** How far a number is from the one before. The arrow says up or down, and the color says if that is good. */
function Change({ now, before, lessIsBetter = false, short, locale, className }: { now: number | null; before: number | null; lessIsBetter?: boolean; short?: boolean; locale: string; className?: string }) {
  const share = now !== null && before ? (now - before) / Math.abs(before) : undefined;
  const isSame = share !== undefined && Math.abs(share) < 0.0005;
  const words = share !== undefined ? "Same" : now === null || before === null ? (short ? "" : "Nothing to compare") : now === 0 ? "Same" : "From zero";
  return (
    <span className={cn("flex min-w-0 items-center gap-1 text-xs text-muted-foreground tabular-nums", className)}>
      {share === undefined || isSame ? (
        <span className="truncate">{words}</span>
      ) : (
        <>
          <Badge variant={share > 0 !== lessIsBetter ? "green" : "destructive"}>
            <Icon path="M7 17 17 7M8 7h9v9" className={share < 0 ? "rotate-90" : undefined} />
            <span className="sr-only">{share > 0 ? "Up" : "Down"}</span>
            {new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 }).format(Math.abs(share))}
          </Badge>
        </>
      )}
    </span>
  );
}

function Fold({ id, open, children }: { id: string; open: boolean; children: ReactNode }) {
  return (
    <div
      id={id}
      inert={!open}
      className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0")}
    >
      <div className="min-h-0 min-w-0 overflow-clip">{children}</div>
    </div>
  );
}

/** What shows while there are no numbers: loading, a problem, or nothing yet. */
function Without({ title, loading, failed, onRetry }: Pick<MetricExplorerProps, "title" | "loading" | "failed" | "onRetry">) {
  return (
    <Card aria-busy={loading} className="@container w-full max-w-4xl gap-0 overflow-hidden p-0">
      <h2 className="flex min-h-19 items-center p-4 text-lg font-semibold @lg:p-5">{title}</h2>
      {loading ? (
        <div className="border-t">
          <span role="status" className="sr-only">
            Loading numbers
          </span>
          <div className="grid grid-cols-2 gap-px bg-border @2xl:grid-cols-4">
            {[0, 1, 2, 3].map((index) => (
              <div key={index} className="flex h-29 flex-col gap-3 bg-card p-4 @lg:px-5">
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="h-6 w-28" />
                <Skeleton className="h-3 w-24" />
              </div>
            ))}
          </div>
          <div className="border-t p-4 @lg:p-5">
            <Skeleton className="h-72 opacity-60" />
          </div>
        </div>
      ) : (
        <EmptyState
          className="border-t"
          kind={failed ? "error" : "first"}
          title={failed ? "The numbers did not load" : "No numbers yet"}
          description={failed ? "Check your connection and try again." : "They show up here after the first day."}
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

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
