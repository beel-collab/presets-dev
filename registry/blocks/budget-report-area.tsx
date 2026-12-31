"use client";

import type { PointerEvent } from "react";
import { addUp, type BudgetArea, type Rest, sumLine, sumMonth } from "@/components/presets/budget-report-sums";
import { seriesFill, useScrub } from "@/components/presets/chart-parts";
import { cn } from "@/lib/utils";

interface BudgetAreaPanelProps {
  area: BudgetArea;
  months: string[];
  /** How many months are over. */
  done: number;
  rest: Rest;
  format: Intl.NumberFormatOptions;
  locale: string;
}

/** Why one area is off: its months, and the costs in it. Point at a month and the costs are about that month. */
export function BudgetAreaPanel({ area, months, done, rest, format, locale }: BudgetAreaPanelProps) {
  const money = new Intl.NumberFormat(locale, format).format;
  const signed = new Intl.NumberFormat(locale, { ...format, signDisplay: "exceptZero" }).format;
  const monthName = (month: number, length: "long" | "short" | "narrow" = "long") => new Date(`${months[month]}-01T00:00:00Z`).toLocaleDateString(locale, { month: length, timeZone: "UTC" });
  const byMonth = months.map((_, month) => addUp(area.lines.map((line) => sumMonth(line, month, done, rest))));

  function describe(month: number) {
    const sums = byMonth[month];
    return sums ? `${monthName(month)}: ${month < done ? "" : "about "}${money(sums.end)}, planned ${money(sums.planned)}` : "";
  }
  const { active, setActive, slider } = useScrub({ label: `${area.name}, month by month`, count: months.length, start: Math.max(done - 1, 0), describe });

  const lines = area.lines
    .map((line) => ({ line, whole: sumLine(line, done, rest), sums: active === undefined ? sumLine(line, done, rest) : sumMonth(line, active, done, rest) }))
    // The order follows the whole year, so rows do not jump while people point at months.
    .sort((a, b) => Math.abs(b.whole.off) - Math.abs(a.whole.off));
  // Added up from the rows people see, so the last row is always their sum.
  const total = addUp(lines.map(({ sums }) => sums));
  const highest = Math.max(1, ...byMonth.flatMap(({ planned, end }) => [planned, end]));
  /** The month that cost the most. Its amount stands above it, so people can judge the others. */
  const top = byMonth.reduce((best, { end }, month) => (end > byMonth[best].end ? month : best), 0);
  const height = (amount: number) => `${(Math.max(amount, 0) / highest) * 100}%`;

  function point(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    setActive(Math.min(Math.max(Math.floor(((event.clientX - left) / width) * months.length), 0), months.length - 1));
  }

  const endName = active === undefined ? (done === months.length ? "Spent" : "At the end") : active < done ? "Spent" : "About";
  const row = "grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 @lg:grid-cols-[minmax(0,1fr)_4.75rem_4.75rem_4.75rem]";
  return (
    <div className="grid gap-x-8 gap-y-4 px-4 pt-2 pb-4 text-sm @lg:px-5 @lg:pb-5 @3xl:grid-cols-[13.5rem_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col">
        <p aria-hidden="true" className="flex h-8 shrink-0 items-center justify-between text-xs text-muted-foreground tabular-nums">
          {active === undefined ? (
            <>
              <span>Month by month</span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-3 rounded-full bg-foreground" />
                Planned
              </span>
            </>
          ) : (
            <span className="text-foreground">{describe(active)}</span>
          )}
        </p>
        <div {...slider} onPointerMove={point} onPointerDown={point} className="flex h-34 cursor-crosshair pt-4 @3xl:h-auto @3xl:max-h-72 @3xl:min-h-28 @3xl:flex-1 touch-pan-y rounded-sm outline-ring select-none focus-visible:outline-2 focus-visible:outline-offset-4">
          {byMonth.map(({ planned, end }, month) => (
            <span key={months[month]} aria-hidden="true" className={cn("relative flex-1 transition-opacity duration-150 motion-reduce:transition-none", active !== undefined && active !== month && "opacity-40")}>
              {month === top && active === undefined && (
                <span className={cn("absolute mb-1 text-xs font-medium whitespace-nowrap tabular-nums", month < 2 ? "left-0" : month > months.length - 3 ? "right-0" : "left-1/2 -translate-x-1/2")} style={{ bottom: height(Math.max(end, planned)) }}>
                  {month < done ? "" : "about "}
                  {money(end)}
                </span>
              )}
              <span className={cn("absolute inset-x-[14%] bottom-0 rounded-t-[4px]", month < done ? seriesFill(0) : "bg-chart-1/40")} style={{ height: height(end) }} />
              {/* A line with an edge, so it can be seen on the bar and beside it. */}
              <span className="absolute inset-x-0 h-0.5 rounded-full bg-foreground ring-2 ring-card" style={{ bottom: height(planned) }} />
            </span>
          ))}
        </div>
        <div aria-hidden="true" className="mt-2 flex text-center text-xs text-muted-foreground">
          {months.map((key, month) => (
            <span key={key} className={cn("flex-1", active === month && "text-foreground")}>
              {monthName(month, "narrow")}
            </span>
          ))}
        </div>
      </div>

      <div className="min-w-0">
        <div aria-hidden="true" className={cn(row, "h-8 items-center text-right text-xs text-muted-foreground")}>
          <span className="truncate text-left">{active === undefined ? "What makes the difference" : monthName(active)}</span>
          <span className="@max-lg:hidden">Planned</span>
          <span className="@max-lg:hidden">{endName}</span>
          <span>Difference</span>
        </div>
        <ul>
          {lines.map(({ line, sums }) => (
            <li key={line.name} className={cn(row, "border-t py-2.5 text-right tabular-nums")}>
              <span className="min-w-0 text-left">
                <span className="block font-medium wrap-anywhere">{line.name}</span>
                {line.note && <span className="block text-xs text-pretty text-muted-foreground">{line.note}</span>}
              </span>
              <span className="text-muted-foreground @max-lg:hidden">
                <span className="sr-only">Planned </span>
                {money(sums.planned)}
              </span>
              <span className="text-muted-foreground @max-lg:hidden">
                <span className="sr-only">{endName} </span>
                {money(sums.end)}
              </span>
              <span className={cn("font-medium", sums.off > 0 ? "text-red-ink" : sums.off < 0 ? "text-green-ink" : "text-muted-foreground")}>
                <span className="sr-only">Difference </span>
                {signed(sums.off)}
              </span>
            </li>
          ))}
        </ul>
        <p className={cn(row, "border-t pt-2.5 text-right font-semibold tabular-nums")}>
          <span className="text-left">Total</span>
          <span className="@max-lg:hidden">{money(total.planned)}</span>
          <span className="@max-lg:hidden">{money(total.end)}</span>
          <span>{signed(total.off)}</span>
        </p>
      </div>
    </div>
  );
}
