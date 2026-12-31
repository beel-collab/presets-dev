"use client";

import { type ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { dayWriter, moneyWriter, unitOf } from "@/components/presets/billing-money";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { EmptyState } from "@/components/presets/empty-state";
import { PlanChanges, type PlanFeature } from "@/components/presets/plan-comparison-changes";
import { type CurrentPlan, getQuote, type Period, type Plan } from "@/components/presets/plan-comparison-sums";
import { RadioCard, RadioCards } from "@/components/presets/radio-cards";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Skeleton } from "@/components/presets/skeleton";

export interface PlanChange {
  plan: string;
  period: Period;
  /** The day it starts. */
  start: string;
  /** What people agreed to pay today, with tax. Work it out again on your server. */
  due: number;
}

type Choice = { plan: string; period: Period };

export interface PlanComparisonProps {
  /** The smallest plan first. Leave out plans, features or current while you load. */
  plans?: Plan[];
  features?: PlanFeature[];
  current?: CurrentPlan;
  /** A change people made before, that starts when the paid time is over. */
  waiting?: Choice;
  /** The day of today at your company, such as "2026-12-23". */
  today: string;
  /** In hundredths of a percent, so 8.25% is 825. */
  taxRate: number;
  /** Makes the change. Throw an error when it did not work. */
  onChangePlan: (change: PlanChange) => Promise<unknown>;
  /** Takes back a change that has not started yet. Throw an error when it did not work. */
  onKeepPlan: () => Promise<unknown>;
  currency?: string;
  locale?: string;
  loading?: boolean;
}

const words = { month: "every month", year: "every year" };

export function PlanComparison({ plans, features, current, loading, ...props }: PlanComparisonProps) {
  if (loading || !plans || !features || !current) return <Loading />;
  if (plans.length > 0) return <Comparison plans={plans} features={features} current={current} {...props} />;
  return (
    <Card className="w-full max-w-4xl p-0">
      <EmptyState as="h2" title="There is no plan to change to" description="Nothing changes on what you have." />
    </Card>
  );
}

const isSame = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function Comparison({
  plans,
  features,
  current,
  waiting: firstWaiting,
  today,
  taxRate,
  onChangePlan,
  onKeepPlan,
  currency = "USD",
  locale = "en-US",
}: Omit<PlanComparisonProps, "loading"> & Required<Pick<PlanComparisonProps, "plans" | "features" | "current">>) {
  /** The plan after a change made here. */
  const [changed, setChanged] = useState<CurrentPlan & { paid: number }>();
  /** A smaller plan that starts when the paid time is over. */
  const [waiting, setWaiting] = useState(firstWaiting);
  // What your server says by now counts. The same in a new object changes nothing.
  const [loaded, setLoaded] = useState({ current, waiting: firstWaiting });
  if (!isSame(loaded, { current, waiting: firstWaiting })) {
    setLoaded({ current, waiting: firstWaiting });
    setWaiting(firstWaiting);
    if (changed?.plan !== current.plan || changed.period !== current.period) setChanged(undefined);
  }
  const now = changed ?? current;
  const rank = plans.findIndex(({ id }) => id === now.plan);
  const [picked, setChosen] = useState<Choice>({ plan: "", period: current.period });
  // Until people choose, and when their choice is gone: the next bigger plan, or a smaller one from the biggest.
  const [first] = useState((plans[rank + 1] ?? plans[rank - 1] ?? plans[rank]).id);
  const chosen = { ...picked, plan: [picked.plan, first].find((id) => plans.some((plan) => plan.id === id)) ?? plans[0].id };
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const result = useRef<HTMLHeadingElement>(null);

  const money = moneyWriter(locale, currency);
  const price = moneyWriter(locale, currency, { trailingZeroDisplay: "stripIfInteger" } as Intl.NumberFormatOptions);
  const [near, far] = [dayWriter(locale), dayWriter(locale, { month: "long", day: "numeric", year: "numeric" })];
  /** A day that is more than half a year away also says the year. */
  const day = (date: string) => (Date.parse(date) - Date.parse(today) > 180 * 86_400_000 ? far(date) : near(date));
  const nameOf = (id: string) => plans.find((plan) => plan.id === id)?.name ?? id;
  const quote = getQuote(plans, now, today, chosen, taxRate);
  const isWaiting = waiting?.plan === chosen.plan && waiting.period === chosen.period;
  const [name, nowName] = [nameOf(chosen.plan), nameOf(now.plan)];
  /** What the button changes to. */
  const target = chosen.plan === now.plan ? (chosen.period === "year" ? "yearly" : "monthly") : name;

  function choose(next: Partial<Choice>) {
    setChosen({ ...chosen, ...next });
    setFailed(false);
  }

  async function save(work: () => Promise<unknown>, then: () => void) {
    if (saving) return;
    setSaving(true);
    setFailed(false);
    try {
      await work();
      flushSync(then);
      // The button that was pressed is gone, so the keyboard goes on from the result.
      result.current?.focus();
    } catch {
      setFailed(true);
    }
    setSaving(false);
  }

  const confirm = () =>
    save(
      () => onChangePlan({ ...chosen, start: quote.start, due: quote.due }),
      () => {
        setWaiting(quote.isNow ? undefined : chosen);
        if (quote.isNow) setChanged({ ...chosen, start: chosen.period === now.period ? now.start : today, end: quote.end, paid: quote.due });
      },
    );
  const keep = () =>
    save(onKeepPlan, () => {
      setWaiting(undefined);
      setChosen({ plan: now.plan, period: now.period });
    });

  const problem = failed && (
    <p role="alert" className="text-pretty text-destructive">
      That did not work. You are still on {nowName}. Try again.
    </p>
  );
  const heading = (text: ReactNode) => (
    <h3 ref={result} tabIndex={-1} className="text-base font-semibold text-pretty outline-none">
      {text}
    </h3>
  );

  return (
    <Card className="@container w-full max-w-4xl gap-0 p-0 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 @lg:p-5">
        <h2 className="text-lg font-semibold">Change plan</h2>
        <SegmentedControl<Period>
          aria-label="How often you pay"
          value={chosen.period}
          onValueChange={(period) => choose({ period })}
          options={[
            { value: "month", label: "Monthly" },
            { value: "year", label: "Yearly" },
          ]}
          readOnly={saving}
        />
      </div>

      <RadioCards aria-label="Plan" value={chosen.plan} onValueChange={(plan) => choose({ plan })} readOnly={saving} className="px-4 pb-5 @lg:px-5 @2xl:grid-cols-3">
        {plans.map((plan) => {
          const saved = plan.month * 12 - plan.year;
          return (
            <RadioCard
              key={plan.id}
              value={plan.id}
              title={plan.name}
              description={
                <>
                  <span className="text-xl font-semibold tracking-tight text-foreground tabular-nums">{price(plan[chosen.period])}</span> {words[chosen.period]}
                  {chosen.period === "year" && saved > 0 && <span className="mt-1 block text-green-ink tabular-nums">{price(saved)} less than monthly</span>}
                </>
              }
              aside={plan.id === now.plan ? <Badge variant="blue" className="-my-1">Now</Badge> : undefined}
            />
          );
        })}
      </RadioCards>

      <div className="grid @2xl:grid-cols-[1fr_22rem]">
        <section aria-label="What changes" className="px-4 pb-4 @lg:px-5 @lg:pb-5 @2xl:pt-2.5">
          {now.plan === chosen.plan ? (
            <p className="text-pretty text-muted-foreground">{quote.isSame ? "Choose another plan to see what you get and what you lose." : `You keep everything ${name} has. Only the payment changes.`}</p>
          ) : (
            <PlanChanges features={features} from={now.plan} to={chosen.plan} locale={locale} />
          )}
        </section>

        <section aria-label="Payment" className="mx-4 mb-4 flex flex-col gap-5 rounded-lg bg-muted p-4 @lg:mx-5 @lg:mb-5 @2xl:ms-0">
          {quote.isSame ? (
            <div role="status">
              {heading(`You are on ${name}`)}
              <p className="mt-1.5 text-pretty text-muted-foreground">
                {changed && changed.paid > 0 && `You paid ${money(changed.paid)} today. `}
                {waiting ? `${nameOf(waiting.plan)} starts on ${day(now.end)}.` : `The next payment is ${money(quote.then)} on ${day(now.end)}.`}
              </p>
            </div>
          ) : isWaiting ? (
            <>
              <div role="status">
                {heading(`${name} starts on ${day(now.end)}`)}
                <p className="mt-1.5 text-pretty text-muted-foreground">
                  Until then you have everything {nowName} has. We charge {money(quote.then)} on that day, not before.
                </p>
              </div>
              {problem}
              <Button variant="secondary" loading={saving} onClick={keep} className="mt-auto">
                Keep {nowName}
                {now.period !== chosen.period && now.plan === chosen.plan && `, paid ${words[now.period]}`}
              </Button>
            </>
          ) : (
            <>
              {quote.isNow && (
                <dl className="flex flex-col gap-2.5 tabular-nums">
                  <Line name={`${name}, ${day(quote.start)} to ${day(quote.end)}`}>{money(quote.price)}</Line>
                  {quote.credit > 0 && <Line name={`${nowName}, paid but not used`}>{money(-quote.credit)}</Line>}
                  {quote.rest > 0 && <Line name="Kept for your next payment">{money(quote.rest)}</Line>}
                  <Line name="Tax">{money(quote.tax)}</Line>
                </dl>
              )}
              <div className={quote.isNow ? "border-t border-input pt-4" : undefined}>
                <p className="flex items-baseline justify-between gap-4">
                  <span className="text-base font-semibold">Today</span>
                  <AnimatedCounter value={quote.due / unitOf(currency)} format={{ style: "currency", currency }} locale={locale} className="text-2xl font-semibold tracking-tight" />
                </p>
                <p className="mt-1.5 text-pretty text-muted-foreground tabular-nums">
                  {quote.isNow ? "Then" : `You keep ${nowName} until ${day(now.end)}. Then`} {money(quote.then)} {words[chosen.period]}
                  {quote.isNow ? `, from ${day(quote.end)}` : ""}, with tax.
                </p>
              </div>
              {problem}
              <Button loading={saving} onClick={confirm} className="mt-auto h-auto pointer-coarse:min-h-10 min-h-9 py-2 whitespace-normal">
                Change to {target} {quote.due > 0 ? `and pay ${money(quote.due)}` : quote.isNow ? "now" : `on ${day(now.end)}`}
              </Button>
            </>
          )}
        </section>
      </div>
    </Card>
  );
}

function Line({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="min-w-0 text-pretty text-muted-foreground wrap-anywhere">{name}</dt>
      <dd className="shrink-0">{children}</dd>
    </div>
  );
}

function Loading() {
  return (
    <Card className="@container w-full max-w-4xl gap-0 p-0 text-sm">
      <h2 className="p-4 text-lg leading-9 font-semibold @lg:p-5">Change plan</h2>
      <p role="status" className="sr-only">
        Loading the plans
      </p>
      <div aria-hidden="true">
        <div className="grid gap-3 px-4 pb-5 @lg:px-5 @2xl:grid-cols-3">
          {["one", "two", "three"].map((key) => (
            <Skeleton key={key} className="h-20 rounded-lg" />
          ))}
        </div>
        <div className="flex flex-col gap-4 p-4 @lg:p-5">
          {[52, 38, 60, 44].map((width) => (
            <Skeleton key={width} style={{ width: `${width}%` }} />
          ))}
        </div>
      </div>
    </Card>
  );
}
