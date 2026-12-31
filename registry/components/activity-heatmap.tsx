"use client";

import { type ComponentProps, type PointerEvent, useEffect, useRef, useState } from "react";
import { ChartTable, useScrub } from "@/components/presets/chart-parts";
import { cn } from "@/lib/utils";

export interface ActivityHeatmapProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What is counted, such as "Commits by day". Screen readers say it. */
  label: string;
  /** How much happened on each day, such as { "2026-03-04": 12 }. Days without a number count as zero. */
  days: Record<string, number>;
  /** The last day to show, usually today. Without it, the newest day in the data is the last one. */
  to?: string;
  weeks?: number;
  /** 0 for Sunday, 1 for Monday. */
  weekStart?: 0 | 1;
  /** The words after a number. */
  unit?: { one: string; other: string };
  locale?: string;
}

const day = 86_400_000;
const time = (date: string) => Date.parse(`${date}T00:00:00Z`);

const tones = [
  "bg-secondary",
  "bg-[color-mix(in_oklab,var(--chart-1)_24%,var(--secondary))]",
  "bg-[color-mix(in_oklab,var(--chart-1)_48%,var(--secondary))]",
  "bg-[color-mix(in_oklab,var(--chart-1)_74%,var(--secondary))]",
  "bg-chart-1",
];

/** The three numbers between the four tones. Each tone gets about a quarter of the active days, so one very busy day does not make the rest look empty. */
function getSteps(counts: number[]) {
  const active = counts.filter((count) => count > 0).sort((a, b) => a - b);
  return [0.25, 0.5, 0.75].map((part) => active[Math.floor((active.length - 1) * part)] ?? 0);
}

export function ActivityHeatmap({ label, days, to, weeks = 53, weekStart = 0, unit = { one: "entry", other: "entries" }, locale = "en-US", className, ...props }: ActivityHeatmapProps) {
  const grid = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  /** The weeks in view, and how much of the week before them still shows, in pixels. */
  const [view, setView] = useState({ from: 0, to: weeks, part: 0 });
  const end = time(to ?? Object.keys(days).sort().at(-1) ?? "");
  const known = !Number.isNaN(end);
  // Every column is a full week. Only the last one stops at the last day.
  const start = known ? end - ((weeks - 1) * 7 + ((new Date(end).getUTCDay() - weekStart + 7) % 7)) * day : 0;
  const cells = known
    ? Array.from({ length: Math.round((end - start) / day) + 1 }, (_, index) => {
        const date = new Date(start + index * day);
        return { date, key: date.toISOString().slice(0, 10), count: 0 };
      })
    : [];
  for (const cell of cells) cell.count = Math.max(days[cell.key] ?? 0, 0);

  const steps = getSteps(cells.map(({ count }) => count));
  const level = (count: number) => (count === 0 ? 0 : 1 + steps.filter((step) => count > step).length);
  const words = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format;
  const [writeDay, writeMonth, writeWeekday] = [words({ weekday: "long", month: "long", day: "numeric", year: "numeric" }), words({ month: "short" }), words({ weekday: "short" })];
  const plural = new Intl.PluralRules(locale);
  const amount = (count: number) => `${count === 0 ? "No" : new Intl.NumberFormat(locale).format(count)} ${plural.select(count) === "one" ? unit.one : unit.other}`;

  const { active, setActive, slider } = useScrub({
    label,
    count: cells.length,
    start: cells.length - 1,
    down: true,
    across: 7,
    describe: (index) => (cells[index] ? `${amount(cells[index].count)} on ${writeDay(cells[index].date)}` : ""),
  });

  // On a phone the chart is wider than the screen, so the day has to come into view when the keyboard moves to it.
  useEffect(() => {
    if (active !== undefined && grid.current?.matches(":focus-visible")) grid.current.children[active]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);

  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    const read = () => {
      const [box, inner] = [element.getBoundingClientRect(), element.firstElementChild!.getBoundingClientRect()];
      const week = inner.width / weeks;
      if (!week) return;
      const left = Math.max(box.left - inner.left, 0);
      const from = Math.ceil(left / week - 0.05);
      const next = { from, to: Math.min(Math.floor((box.right - inner.left) / week + 0.05), weeks), part: Math.max(Math.round(from * week - left), 0) };
      setView((now) => (now.from === next.from && now.to === next.to && now.part === next.part ? now : next));
    };
    const observer = new ResizeObserver(read);
    observer.observe(element);
    element.addEventListener("scroll", read, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", read);
    };
  }, [weeks, known]);

  if (!known) {
    return (
      <figure data-slot="activity-heatmap" className={cn("grid h-40 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        No activity yet
      </figure>
    );
  }

  const months = cells
    .filter(({ date }, index) => date.getUTCDate() === 1 || index === 0)
    .map(({ date }) => ({ name: writeMonth(date), year: date.getUTCFullYear(), month: date.getUTCMonth(), week: Math.floor((date.getTime() - start) / day / 7) }));

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const week = Math.floor(((event.clientX - box.left) / box.width) * weeks);
    const row = Math.min(Math.floor(((event.clientY - box.top) / box.height) * 7), 6);
    const index = week * 7 + row;
    setActive(cells[index] ? index : undefined);
  }

  // The number belongs to the weeks people see. Scrolling back changes it.
  const seen = cells.slice(view.from * 7, view.to * 7);
  const total = seen.reduce((sum, { count }) => sum + count, 0);
  const writeDate = words({ month: "short", day: "numeric", year: "numeric" });

  return (
    <figure data-slot="activity-heatmap" className={cn("w-full max-w-5xl min-w-0 text-xs", className)} {...props}>
      <div className="flex gap-2">
        <div aria-hidden="true" className="grid shrink-0 grid-rows-7 pt-4 text-muted-foreground">
          {cells.slice(0, 7).map(({ key, date }) => (
            <span key={key} className={cn("flex h-0 items-center self-center", date.getUTCDay() % 2 === 0 && "invisible")}>
              {writeWeekday(date)}
            </span>
          ))}
        </div>
        {/* A right to left scroller starts at its right end. That shows today first on small screens, without a jump. */}
        <div
          ref={scroller}
          dir="rtl"
          className="-my-1 min-w-0 flex-1 overflow-x-auto py-1 [scrollbar-width:none]"
          // A week that is only half in view fades out, which also shows that there is more.
          style={{ maskImage: view.from > 0 ? `linear-gradient(to right, transparent, black ${view.part}px)` : undefined }}
        >
          <div dir="ltr" className="relative pt-4" style={{ minWidth: `${weeks * 13}px` }}>
            <div aria-hidden="true" className="absolute inset-x-0 top-0 text-muted-foreground">
              {months.map(({ name, week: first, year }, index) => {
                const next = months[index + 1]?.week ?? weeks;
                // The name of a month that began before the first week in view moves along.
                const week = Math.max(first, view.from);
                // A month that is cut off has no room for its name.
                return (
                  next - week >= 3 && (
                    <span key={`${name} ${year}`} className="absolute top-0 leading-none whitespace-nowrap" style={{ left: `calc(${(week / weeks) * 100}% + 1.5px)` }}>
                      {name}
                    </span>
                  )
                );
              })}
            </div>
            <div
              {...slider}
              ref={grid}
              onPointerDown={point}
              onPointerMove={(event) => event.pointerType === "mouse" && point(event)}
              className="grid grid-flow-col grid-rows-7 rounded-sm outline-ring select-none focus-visible:outline-2 focus-visible:-outline-offset-1"
              style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}
            >
              {cells.map(({ key, count }, index) => (
                <span key={key} data-day={key} className="relative aspect-square">
                  <span
                    className={cn("absolute inset-[1.5px] rounded-[3px] transition-colors motion-reduce:transition-none", tones[level(count)], active === index && "ring-2 ring-foreground ring-offset-1 ring-offset-background")}
                  />
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-muted-foreground">
        {active === undefined ? (
          <span>
            <span className="font-medium text-foreground tabular-nums">{amount(total)}</span> {view.to >= weeks ? `since ${writeDate(seen[0]?.date ?? start)}` : `from ${writeDate(seen[0].date)} to ${writeDate(seen[seen.length - 1].date)}`}
          </span>
        ) : (
          <span>
            <span className="font-medium text-foreground tabular-nums">{amount(cells[active].count)}</span> on {words({ weekday: "short", month: "short", day: "numeric", year: "numeric" })(cells[active].date)}
          </span>
        )}
        <span className="flex items-center gap-1">
          <span className="mr-1">Less</span>
          {tones.map((tone) => (
            <span key={tone} className={cn("size-3 rounded-[3px]", tone)} />
          ))}
          <span className="ml-1">More</span>
        </span>
      </div>
      <ChartTable
        caption={`${label}, by month`}
        head={["Month", "Total", "Active days"]}
        rows={months.map(({ name, year, month }) => {
          const inside = cells.filter(({ date }) => date.getUTCMonth() === month && date.getUTCFullYear() === year);
          return [`${name} ${year}`, amount(inside.reduce((sum, { count }) => sum + count, 0)), String(inside.filter(({ count }) => count > 0).length)];
        })}
      />
    </figure>
  );
}
