"use client";

import { type ReactNode, useId, useState } from "react";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { moneyWriter, unitOf } from "@/components/presets/billing-money";
import { buttonVariants } from "@/components/presets/button-variants";
import { Card } from "@/components/presets/card";
import { type CalculatorPlan, getBest, getCost, getZones, isPossible, type PayPeriod, type Use } from "@/components/presets/pricing-calculator-sums";
import { UsePicker } from "@/components/presets/pricing-calculator-use";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { cn } from "@/lib/utils";

/** The color of each plan, the same everywhere. */
const looks = [
  { tint: "bg-teal-soft text-teal-ink", bar: "bg-chart-6" },
  { tint: "bg-[color-mix(in_oklab,var(--chosen)_40%,var(--card))] text-chosen-ink", bar: "bg-primary" },
  { tint: "bg-purple-soft text-purple-ink", bar: "bg-chart-3" },
  { tint: "bg-orange-soft text-orange-ink", bar: "bg-chart-2" },
  { tint: "bg-pink-soft text-pink-ink", bar: "bg-chart-5" },
];
const lookOf = (plan: number) => looks[plan % looks.length];

export interface PricingCalculatorProps {
  /** What people have more or less of. One or two is best. */
  uses: Use[];
  /** The smallest first. */
  plans: CalculatorPlan[];
  /** Where people sign up. The plan, the period and the numbers are added to the address. */
  signUpHref: string;
  /** Where people go who need more than the largest number. Without it, the line about them is not there. */
  contactHref?: string;
  currency?: string;
  locale?: string;
}

export function PricingCalculator({
  uses,
  plans,
  signUpHref,
  contactHref,
  currency = "USD",
  locale = "en-US",
}: PricingCalculatorProps) {
  const [kept, setAmounts] = useState(() => uses.map(({ start }) => start));
  // Other things to count start again. The same ones in a new list keep what people chose.
  const names = uses.map(({ name }) => name).join("\n");
  const [loaded, setLoaded] = useState(names);
  if (loaded !== names) {
    setLoaded(names);
    setAmounts(uses.map(({ start }) => start));
  }
  const amounts = loaded === names ? kept : uses.map(({ start }) => start);
  const [period, setPeriod] = useState<PayPeriod>("month");
  const title = useId();
  if (plans.length === 0) return null;

  const short = { trailingZeroDisplay: "stripIfInteger" } as Intl.NumberFormatOptions;
  const money = moneyWriter(locale, currency, short);
  const count = new Intl.NumberFormat(locale).format;

  const best = getBest(plans, amounts, period);
  const plan = plans[best];
  const look = lookOf(best);
  const cost = getCost(plan, amounts, period);
  const all = plans.map((one) => getCost(one, amounts, period).total);
  const most = Math.max(...all, 1);

  // Part of the price is paid for the whole year at once, and the rest is paid when it is used.
  const metered = cost.lines.reduce((sum, line, index) => sum + (uses[index].metered ? line.cost : 0), 0);
  const upFront = (cost.total - metered) * 12;
  const bestTotal = (by: PayPeriod) => getCost(plans[getBest(plans, amounts, by)], amounts, by).total * 12;
  const saved = bestTotal("month") - bestTotal("year");
  const other = plans[getBest(plans, amounts, period === "month" ? "year" : "month")];

  const address = `${signUpHref}${signUpHref.includes("?") ? "&" : "?"}${new URLSearchParams([["plan", plan.name], ["period", period], ...uses.map(({ name }, index) => [name, String(amounts[index])])])}`;

  return (
    <Card role="group" aria-labelledby={title} className="@container w-full max-w-3xl gap-0 p-2 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-3 @lg:px-4 @lg:pt-4 @lg:pb-4">
        <h2 id={title} className="text-lg leading-6 font-semibold">
          What will it cost you?
        </h2>
        <SegmentedControl
          aria-label="How you pay"
          options={[
            { value: "month", label: "Monthly" },
            { value: "year", label: "Yearly" },
          ]}
          value={period}
          onValueChange={setPeriod}
          className="@max-md:w-full"
        />
      </div>

      {/* On a phone it stays in sight, so people see the price change while they move the sliders. */}
      <div className={cn("z-10 rounded-lg p-4 transition-colors duration-300 motion-reduce:transition-none @lg:p-5 @max-lg:sticky @max-lg:top-2", look.tint)}>
        <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
          <div role="status" className="min-w-0">
            <p>Cheapest for you</p>
            <p className="text-2xl leading-8 font-semibold tracking-tight wrap-anywhere @lg:text-4xl @lg:leading-12">
              {plan.name}
            </p>
          </div>
          <p className="flex items-baseline gap-1.5 @lg:gap-2">
            <AnimatedCounter
              value={cost.total / unitOf(currency)}
              format={{ style: "currency", currency, ...short }}
              locale={locale}
              className="text-3xl leading-8 font-semibold tracking-tight @lg:text-5xl @lg:leading-12"
            />
            <span>a month</span>
          </p>
        </div>
        <p className="mt-2 text-pretty tabular-nums @lg:mt-3">
          {period === "year"
            ? `${money(upFront)} today for the whole year${metered > 0 ? `, and ${money(metered)} each month for what you use` : ""}. ${saved > 0 ? `You save ${money(saved)} a year.` : ""}`
            : saved > 0
              ? `Pay yearly and save ${money(saved)} a year${other === plan ? "" : `, with ${other.name}`}.`
              : "Paid every month."}
        </p>
      </div>

      <div className="grid gap-x-10 gap-y-8 px-3 pt-6 pb-5 @lg:px-4">
        {uses.map((use, index) => (
          <UsePicker
            key={use.name}
            use={use}
            amount={amounts[index]}
            onAmount={(amount) => setAmounts((now) => now.with(index, amount))}
            zones={getZones(plans, uses, amounts, index, period).map((zone) => ({ ...zone, name: plans[zone.plan].name, bar: lookOf(zone.plan).bar }))}
            locale={locale}
          />
        ))}
      </div>

      <div className="grid border-t @2xl:mx-4 @2xl:grid-cols-2 @2xl:gap-x-12">
        <section aria-label={`How ${plan.name} adds up`} className="flex flex-col px-3 py-4 @lg:px-4 @2xl:px-0">
          <h3 className="text-base font-semibold">How it adds up</h3>
          <dl className="mt-3 flex flex-col gap-2.5 tabular-nums">
            <Line name={`${plan.name} plan`}>{money(cost.base)}</Line>
            {cost.lines.map(({ included, extra, pack, price, cost }, index) => (
              <Line
                key={uses[index].name}
                name={
                  extra > 0
                    ? `${count(extra)} more ${extra === 1 ? uses[index].one : uses[index].name}, ${money(price)} ${pack === 1 ? "each" : `per ${count(pack)}`}`
                    : `${count(amounts[index])} ${amounts[index] === 1 ? uses[index].one : uses[index].name}`
                }
                note={extra > 0 ? (included > 0 ? `The first ${count(included)} are included` : undefined) : `Up to ${count(included)} are included`}
              >
                {money(cost)}
              </Line>
            ))}
            <Line name="Each month" strong>
              {money(cost.total)}
            </Line>
          </dl>
        </section>

        <section aria-label="The same use on each plan" className="flex flex-col border-t px-3 py-4 @lg:px-4 @2xl:border-0 @2xl:px-0">
          <h3 className="text-base font-semibold">The same use on each plan</h3>
          <ul className="mt-3 flex flex-col gap-3.5 tabular-nums">
            {plans.map((one, index) => {
              const possible = isPossible(one, amounts) || index === best;
              const limit = one.uses.findIndex(({ most = Infinity }, use) => amounts[use] > most);
              return (
                <li key={one.name}>
                  <p className="flex flex-wrap justify-between gap-x-4">
                    <span className={cn("min-w-0 wrap-anywhere", index === best && "font-semibold")}>{one.name}</span>
                    <span className="ml-auto text-muted-foreground">
                      {possible ? (
                        <>
                          {index !== best && <span>{all[index] > cost.total ? `${money(all[index] - cost.total)} more` : "The same"}</span>}
                          <span className={cn("ml-3 inline-block min-w-16 text-right text-foreground", index === best && "font-semibold")}>{money(all[index])}</span>
                        </>
                      ) : (
                        `Only up to ${count(one.uses[limit].most ?? 0)} ${uses[limit].name}`
                      )}
                    </span>
                  </p>
                  <span aria-hidden="true" className="mt-1.5 block h-2 overflow-hidden rounded-full bg-muted">
                    <span
                      className={cn("block h-full origin-left rounded-full transition-[scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", lookOf(index).bar)}
                      style={{ scale: `${possible ? all[index] / most : 0} 1` }}
                    />
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 px-3 pt-1 pb-3 @lg:px-4 @lg:pb-4">
        {contactHref && (
          <p className="text-pretty text-muted-foreground tabular-nums">
            More than {new Intl.ListFormat(locale, { type: "disjunction" }).format(uses.map(({ max, name }) => `${count(max)} ${name}`))}?{" "}
            <a href={contactHref} className="rounded-sm font-medium text-foreground underline underline-offset-4 outline-ring focus-visible:outline-2">
              Talk to us
            </a>
          </p>
        )}
        <a href={address} className={cn(buttonVariants({ size: "lg" }), "ml-auto min-w-44 @max-md:w-full")}>
          Choose {plan.name}
        </a>
      </div>
    </Card>
  );
}

function Line({ name, note, strong, children }: { name: string; note?: string; strong?: boolean; children: ReactNode }) {
  return (
    <div className={cn("flex justify-between gap-4", strong && "mt-1 border-t pt-3 font-semibold")}>
      <dt className="min-w-0 text-pretty wrap-anywhere">
        {name}
        {note && <span className="block text-muted-foreground">{note}</span>}
      </dt>
      <dd className="shrink-0">{children}</dd>
    </div>
  );
}
