"use client";

import { type ReactNode, useState } from "react";
import { dayWriter, moneyWriter, unitOf } from "@/components/presets/billing-money";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { useScrub } from "@/components/presets/chart-parts";
import { EmptyState } from "@/components/presets/empty-state";
import { Skeleton } from "@/components/presets/skeleton";
import { UsageChart } from "@/components/presets/usage-billing-chart";
import { addUpMonth, type UsedPart } from "@/components/presets/usage-billing-sums";
import { cn } from "@/lib/utils";

export interface UsageBillingProps {
  /** Year and month, such as "2026-12". */
  month: string;
  /** What the month costs before anyone uses anything. */
  base: number;
  /** Such as the name of the plan. */
  baseName?: string;
  /** Leave it out while you load. */
  parts?: UsedPart[];
  /** The amount where you warn people, or stop. Leave it out when there is none. */
  limit?: number | null;
  currency?: string;
  locale?: string;
  loading?: boolean;
  /** Says that loading did not work. */
  failed?: boolean;
  onRetry?: () => void;
}

export function UsageBilling({ loading, failed, onRetry, parts, ...props }: UsageBillingProps) {
  if (loading || (!parts && !failed)) return <Loading />;
  if (parts && !failed) return <Month parts={parts} {...props} />;
  return (
    <Card className="w-full max-w-3xl p-0">
      <EmptyState
        kind="error"
        as="h2"
        title="The usage did not load"
        description="We still count everything. Only this page has a problem."
        action={
          onRetry && (
            <Button variant="secondary" onClick={onRetry}>
              Try again
            </Button>
          )
        }
      />
    </Card>
  );
}

function Month({
  month,
  base,
  baseName = "Plan",
  parts,
  limit = null,
  currency = "USD",
  locale = "en-US",
}: Omit<UsageBillingProps, "loading" | "failed" | "onRetry"> & { parts: UsedPart[] }) {
  /** The name of the part people chose, to see it alone in the chart. */
  const [chosen, setChosen] = useState<string>();

  const [year, monthNumber] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const isoDay = (index: number) => `${month}-${String(index + 1).padStart(2, "0")}`;
  const money = moneyWriter(locale, currency);
  const round = moneyWriter(locale, currency, { maximumFractionDigits: 0 });
  /** A round limit has no cents. */
  const price = moneyWriter(locale, currency, { trailingZeroDisplay: "stripIfInteger" } as Intl.NumberFormatOptions);
  /** A guess has two exact digits, and no cents. */
  const guess = (amount: number) => {
    const unit = unitOf(currency);
    const step = 10 ** Math.max(Math.floor(Math.log10(Math.max(amount / unit, 1))) - 1, 0) * unit;
    return round(Math.round(amount / step) * step);
  };
  const count = new Intl.NumberFormat(locale).format;
  const day = dayWriter(locale);
  const shortDay = dayWriter(locale, { month: "short", day: "numeric" });
  const monthName = dayWriter(locale, { month: "long" })(isoDay(0));

  const days = addUpMonth(parts, base, daysInMonth);
  const today = days.filter(({ isGuess }) => !isGuess).length - 1;
  const scrub = useScrub({ label: `Cost in ${monthName}, day by day`, count: days.length, describe, start: Math.max(today, 0) });
  /** The day people point at in the chart. All numbers follow it. */
  const pointed = scrub.active;
  const at = pointed ?? today;
  const shown = days[at] ?? { used: parts.map(() => 0), costs: parts.map(() => 0), total: base, isGuess: false };
  const end = days.length === daysInMonth ? days[daysInMonth - 1] : undefined;
  const isDone = today === daysInMonth - 1;
  const crossing = limit === null ? -1 : days.findIndex(({ total }) => total > limit);
  // Sorted by what they cost now, so rows stay where they are while people move through the days.
  const order = parts.map((_, index) => index).sort((a, b) => (days[today]?.costs[b] ?? 0) - (days[today]?.costs[a] ?? 0));
  const chosenIndex = parts.findIndex(({ name }) => name === chosen);
  /** Every bar is a part of the whole sum, so the longest one does not look like a limit that is used up. */
  const whole = Math.max(shown.total, 1);

  /** What one day added, and which part did most of it. */
  function describeDay(index: number) {
    const before = days[index - 1];
    const added = days[index].total - (before?.total ?? base);
    if (added === 0) return `${money(0)} on that day`;
    const costs = days[index].costs.map((cost, part) => cost - (before?.costs[part] ?? 0));
    const largest = costs.indexOf(Math.max(...costs));
    return `${money(added)} on that day${costs[largest] > added / 2 && parts.length > 1 ? `, most of it ${parts[largest].name.toLocaleLowerCase(locale)}` : ""}`;
  }

  /** What screen readers say for a day. */
  function describe(index: number) {
    if (!days[index]) return "";
    return `${day(isoDay(index))}: ${days[index].isGuess ? `about ${guess(days[index].total)}` : money(days[index].total)}. ${days[index].isGuess ? "A guess." : describeDay(index)}`;
  }

  const limitText = limit === null ? "" : `your ${price(limit)} limit`;
  const warning = crossing < 0 ? "" : crossing <= today ? `Over ${limitText} since ${shortDay(isoDay(crossing))}` : `Passes ${limitText} around ${shortDay(isoDay(crossing))}`;

  return (
    <Card className="@container w-full max-w-3xl gap-0 p-0 text-sm">
      <h2 className="sr-only">Usage in {monthName}</h2>
      <div className="grid gap-x-8 gap-y-5 p-4 @lg:grid-cols-[1.25fr_1fr] @lg:p-5">
        <Figure
          label={pointed === undefined ? (isDone ? monthName : `${monthName} so far`) : `Until ${day(isoDay(at))}${shown.isGuess ? ", if it goes on like this" : ""}`}
          value={shown.isGuess ? `about ${guess(shown.total)}` : money(shown.total)}
          note={pointed === undefined ? (today < 0 ? "Nothing used yet" : `Day ${count(today + 1)} of ${count(daysInMonth)}`) : shown.isGuess ? "A guess from the last 7 days" : describeDay(at)}
        />
        {!isDone && (
          <Figure
            label={`By ${day(isoDay(daysInMonth - 1))}`}
            value={end ? `about ${guess(end.total)}` : "Too early to say"}
            quiet
            note={
              warning ? (
                <Badge variant={crossing <= today ? "destructive" : "yellow"} className="mt-2 shrink items-start gap-1.5 rounded-md px-2.5 py-1 text-sm text-balance whitespace-normal">
                  <svg viewBox="0 0 24 24" className="mt-0.5 size-4!" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 4 2.8 19.5h18.4zM12 10v4M12 17h.01" />
                  </svg>
                  {warning}
                </Badge>
              ) : end ? (
                limitText ? `Under ${limitText}` : "If the month goes on like the last 7 days"
              ) : (
                "We can guess after three days."
              )
            }
          />
        )}
      </div>

      {days.length > 0 && (
        <div className="px-4 pt-2 pb-4 @lg:px-5 @lg:pb-5">
          <UsageChart
            days={days}
            daysInMonth={daysInMonth}
            part={chosenIndex < 0 ? undefined : chosenIndex}
            limit={limit ?? undefined}
            limitLabel={limit === null ? undefined : `Your limit, ${price(limit)}`}
            dayLabel={(index) => shortDay(isoDay(index))}
            scrub={scrub}
            locale={locale}
            currency={currency}
            unit={unitOf(currency)}
          />
        </div>
      )}

      <ul aria-label="What it is made of" className="divide-y border-t">
        {order.map((index) => {
          const { name, unit, included } = parts[index];
          const free = Math.max(included - shown.used[index], 0);
          const isChosen = chosen === name;
          return (
            <li key={name}>
              <button
                type="button"
                aria-pressed={isChosen}
                onClick={() => setChosen(isChosen ? undefined : name)}
                className="relative w-full cursor-pointer outline-ring transition-colors hover:bg-accent focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 aria-pressed:bg-muted"
              >
                <Row
                  name={name}
                  detail={`${count(shown.used[index])} ${unit}${included ? (free ? `, ${count(free)} still free` : `, ${count(included)} free`) : ""}`}
                  amount={shown.isGuess ? guess(shown.costs[index]) : money(shown.costs[index])}
                  share={shown.costs[index] / whole}
                  bar={cn("bg-chart-1", chosen !== undefined && !isChosen && "opacity-35")}
                />
              </button>
            </li>
          );
        })}
        {base > 0 && (
          <li>
            <Row name={baseName} detail="The same every month" amount={money(base)} share={base / whole} bar={cn("bg-chart-1", chosen !== undefined && "opacity-35")} />
          </li>
        )}
      </ul>
      <p className="flex justify-between gap-4 border-t px-4 py-4 text-base font-semibold tabular-nums @lg:px-5">
        <span>{shown.isGuess ? "Total, about" : "Total"}</span>
        {shown.isGuess ? guess(shown.total) : money(shown.total)}
      </p>
    </Card>
  );
}

function Figure({ label, value, note, quiet }: { label: string; value: string; note: ReactNode; quiet?: boolean }) {
  return (
    <div>
      <p className="text-muted-foreground">{label}</p>
      <p className={cn("mt-1 text-3xl leading-10 font-semibold tracking-tight tabular-nums @lg:text-4xl", quiet && "text-muted-foreground")}>{value}</p>
      <div className="mt-1 text-pretty text-muted-foreground tabular-nums">{note}</div>
    </div>
  );
}

function Row({ name, detail, amount, share, bar }: { name: string; detail: string; amount: string; share: number; bar: string }) {
  return (
    <span className="grid grid-cols-[1fr_auto] items-center gap-x-4 px-4 py-3.5 text-left @lg:px-5 @2xl:grid-cols-[1fr_12rem_6rem]">
      <span className="min-w-0">
        <span className="block font-medium wrap-anywhere">{name}</span>
        <span className="block text-muted-foreground tabular-nums">{detail}</span>
      </span>
      <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-muted @max-2xl:order-1 @max-2xl:col-span-2 @max-2xl:mt-2.5">
        <span className={cn("block h-full origin-left rounded-full transition-[scale,opacity] duration-200 ease-out motion-reduce:transition-none", bar)} style={{ scale: `${share} 1` }} />
      </span>
      <span className="text-right font-medium tabular-nums">{amount}</span>
    </span>
  );
}

function Loading() {
  return (
    <Card className="@container w-full max-w-3xl gap-0 p-0">
      <p role="status" className="sr-only">
        Loading the usage
      </p>
      <div aria-hidden="true">
        <div className="grid grid-cols-2 gap-8 p-4 @lg:p-5">
          {["so-far", "end"].map((key) => (
            <div key={key} className="flex flex-col gap-3">
              <Skeleton className="w-24" />
              <Skeleton className="h-8 w-32 max-w-full" />
            </div>
          ))}
        </div>
        <Skeleton className="mx-4 mb-5 h-52 w-auto @lg:mx-5" />
        {[38, 26, 44, 30].map((width) => (
          <div key={width} className="flex h-14 items-center justify-between border-t px-4 @lg:px-5">
            <Skeleton style={{ width: `${width}%` }} />
            <Skeleton className="w-16" />
          </div>
        ))}
      </div>
    </Card>
  );
}
