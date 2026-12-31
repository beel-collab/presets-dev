import { taxOn } from "@/components/presets/billing-money";
import { addPeriod, type CurrentPlan, getQuote, type Plan } from "@/components/presets/plan-comparison-sums";

export interface UpgradeSums {
  /** The bigger plan, from today until the next payment. Without tax, like credit. */
  price: number;
  /** What is left of the old plan. It is paid, but not used. */
  credit: number;
  tax: number;
  /** What people pay today: price - credit + tax. */
  due: number;
  start: string;
  /** The day of the next payment. */
  end: string;
  /** What they pay from then on, with tax. */
  then: number;
  /** How much that is above what they pay now, with tax. */
  more: number;
}

/** The prices of the plans are for one person. All amounts are whole cents. */
export function getUpgrade(plans: Plan[], current: CurrentPlan, to: string, people: number, today: string, taxRate: number): UpgradeSums {
  const { period } = current;
  const all = plans.map((plan) => ({ ...plan, month: plan.month * people, year: plan.year * people }));
  const priceOf = (id: string) => all.find((plan) => plan.id === id)?.[period] ?? 0;
  const [before, price] = [priceOf(current.plan), priceOf(to)];
  const then = price + taxOn(price, taxRate);
  const more = then - before - taxOn(before, taxRate);
  // Nothing was paid for a free plan, so there is nothing to take off. A whole month or year starts today.
  if (before === 0) return { price, credit: 0, tax: then - price, due: then, start: today, end: addPeriod(today, period), then, more };
  const quote = getQuote(all, current, today, { plan: to, period }, taxRate);
  return { price: quote.price, credit: quote.credit, tax: quote.tax, due: quote.due, start: quote.start, end: quote.end, then, more };
}
