"use client";

import { type ReactNode, useId, useState } from "react";
import { BudgetAreaPanel } from "@/components/presets/budget-report-area";
import { addUp, type BudgetArea, monthsDone, type Rest, sumLine, type Sums } from "@/components/presets/budget-report-sums";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { seriesFill } from "@/components/presets/chart-parts";
import { EmptyState } from "@/components/presets/empty-state";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export interface BudgetReportProps {
  title: string;
  /** Year and month, such as "2026-01", oldest first. Leave it out while you load. */
  months?: string[];
  /** Leave it out while you load. */
  areas?: BudgetArea[];
  /** How to write the money, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  /** Shows gray shapes, also when the months or the areas are missing. */
  loading?: boolean;
  /** Says that loading did not work. */
  failed?: boolean;
  onRetry?: () => void;
  locale?: string;
}

const legend = [
  { name: "Spent", look: seriesFill(0) },
  { name: "To come", look: "bg-chart-1/40" },
  { name: "Over", look: "bg-destructive" },
  { name: "Plan", look: "h-3.5 w-0.5 rounded-full bg-foreground" },
];
const columns = "@2xl:grid-cols-[9.5rem_minmax(0,1fr)_6rem_8.5rem] @2xl:gap-x-5";

export function BudgetReport({
  title,
  months,
  areas,
  format = { style: "currency", currency: "USD", maximumFractionDigits: 0 },
  loading,
  failed,
  onRetry,
  locale = "en-US",
}: BudgetReportProps) {
  const [rest, setRest] = useState<Rest>("lately");
  /** Before people press anything, the area is open that goes over the plan the most. */
  const [pressed, setPressed] = useState<string | null>();
  const restId = useId();

  if (loading || failed || !months || !areas || areas.length === 0) return <Without title={title} loading={loading || (!failed && !(months && areas))} failed={failed} onRetry={onRetry} />;

  const done = Math.min(monthsDone(areas), months.length);
  const sumsOf = (area: BudgetArea, by = rest) => addUp(area.lines.map((line) => sumLine(line, done, by)));
  const list = areas.map((area) => ({ area, sums: sumsOf(area) }));
  const worst = areas.map((area) => ({ name: area.name, off: sumsOf(area, "lately").off })).reduce((most, one) => (one.off > most.off ? one : most), { name: "", off: 0 });
  const open = pressed === undefined ? worst.name : pressed;
  const all = addUp(list.map(({ sums }) => sums));
  const money = new Intl.NumberFormat(locale, format).format;
  const count = new Intl.NumberFormat(locale).format;
  const isDone = done === months.length;
  const offWords = ({ off }: Sums) => (off === 0 ? "On plan" : `${money(Math.abs(off))} ${off > 0 ? "over" : "under"}`);
  // Every bar has the same length for its own plan, so one line shows the plan of all of them.
  const reach = Math.min(Math.max(1.12, ...list.map(({ sums }) => (sums.planned > 0 ? sums.end / sums.planned : 0))), 1.6) * 1.03;

  return (
    <Card className="@container w-full max-w-4xl gap-0 overflow-hidden p-0">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 p-4 @lg:p-5">
        <div className="min-w-0">
          <h2 className="text-sm text-muted-foreground">{title}</h2>
          <p className="mt-1 text-4xl leading-11 font-semibold tracking-tight tabular-nums">{offWords(all)}</p>
          <p className="mt-1 text-sm text-pretty text-muted-foreground tabular-nums">
            {isDone ? "Ended at" : "Will end at about"} {money(all.end)}. The plan is {money(all.planned)}.
          </p>
        </div>
        {!isDone && (
          <div className="@max-lg:w-full">
            <p id={restId} className="mb-1.5 text-xs text-muted-foreground">
              {months.length - done === 1 ? "The next month goes" : `The next ${count(months.length - done)} months go`}
            </p>
            <SegmentedControl
              aria-labelledby={restId}
              value={rest}
              onValueChange={setRest}
              options={[
                { value: "lately", label: "At this pace" },
                { value: "planned", label: "As planned" },
              ]}
              className="@max-lg:w-full"
            />
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 border-t px-4 py-3 text-xs text-muted-foreground @lg:px-5 @3xl:hidden"><Legend isDone={isDone} /></div>
      <div aria-hidden="true" className={cn("hidden px-5 text-xs text-muted-foreground @2xl:grid @3xl:border-t @3xl:pt-3", columns)}>
        <span />
        <span className="flex gap-4 @max-3xl:invisible @max-3xl:h-0"><Legend isDone={isDone} /></span>
        <span className="text-right">{isDone ? "Spent" : "Left to spend"}</span>
        <span className="text-right">At the end</span>
      </div>

      <ul>
        {list.map(({ area, sums }) => {
          const isOpen = open === area.name;
          return (
            <li key={area.name} className="border-b @max-2xl:first:border-t">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setPressed(isOpen ? null : area.name)}
                className="group w-full cursor-pointer px-4 text-left text-sm outline-ring transition-colors hover:bg-accent/60 focus-visible:outline-2 focus-visible:-outline-offset-2 @lg:px-5"
              >
                <Row sums={sums} reach={reach} words={offWords(sums)} left={isDone ? money(sums.spent) : money(sums.planned - sums.spent)} isDone={isDone}>
                  <svg viewBox="0 0 24 24" className={cn("-ml-1 size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:text-foreground motion-reduce:transition-none", isOpen && "rotate-90")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                  <span className={cn("min-w-0 wrap-anywhere", isOpen ? "font-semibold" : "font-medium")}>{area.name}</span>
                </Row>
              </button>
              <Fold open={isOpen}>
                <BudgetAreaPanel area={area} months={months} done={done} rest={rest} format={format} locale={locale} />
              </Fold>
            </li>
          );
        })}
      </ul>
      <div className="bg-muted/60 px-4 text-sm font-semibold @lg:px-5">
        <Row sums={all} reach={reach} words={offWords(all)} left={isDone ? money(all.spent) : money(all.planned - all.spent)} isDone={isDone}>
          All areas
        </Row>
      </div>
    </Card>
  );
}

function Legend({ isDone }: { isDone: boolean }) {
  return (
    <>
      {/* Nothing is to come when the year is over. */}
      {legend.filter(({ name }) => !isDone || name !== "To come").map(({ name, look }) => (
        <span key={name} className="flex items-center gap-1.5 whitespace-nowrap">
          <span aria-hidden="true" className={cn("h-2.5 w-2.5 rounded-[3px]", look)} />
          {name}
        </span>
      ))}
    </>
  );
}

function Row({ sums, reach, words, left, isDone, children }: { sums: Sums; reach: number; words: string; left: string; isDone: boolean; children: ReactNode }) {
  const { planned, spent, end } = sums;
  const place = (amount: number) => (planned > 0 ? Math.min(Math.max(amount / planned / reach, 0), 1) * 100 : amount > 0 ? 100 : 0);
  const plan = planned > 0 ? place(planned) : 0;
  const layers = [
    // However little it is over, some red shows behind the line of the plan.
    { look: "bg-destructive", from: plan, to: end > planned ? Math.min(Math.max(place(end), plan + 2.5), 100) : plan },
    { look: "bg-chart-1/40", from: 0, to: Math.min(place(end), plan) },
    { look: seriesFill(0), from: 0, to: Math.min(place(spent), plan) },
  ];
  return (
    <span className={cn("grid min-h-12 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 @max-2xl:py-3", columns)}>
      <span className="flex min-w-0 items-center gap-1.5">{children}</span>
      <span aria-hidden="true" className="relative self-stretch @max-2xl:order-1 @max-2xl:col-span-2 @max-2xl:my-1.5 @max-2xl:h-5">
        {layers.map(({ look, from, to }) => (
          <span
            key={look}
            className={cn("absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 transition-[clip-path] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", look)}
            style={{ clipPath: `inset(0 ${100 - to}% 0 ${from}% round 4px)` }}
          />
        ))}
        {planned > 0 && <span className="absolute inset-y-2 w-0.5 -translate-x-1/2 rounded-full bg-foreground ring-2 ring-card @max-2xl:inset-y-0" style={{ left: `${plan}%` }} />}
      </span>
      <span className="text-right text-muted-foreground tabular-nums @max-2xl:order-2 @max-2xl:text-left @max-2xl:text-xs">
        {left}
        <span className="@2xl:sr-only"> {isDone ? "spent" : "left to spend"}</span>
      </span>
      <span className="text-right whitespace-nowrap tabular-nums @max-2xl:order-first @max-2xl:col-start-2 @max-2xl:row-start-1">
        <Badge variant={sums.off > 0 ? "destructive" : sums.off < 0 ? "green" : "secondary"}>
          {words}
          <span className="sr-only"> at the end</span>
        </Badge>
      </span>
    </span>
  );
}

function Fold({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div inert={!open} className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0")}>
      <div className="min-h-0 min-w-0 overflow-clip">{children}</div>
    </div>
  );
}

/** What shows while there are no areas: loading, a problem, or nothing yet. */
function Without({ title, loading, failed, onRetry }: Pick<BudgetReportProps, "title" | "loading" | "failed" | "onRetry">) {
  return (
    <Card aria-busy={loading} className="@container w-full max-w-4xl gap-0 overflow-hidden p-0">
      <h2 className="p-4 text-sm text-muted-foreground @lg:p-5">{title}</h2>
      {loading ? (
        <div>
          <span role="status" className="sr-only">
            Loading the budget
          </span>
          <Skeleton className="mx-4 h-8 w-44" />
          <Skeleton className="mx-4 mt-3 mb-5 w-64 max-w-[70%]" />
          {[92, 100, 84, 70, 88].map((width) => (
            <div key={width} className="flex h-12 items-center gap-5 border-t px-4">
              <Skeleton className="w-24 shrink-0" />
              <span className="min-w-0 flex-1">
                <Skeleton className="h-2.5" style={{ width: `${width}%` }} />
              </span>
              <Skeleton className="w-16 shrink-0" />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          className="border-t"
          kind={failed ? "error" : "first"}
          title={failed ? "The budget did not load" : "No budget yet"}
          description={failed ? "Check your connection and try again." : "Add areas with a planned amount to see where the year will end."}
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
