export type Period = "month" | "year";

export interface Plan {
  id: string;
  name: string;
  /** Without tax, in the smallest unit, such as cents. */
  month: number;
  year: number;
}

export interface CurrentPlan {
  plan: string;
  period: Period;
  /** The first day of the time that is paid, such as "2026-12-09". */
  start: string;
  /** The day of the next payment. */
  end: string;
}

const dayNumber = (day: string) => Date.parse(`${day.slice(0, 10)}T00:00:00Z`) / 86_400_000;

/** The same day one month or one year later. January 31 becomes February 28. */
export function addPeriod(day: string, period: Period) {
  const [year, month, date] = day.slice(0, 10).split("-").map(Number);
  const months = month - 1 + (period === "year" ? 12 : 1);
  const last = new Date(Date.UTC(year, months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, months, Math.min(date, last))).toISOString().slice(0, 10);
}

/**
 * What a change costs today. Plans are in order, the smallest first.
 * A bigger plan, or paying for a year at once, starts today. Everything else waits until the paid time is over.
 */
export function getQuote(plans: Plan[], now: CurrentPlan, today: string, next: { plan: string; period: Period }, taxRate: number) {
  const rank = (id: string) => plans.findIndex((plan) => plan.id === id);
  // A plan you do not sell any more is not in the list. Nothing is taken off for it.
  const from = plans.find((plan) => plan.id === now.plan);
  const to = plans[rank(next.plan)];
  const nextPrice = to[next.period];
  const isSame = now.plan === next.plan && now.period === next.period;
  const isNow = rank(next.plan) > rank(now.plan) || (now.plan === next.plan && next.period === "year" && now.period === "month");
  const withTax = (amount: number) => amount + Math.round((amount * taxRate) / 10_000);
  if (isSame || !isNow) return { isSame, isNow: false, price: 0, credit: 0, tax: 0, due: 0, rest: 0, start: now.end, end: now.end, then: withTax(nextPrice) };

  const paidDays = Math.max(dayNumber(now.end) - dayNumber(now.start), 1);
  const daysLeft = Math.min(Math.max(dayNumber(now.end) - dayNumber(today), 0), paidDays);
  const credit = Math.round(((from?.[now.period] ?? 0) * daysLeft) / paidDays);
  // With the same period the day of payment stays, so only the days that are left are charged.
  const keepsDay = now.period === next.period;
  const price = keepsDay ? Math.round((nextPrice * daysLeft) / paidDays) : nextPrice;
  const before = Math.max(price - credit, 0);
  const due = withTax(before);
  return {
    isSame,
    isNow,
    price,
    credit,
    tax: due - before,
    due,
    /** What is left of the old plan when it is worth more than the new one. */
    rest: Math.max(credit - price, 0),
    start: today,
    end: keepsDay ? now.end : addPeriod(today, next.period),
    then: withTax(nextPrice),
  };
}
