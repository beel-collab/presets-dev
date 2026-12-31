"use client";

import { type ReactNode, useState } from "react";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { getTicks } from "@/components/presets/chart-math";
import { seriesFill } from "@/components/presets/chart-parts";
import { EmptyState } from "@/components/presets/empty-state";
import { Skeleton } from "@/components/presets/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/presets/tabs";
import { cn } from "@/lib/utils";

export interface RevenueAccount {
  name: string;
  /** What the account paid in each month, in the order of `months`. 0 when it was no customer. */
  amounts: number[];
  /** Why it changed, by month, such as { "2026-12": "Opened a second office" }. */
  notes?: Record<string, string>;
}

type Change = "new" | "more" | "less" | "lost";
const changes: { id: Change; label: string; look: string; title: (count: number) => string; none: string }[] = [
  { id: "new", label: "New", look: seriesFill(3), title: (count) => `${count} new ${count === 1 ? "customer" : "customers"}`, none: "Nobody new started this month." },
  { id: "more", label: "Pay more", look: seriesFill(5), title: (count) => `${count} ${count === 1 ? "pays" : "pay"} more`, none: "Nobody pays more than the month before." },
  { id: "less", label: "Pay less", look: seriesFill(1), title: (count) => `${count} ${count === 1 ? "pays" : "pay"} less`, none: "Nobody pays less than the month before." },
  { id: "lost", label: "Lost", look: "bg-destructive", title: (count) => `${count} ${count === 1 ? "customer" : "customers"} left`, none: "Nobody left this month." },
];

interface Line {
  name: string;
  before: number;
  now: number;
  note?: string;
}

const glide = "transition-[clip-path,opacity,transform] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";
const sum = (lines: Line[], of: (line: Line) => number) => lines.reduce((total, line) => total + of(line), 0);
const difference = ({ before, now }: Line) => now - before;
/** The sign says it too. */
const tone = (amount: number) => (amount < 0 ? "text-red-ink" : "text-green-ink");
/** How many rows a long list starts with. */
const few = 6;

export interface RevenueChangesProps {
  title?: string;
  /** Year and month, such as "2026-12", oldest first. At least two. Leave it out while you load. */
  months?: string[];
  /** Leave it out while you load. */
  accounts?: RevenueAccount[];
  /** How to write the money, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  /** Shows gray shapes, also when the months or the accounts are missing. */
  loading?: boolean;
  /** Says that loading did not work. */
  failed?: boolean;
  onRetry?: () => void;
  locale?: string;
}

export function RevenueChanges({
  title = "Monthly income",
  months,
  accounts,
  format = { style: "currency", currency: "USD", maximumFractionDigits: 0 },
  loading,
  failed,
  onRetry,
  locale = "en-US",
}: RevenueChangesProps) {
  /** Without a choice it is the newest month, also when the months come later. */
  const [chosen, setChosen] = useState<number>();
  const [step, setStep] = useState<string>("new");
  const [pointed, setPointed] = useState<string>();
  const [long, setLong] = useState(false);

  if (loading || failed || !months || !accounts || months.length < 2 || accounts.length === 0) return <Without title={title} loading={loading || (!failed && !(months && accounts))} failed={failed} onRetry={onRetry} />;

  const month = Math.min(Math.max(chosen ?? months.length - 1, 1), months.length - 1);
  const write = new Intl.NumberFormat(locale, format).format;
  const signed = new Intl.NumberFormat(locale, { ...format, signDisplay: "exceptZero" }).format;
  const short = new Intl.NumberFormat(locale, { ...format, signDisplay: "exceptZero", notation: "compact", maximumFractionDigits: 1, minimumFractionDigits: 0 }).format;

  const monthName = (index: number, options: Intl.DateTimeFormatOptions = { month: "long" }) => new Date(`${months[index]}-01T00:00:00Z`).toLocaleDateString(locale, { ...options, timeZone: "UTC" });

  const lines: Line[] = accounts.map(({ name, amounts, notes }) => ({ name, before: amounts[month - 1] ?? 0, now: amounts[month] ?? 0, note: notes?.[months[month]] }));
  const kind = ({ before, now }: Line): Change | undefined => (before === now ? undefined : before === 0 ? "new" : now === 0 ? "lost" : now > before ? "more" : "less");
  const start = sum(lines, ({ before }) => before);
  const end = sum(lines, ({ now }) => now);

  // Each step starts where the one before it stopped, so the last one always ends at the new total.
  const steps = changes.map((change, index) => {
    const earlier = changes.slice(0, index).map(({ id }) => id);
    const own = lines.filter((line) => kind(line) === change.id).sort((a, b) => Math.abs(b.now - b.before) - Math.abs(a.now - a.before));
    const from = start + sum(lines.filter((line) => earlier.includes(kind(line)!)), difference);
    return { ...change, lines: own, from, to: from + sum(own, difference) };
  });
  const columns = [
    { id: "before", label: monthName(month - 1, { month: "short" }), from: 0, to: start, look: seriesFill(0), lines: lines.filter(({ before }) => before).sort((a, b) => b.before - a.before), title: (count: number) => `${count} ${count === 1 ? "customer" : "customers"} in ${monthName(month - 1)}`, none: "No customers yet." },
    ...steps,
    { id: "after", label: monthName(month, { month: "short" }), from: 0, to: end, look: seriesFill(0), lines: lines.filter(({ now }) => now).sort((a, b) => b.now - a.now), title: (count: number) => `${count} ${count === 1 ? "customer" : "customers"} in ${monthName(month)}`, none: "No customers left." },
  ];
  const isTotal = (id: string) => id === "before" || id === "after";

  // Changes are small next to the totals. Then the scale starts higher, and the two totals show a cut.
  const levels = [start, end, ...steps.map(({ to }) => to)];
  const [lowest, highest] = [Math.min(...levels), Math.max(...levels, 1)];
  const isCut = lowest > highest * 0.5;
  const bottom = isCut ? getTicks(lowest - Math.max((highest - lowest) * 0.6, highest * 0.04), highest, 6)[0] : 0;
  const at = (amount: number) => ((Math.max(amount, bottom) - bottom) / ((highest - bottom) * 1.02)) * 100;
  /** A piece fills the whole column and is cut to its size, so a change of month moves nothing else. */
  function piece(from: number, to: number, gap: number) {
    const [low, high] = [at(Math.min(from, to)), at(Math.max(from, to))];
    return `inset(min(${100 - high}%, ${100 - low}% - 2px) 0 calc(${low}% + ${gap}px) 0 round 4px)`;
  }

  function goTo(next: number) {
    setChosen(next);
    setPointed(undefined);
  }

  return (
    <Card className="@container w-full max-w-4xl gap-0 overflow-hidden p-0">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4 p-4 @lg:p-5">
        <div className="min-w-0">
          <h2 className="text-sm text-muted-foreground">{title}</h2>
          <p className="mt-1 text-4xl leading-11 font-semibold tracking-tight">
            <AnimatedCounter value={end} format={format} locale={locale} />
          </p>
          <p className="mt-1.5 flex" role="status">
            <Badge variant={end > start ? "green" : end < start ? "destructive" : "secondary"} className="tabular-nums">
              {end !== start && <Icon path={end > start ? "M12 19V5M6 11l6-6 6 6" : "M12 5v14M6 13l6 6 6-6"} />}
            {end === start ? `The same as in ${monthName(month - 1)}` : `${write(Math.abs(end - start))} ${end > start ? "more" : "less"} than in ${monthName(month - 1)}`}
            {start > 0 && end !== start && ` (${new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" }).format(end / start - 1)})`}
            </Badge>
          </p>
        </div>
        <div className="flex items-center gap-1 @max-md:w-full" role="group" aria-label="Month">
          <Button variant="secondary" size="icon" aria-label="Month before" disabled={month === 1} focusableWhenDisabled onClick={() => goTo(month - 1)}>
            <Icon path="m15 18-6-6 6-6" />
          </Button>
          <span className="min-w-36 flex-1 text-center text-sm font-semibold">{monthName(month, { month: "long", year: "numeric" })}</span>
          <Button variant="secondary" size="icon" aria-label="Next month" disabled={month === months.length - 1} focusableWhenDisabled onClick={() => goTo(month + 1)}>
            <Icon path="m9 18 6-6-6-6" />
          </Button>
        </div>
      </div>

      <Tabs
        value={step}
        onValueChange={(value) => {
          setStep(value);
          setPointed(undefined);
          setLong(false);
        }}
        className="gap-0"
      >
        <TabsList line={false} aria-label="What changed" className="grid w-full grid-cols-6 gap-0 self-stretch rounded-none border-0 bg-transparent p-1.5 @lg:px-3">
          {columns.map(({ id, label, from, to, look, lines: own }, index) => {
            const isOpen = id === step;
            let edge = from;
            return (
              <TabsTrigger
                key={id}
                value={id}
                className="group h-auto min-w-0 flex-col items-stretch gap-0 rounded-lg px-0 py-3 data-active:bg-muted"
              >
                <span aria-hidden="true" className="relative mx-[16%] h-44 [container-type:size] @2xl:h-56">
                  {isTotal(id) ? (
                    <span className={cn("absolute inset-0", glide, look)} style={{ clipPath: piece(bottom, to, 0) }}>
                      {isCut && (
                        <svg viewBox="0 0 60 8" preserveAspectRatio="none" className="absolute inset-x-0 bottom-3 h-2 w-full stroke-card group-data-active:stroke-muted" fill="none">
                          <path d="M0 6 6 2l6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4" strokeWidth="3" vectorEffect="non-scaling-stroke" />
                        </svg>
                      )}
                    </span>
                  ) : (
                    own.map(({ name, before, now }) => {
                      const start = edge;
                      edge += now - before;
                      return (
                        <span
                          key={name}
                          onPointerEnter={() => isOpen && setPointed(name)}
                          onPointerLeave={() => setPointed(undefined)}
                          className={cn("absolute inset-0 starting:opacity-0", glide, look, isOpen && pointed && pointed !== name && "opacity-25")}
                          style={{ clipPath: piece(start, edge, 1.5) }}
                        />
                      );
                    })
                  )}
                  {/* Leads to the next step. */}
                  {index < columns.length - 1 && (
                    <span className={cn("absolute top-0 left-full h-px w-[47%] bg-foreground/30", glide)} style={{ transform: `translateY(${100 - at(to)}cqh)` }} />
                  )}
                  {!isTotal(id) && own.length === 0 && <span className={cn("absolute top-0 left-0 h-px w-full bg-foreground/30", glide)} style={{ transform: `translateY(${100 - at(to)}cqh)` }} />}
                </span>
                {/* On a phone a name of two words takes two lines, so it does not touch the next one. */}
                <span className="mx-auto mt-3 flex w-min items-end text-center text-[0.6875rem] leading-4 whitespace-normal @max-md:h-8 @md:w-full @md:justify-center @md:text-xs @lg:text-sm">{label}</span>
                <span className="truncate text-center text-[0.6875rem] leading-4 text-foreground tabular-nums @md:text-xs @lg:text-sm">
                  <span className="@max-2xl:hidden">{isTotal(id) ? write(to) : signed(to - from)}</span>
                  <span className="@2xl:hidden">{isTotal(id) ? short(to).replace("+", "") : short(to - from)}</span>
                </span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {columns.map(({ id, title: name, none, lines: own, from, to }) => {
          const total = isTotal(id);
          const shown = long || own.length <= few + 1 ? own : own.slice(0, few);
          return (
            <TabsContent key={id} value={id} className="rounded-none border-t focus-visible:-outline-offset-2">
              <div className="flex min-h-11 items-center justify-between gap-4 px-4 pt-3 @lg:px-5">
                <h3 className="text-base font-semibold">{own.length ? name(own.length) : none}</h3>
                {own.length > 0 && <span className={cn("text-base font-semibold tabular-nums", !total && tone(to - from))}>{total ? write(to) : signed(to - from)}</span>}
              </div>
              {own.length > 0 && (
                <ul className="pb-3" onPointerLeave={() => setPointed(undefined)}>
                  {shown.map(({ name: account, before, now, note }) => (
                    <li
                      key={account}
                      onPointerEnter={() => setPointed(account)}
                      className={cn("flex min-h-11 items-center gap-3 px-4 py-2 transition-colors @lg:px-5", !total && pointed === account && "bg-accent")}
                    >
                      <Avatar name={account} size="sm" aria-hidden="true" className="rounded-sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{account}</span>
                        {note && !total && <span className="block text-xs text-muted-foreground">{note}</span>}
                      </span>
                      {!total && before > 0 && (
                        <span className="text-right text-xs text-muted-foreground tabular-nums @max-xs:hidden">
                          {write(before)} to {write(now)}
                        </span>
                      )}
                      <span className={cn("min-w-16 text-right font-medium tabular-nums", !total && tone(now - before))}>{total ? write(id === "before" ? before : now) : signed(now - before)}</span>
                    </li>
                  ))}
                  {own.length > few + 1 && (
                    <li className="px-2 pt-1 @lg:px-4">
                      <Button variant="ghost" size="sm" className="px-2" onClick={() => setLong(!long)}>
                        {long ? "Show fewer" : `Show ${own.length - few} more`}
                      </Button>
                    </li>
                  )}
                </ul>
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </Card>
  );
}

/** What shows while there are no numbers: loading, a problem, or nothing yet. */
function Without({ title, loading, failed, onRetry }: Pick<RevenueChangesProps, "title" | "loading" | "failed" | "onRetry">) {
  let body: ReactNode;
  if (loading) {
    body = (
      <div className="p-4 pt-0 @lg:p-5 @lg:pt-0">
        <span role="status" className="sr-only">
          Loading accounts
        </span>
        <Skeleton className="h-9 w-40" />
        <div className="mt-12 flex h-52 items-end gap-[6%]" aria-hidden="true">
          {[60, 25, 20, 15, 20, 70].map((height, index) => (
            <Skeleton key={index} className="flex-1 rounded-sm" style={{ height: `${height}%` }} />
          ))}
        </div>
      </div>
    );
  } else {
    body = (
      <EmptyState
        className="border-t"
        kind={failed ? "error" : "first"}
        title={failed ? "The accounts did not load" : "Nothing to compare yet"}
        description={failed ? "Check your connection and try again." : "After two months you see here what changed."}
        action={
          failed &&
          onRetry && (
            <Button variant="secondary" onClick={onRetry}>
              Try again
            </Button>
          )
        }
      />
    );
  }
  return (
    <Card aria-busy={loading} className="@container w-full max-w-4xl gap-0 overflow-hidden p-0">
      <h2 className="p-4 text-sm text-muted-foreground @lg:p-5">{title}</h2>
      {body}
    </Card>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
