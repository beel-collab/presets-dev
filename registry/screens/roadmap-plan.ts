export interface Plan {
  id: string;
  name: string;
  /** One of `groups`. */
  group: string;
  lead: string;
  /** The first day, as "YYYY-MM-DD". */
  start: string;
  /** The last day. It can be the same day. */
  end: string;
  /** How much is done, from 0 to 100. */
  done: number;
  /** The ids of the plans that have to end before this one starts. */
  after: string[];
  /** The date stands. When other plans get longer they cannot push it, and the page shows that they do not fit. */
  isFixed?: boolean;
}

// The groups, from the top to the bottom. Change them to yours.
export const groups = ["Product", "Platform", "Pricing", "Docs", "Safety", "Launch"];
/** The color of every group: soft for the whole bar, strong for the part that is done. */
export const groupLooks: Record<string, { bar: string; done: string }> = {
  Product: { bar: "border-primary/40 bg-chosen text-chosen-ink", done: "bg-primary" },
  Platform: { bar: "border-chart-4/40 bg-green-soft text-green-ink", done: "bg-chart-4" },
  Pricing: { bar: "border-chart-2/40 bg-orange-soft text-orange-ink", done: "bg-chart-2" },
  Docs: { bar: "border-chart-5/40 bg-pink-soft text-pink-ink", done: "bg-chart-5" },
  Safety: { bar: "border-chart-6/40 bg-teal-soft text-teal-ink", done: "bg-chart-6" },
  Launch: { bar: "border-chart-3/40 bg-purple-soft text-purple-ink", done: "bg-chart-3" },
};

/** From the start of the first day to the end of the last one, in days. While a bar is dragged, it can be between two days. */
export interface Span {
  from: number;
  to: number;
}
export type Spans = Map<string, Span>;

// Days are whole numbers, counted in UTC. So a time zone or summer time cannot move them.
export const toDay = (date: string) => Math.round(Date.parse(date) / 86_400_000);
export const toDate = (day: number) => new Date(day * 86_400_000).toISOString().slice(0, 10);

const short = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
export const writeDay = (day: number) => short.format(day * 86_400_000);
export const writeSpan = ({ from, to }: Span) => (to - from <= 1 ? writeDay(from) : `${writeDay(from)} – ${writeDay(to - 1)}`);
/** "A", "A and B" or "A, B and C". */
export const writeList = (names: string[]) => [names.slice(0, -1).join(", "), ...names.slice(-1)].filter(Boolean).join(" and ");
export const countDays = (days: number) => (days === 1 ? "1 day" : `${days} days`);

export const spanOf = ({ start, end }: Plan): Span => ({ from: toDay(start), to: toDay(end) + 1 });
export const spansOf = (plans: Plan[]): Spans => new Map(plans.map((plan) => [plan.id, spanOf(plan)]));
export const withSpan = (plan: Plan, { from, to }: Span): Plan => ({ ...plan, start: toDate(from), end: toDate(to - 1) });
export const isLate = (plan: Plan, now: number) => plan.done < 100 && toDay(plan.end) < now;

/** The first day a plan can start: when everything it waits for has ended. */
export function earliest(plans: Plan[], spans: Spans, id: string) {
  const after = plans.find((plan) => plan.id === id)?.after ?? [];
  return Math.max(-Infinity, ...after.map((one) => spans.get(one)?.to ?? -Infinity));
}

/** Gives one plan a new time. The plans that wait for it move along, but only as far as they have to. */
export function push(plans: Plan[], spans: Spans, id: string, span: Span): Spans {
  const next = new Map(spans).set(id, span);
  const queue = [id];
  // Links cannot go in a circle, so this comes to an end. The count is for data that is broken.
  for (let turn = 0; queue.length && turn < 10_000; turn++) {
    const current = queue.shift() as string;
    const end = next.get(current)?.to ?? 0;
    for (const plan of plans) {
      const own = next.get(plan.id);
      if (!own || plan.isFixed || !plan.after.includes(current) || own.from >= end) continue;
      next.set(plan.id, { from: end, to: end + own.to - own.from });
      queue.push(plan.id);
    }
  }
  return next;
}

/** Whether `id` can wait for `other`. It cannot when `other` already waits for it, also through others. */
export function canWaitFor(plans: Plan[], id: string, other: string): boolean {
  if (id === other) return false;
  const after = plans.find((plan) => plan.id === other)?.after ?? [];
  return after.every((one) => canWaitFor(plans, id, one));
}

/** Links that do not fit: a plan with a fixed date starts before something it waits for has ended. */
export function findClashes(plans: Plan[], spans: Spans) {
  return plans.flatMap((plan) =>
    plan.after.filter((id) => (spans.get(id)?.to ?? 0) > (spans.get(plan.id)?.from ?? 0)).map((id) => ({ from: id, to: plan.id })),
  );
}
