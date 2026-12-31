"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { AnalyticsRing, AnalyticsSources, AnalyticsTiles, AnalyticsWeek } from "@/components/presets/analytics-charts";
import { AnalyticsFilters } from "@/components/presets/analytics-filters";
import { AnalyticsList, Change } from "@/components/presets/analytics-list";
import { useReport } from "@/components/presets/analytics-load";
import { addUp, type Dimension, type Filters, firstQuery, locale, longest, type Metric, metrics, type Query, ranges, type Report } from "@/components/presets/analytics-report";
import { Button } from "@/components/presets/button";
import { addDays, dateFormatter } from "@/components/presets/calendar-dates";
import { EmptyState } from "@/components/presets/empty-state";
import { FunnelChart } from "@/components/presets/funnel-chart";
import { MetricChart, type Stretch } from "@/components/presets/metric-explorer-chart";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { type SidebarFrame, SidebarLayout } from "@/components/presets/sidebar";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";


const shortDay = dateFormatter(locale, { month: "short", day: "numeric" });
const longDay = dateFormatter(locale, { weekday: "short", month: "short", day: "numeric" });
const count = new Intl.NumberFormat(locale).format;

/** The menu on the left. Without links there is none, for when this page already stands inside your own frame. */
type Frame = Partial<Omit<SidebarFrame, "company">>;

export interface AnalyticsProps extends Frame {
  /** The name of your company or website. It names the logo. */
  site: string;
  /** The newest day that is complete, as year, month and day, such as "2026-12-20". */
  newestDay: string;
  /** Gets the numbers for what people chose. Throw an error when it fails. */
  load: (query: Query) => Promise<Report>;
  /** The report for the first view, without filters. Without it, the page starts with gray shapes. */
  first?: Report;
}

/** What happens on a website. Press any name in a chart or a list, and every number on the page is only about that. */
export function Analytics({ site, logo, links, bottomLinks, current = "", user = { name: site, email: "" }, accountLinks, onSignOut, ...props }: AnalyticsProps) {
  if (!links) return <main className="@container [--top:0rem]"><Numbers {...props} /></main>;
  return (
    <SidebarLayout {...{ company: site, logo, links, bottomLinks, current, user, accountLinks, onSignOut }}>
      <Numbers {...props} />
    </SidebarLayout>
  );
}

function Numbers({ newestDay, load, first }: Pick<AnalyticsProps, "newestDay" | "load" | "first">) {
  const [range, setRange] = useState(firstQuery.range);
  const [filters, setFilters] = useState<Filters>(firstQuery.filters);
  const [metricId, setMetricId] = useState<Metric["id"]>("visits");
  const [compare, setCompare] = useState(true);
  /** The days people drag over. They count from the left side of the chart. */
  const [stretch, setStretch] = useState<Stretch>();
  const [settled, setSettled] = useState<Stretch>();
  const [pointed, setPointed] = useState<number>();

  const content = useRef<HTMLDivElement>(null);

  // The numbers on top follow the hand. The charts below wait until it rests, so one drag is not fifty calls.
  useEffect(() => {
    const timer = setTimeout(() => setSettled(stretch), stretch ? 140 : 0);
    return () => clearTimeout(timer);
  }, [stretch]);

  const last = range - 1;
  const chosenDays = settled && { newest: last - settled[1], oldest: last - settled[0] };
  const { report, isStale, failed, retry } = useReport({ range, ...(chosenDays && { part: chosenDays }), filters }, load, first);

  const metric = metrics.find(({ id }) => id === metricId) ?? metrics[0];
  const write = ({ format }: Metric, value: number | null) => (value === null ? "None" : new Intl.NumberFormat(locale, format).format(value));
  const dayAt = (place: number) => addDays(newestDay, place - last);

  const [from, to] = stretch ?? (pointed === undefined ? [0, last] : [pointed, pointed]);
  const words = (start: number, end: number) => (start === end ? longDay(dayAt(start)) : `${shortDay(dayAt(start))} to ${shortDay(dayAt(end))}`);
  const between = (shift: number) => (report ? addUp(report.days.slice(last - to + shift, last - from + shift + 1)) : undefined);
  const [now, before] = [between(0), between(range)];

  function changeRange(days: number) {
    setRange(days);
    setStretch(undefined);
    setSettled(undefined);
    setPointed(undefined);
  }

  function toggle(dimension: Dimension, value: string) {
    setFilters((all) => {
      const chosen = all[dimension] ?? [];
      const next = chosen.includes(value) ? chosen.filter((one) => one !== value) : [...chosen, value];
      return { ...all, [dimension]: next.length ? next : undefined };
    });
  }

  function tryAgain() {
    retry();
    // The button goes away, so the keyboard continues at the start of the page.
    content.current?.focus();
  }

  let page: ReactNode;
  if (failed) {
    page = <EmptyState kind="error" as="h2" title="The numbers did not load" description="Check your connection and try again." action={<Button onClick={tryAgain}>Try again</Button>} className="py-24" />;
  } else if (!report || !now || !before) {
    page = <Loading />;
  } else if (addUp(report.days).visits === 0 && report.all.visits === 0 && Object.values(filters).every((values) => !values?.length)) {
    page = <EmptyState as="h2" title="No visits yet" description="The first ones show up here a few minutes after you add the counter to your website." className="py-24" />;
  } else {
    const daily = (shift: number) => Array.from({ length: longest }, (_, ago) => (report.days[ago + shift] ? metric.of(report.days[ago + shift]) : null));
    const [start, end] = settled ?? [0, last];
    const shared = { metric: summable(metric), compare, locale };
    // A product is only there when somebody bought it, so its visits are orders.
    const productMetric = summable(metric.id === "visits" ? metrics[1] : metric);
    const part = (dimension: Dimension, title: string) => ({ ...shared, title, chosen: filters[dimension] ?? [], onToggle: (value: string) => toggle(dimension, value) });
    page = (
      <>
        <div className="overflow-hidden rounded-xl bg-card shadow-(--shadow-box)">
          <div role="group" aria-label="Number to show" className="grid grid-cols-2 gap-px border-b bg-border @3xl/analytics:grid-cols-4">
            {metrics.map((one) => (
              <button
                key={one.id}
                type="button"
                aria-pressed={one === metric}
                onClick={() => setMetricId(one.id)}
                className="group relative flex cursor-pointer flex-col items-start bg-card px-4 py-3 text-left outline-ring transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-foreground after:opacity-0 after:transition-opacity after:duration-200 hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 aria-pressed:after:opacity-100 motion-reduce:transition-none motion-reduce:after:transition-none"
              >
                <span className="block truncate text-sm text-muted-foreground group-aria-pressed:font-medium group-aria-pressed:text-foreground">{one.name}</span>
                <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-xl font-semibold tracking-tight tabular-nums @3xl/analytics:text-2xl">{write(one, one.of(now))}</span>
                  {compare && <Change now={one.of(now)} before={one.of(before)} locale={locale} isPill />}
                </span>
              </button>
            ))}
          </div>
          <div className="p-4 pt-3">
            <div className="mb-1 flex flex-wrap items-baseline gap-x-2 text-sm">
              <h2 className="font-medium tabular-nums">{words(from, to)}</h2>
              {compare && <p className="text-muted-foreground tabular-nums">compared with {words(from - range, to - range)}</p>}
            </div>
            <MetricChart
              key={range}
              label={metric.name}
              now={daily(0)}
              before={daily(range)}
              range={range}
              rangeName={ranges.find(({ days }) => days === range)?.name ?? ""}
              compare={compare}
              onCompareChange={setCompare}
              write={(value) => write(metric, value)}
              writeDay={(place) => shortDay(dayAt(place))}
              format={metric.format}
              locale={locale}
              stretch={stretch}
              onStretchChange={setStretch}
              onPoint={setPointed}
            />
          </div>
        </div>

        <div
          aria-busy={isStale}
          className={cn("mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 transition-opacity motion-reduce:transition-none @3xl/analytics:grid-cols-2 @5xl/analytics:grid-cols-6", isStale && "opacity-50 delay-200")}
        >
          <Box title="Where visits come from" note={shared.metric.name} className="@3xl/analytics:col-span-2 @5xl/analytics:col-span-4">
            <AnalyticsSources {...part("source", "Where visits come from")} rows={report.lists.source} sources={report.sources} newest={last - end} oldest={last - start} writeDay={(ago) => shortDay(dayAt(last - ago))} />
          </Box>
          <Box title="Devices" note={shared.metric.name} className="@5xl/analytics:col-span-2">
            <AnalyticsRing {...part("device", "Devices")} rows={report.lists.device} />
          </Box>
          <Box title="Countries" note={shared.metric.name} className="@5xl/analytics:col-span-2">
            <AnalyticsTiles {...part("country", "Countries")} rows={report.lists.country} />
          </Box>
          <Box title="From visit to order" note="Visits" className="@3xl/analytics:col-span-2 @5xl/analytics:col-span-4">
            <FunnelChart label="From visit to order" steps={report.steps.map(({ name, visits }) => ({ label: name, value: visits }))} locale={locale} className="pt-1" />
          </Box>
          <Box title="Time of day" note={shared.metric.name} className="@5xl/analytics:col-span-2">
            <AnalyticsWeek {...part("time", "Time of day")} times={report.times} newestDay={newestDay} />
          </Box>
          <Box title="Pages" note={metric.name} className="@5xl/analytics:col-span-2">
            <AnalyticsList {...part("page", "Pages")} metric={metric} rows={report.lists.page} />
          </Box>
          <Box title="What they buy" note={productMetric.name} className="@3xl/analytics:col-span-2">
            <AnalyticsList {...part("product", "What they buy")} metric={productMetric} rows={report.lists.product} />
          </Box>
        </div>
      </>
    );
  }

  return (
    // The top bar of the small layout is 3.5rem high, and the filters stay below it.
    <div className="@container/analytics min-h-full bg-muted [--bar:var(--top,3.5rem)] @4xl:[--bar:0rem] dark:bg-background">
      <div className="mx-auto max-w-7xl px-4 pb-10 @2xl/analytics:px-6">
        <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pt-4">
          <h1 className="text-xl font-semibold tracking-tight">Analytics</h1>
          <SegmentedControl
            aria-label="Period"
            options={ranges.map(({ days, name }) => ({ value: String(days), label: name }))}
            value={String(range)}
            onValueChange={(days) => changeRange(Number(days))}
            className="@max-md/analytics:w-full @md/analytics:min-w-72"
          />
        </header>
        {/* The scroll margin keeps what has the focus from hiding under the filters. */}
        <div ref={content} tabIndex={-1} className="outline-none [:where(&_*)]:scroll-mt-28">
          <AnalyticsFilters
            filters={filters}
            days={stretch && words(...stretch)}
            result={now && report && !isStale && !failed ? `${count(now.visits)} of ${count(report.all.visits)} visits` : ""}
            onRemove={toggle}
            onRemoveDays={() => setStretch(undefined)}
            onClear={() => {
              setFilters({});
              setStretch(undefined);
            }}
          />
          {page}
        </div>
      </div>
    </div>
  );
}

/** Parts of a whole need numbers that add up, and a share of visits does not. So the charts show the orders instead. */
const summable = (metric: Metric) => (metric.id === "rate" ? (metrics.find(({ id }) => id === "orders") ?? metric) : metric);

function Box({ title, note, className, children }: { title: string; note: string; className?: string; children: ReactNode }) {
  return (
    <section aria-label={title} className={cn("flex min-w-0 flex-col rounded-xl bg-card px-4 pt-3 pb-4 shadow-(--shadow-box)", className)}>
      <div className="flex items-baseline justify-between gap-3 pb-3 text-sm">
        <h2 className="font-semibold">{title}</h2>
        <span className="text-xs text-muted-foreground">{note}</span>
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </section>
  );
}

function Loading() {
  return (
    <div aria-busy="true" className="rounded-xl bg-card p-4 shadow-(--shadow-box)">
      <p role="status" className="sr-only">
        Loading the numbers
      </p>
      <Skeleton className="w-40" />
      <div className="mt-6 grid grid-cols-2 gap-4 @3xl/analytics:grid-cols-4">
        {metrics.map(({ id }) => (
          <Skeleton key={id} className="h-16" />
        ))}
      </div>
      <Skeleton className="mt-8 h-72" />
      <div className="mt-10 grid gap-8 @3xl/analytics:grid-cols-3">
        <Skeleton className="h-64 @3xl/analytics:col-span-2" />
        <Skeleton className="h-64" />
      </div>
    </div>
  );
}
