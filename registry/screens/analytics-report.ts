/** What people can filter by. Each one has its own chart or list on the page. */
export type Dimension = "source" | "page" | "product" | "country" | "device" | "time";
type ListDimension = Exclude<Dimension, "time">;

/** Values of the same list mean "or": Norway or Sweden. Different lists mean "and". */
export type Filters = Partial<Record<Dimension, string[]>>;

/** Things that add up. The buy rate is worked out from them, never saved. */
export interface Numbers {
  visits: number;
  orders: number;
  /** In the smallest unit, such as cents. */
  revenue: number;
}

export interface Query {
  /** How many days, up to the newest one. The same number of days before them is what they are compared with. */
  range: number;
  /** Only a part of the range, as days ago. 0 is the newest day. */
  part?: { newest: number; oldest: number };
  filters: Filters;
}

export interface ReportRow {
  name: string;
  now: Numbers;
  before: Numbers;
}

/** One source, day by day. */
export interface SourceDays {
  name: string;
  /** 0 is the newest day. As many days as the longest range. */
  days: Numbers[];
}

/** One time of day, by day of the week. */
export interface TimeWeek {
  name: string;
  /** Seven entries. 0 is the weekday of the newest day, 1 is the weekday before it. */
  weekdays: Numbers[];
}

export interface Report {
  /** One entry for each day, with the filters. 0 is the newest. Twice as many days as the longest range. */
  days: Numbers[];
  /** The same days as the lists, without the filters. */
  all: Numbers;
  /** Each list ignores its own filter, so people can still see and add the other values. */
  lists: Record<ListDimension, ReportRow[]>;
  /** Ignores the filter by source, like the lists. */
  sources: SourceDays[];
  /** The same days as the lists. Ignores the filter by time. */
  times: TimeWeek[];
  /** How many visits got to each step on the way to an order, or further. The same days as the lists, with all filters. */
  steps: { name: string; visits: number }[];
}

export interface Visit {
  /** How many days before the newest day. */
  ago: number;
  source: string;
  country: string;
  device: string;
  time: string;
  pages: string[];
  /** What was ordered. The amount is for the whole line, in the smallest unit. */
  bought: { name: string; amount: number }[];
}

export const dimensions: Dimension[] = ["source", "page", "product", "country", "device", "time"];
const listed: ListDimension[] = ["source", "page", "product", "country", "device"];
const none = (): Numbers => ({ visits: 0, orders: 0, revenue: 0 });

function add(to: Numbers, visit: Visit, revenue: number) {
  to.visits++;
  if (visit.bought.length) to.orders++;
  to.revenue += revenue;
}

function valuesOf(visit: Visit, dimension: Dimension): string[] {
  if (dimension === "page") return visit.pages;
  if (dimension === "product") return visit.bought.map(({ name }) => name);
  return [visit[dimension]];
}

/** Counts visits into a report. This is the reference for your server: the same query has to give the same numbers. */
export function makeReport(visits: Visit[], { range, part, filters }: Query, longest: number): Report {
  const report: Report = {
    days: Array.from({ length: longest * 2 }, none),
    all: none(),
    lists: { source: [], page: [], product: [], country: [], device: [] },
    sources: [],
    times: [],
    steps: steps.map(({ name }) => ({ name, visits: 0 })),
  };
  const sources = new Map<string, Numbers[]>();
  const times = new Map<string, Numbers[]>();
  const rows = Object.fromEntries(listed.map((dimension) => [dimension, new Map<string, ReportRow>()])) as Record<ListDimension, Map<string, ReportRow>>;
  const { newest, oldest } = part ?? { newest: 0, oldest: range - 1 };
  const active = dimensions.filter((dimension) => filters[dimension]?.length);

  for (const visit of visits) {
    const revenue = visit.bought.reduce((sum, { amount }) => sum + amount, 0);
    const failed = active.filter((dimension) => !valuesOf(visit, dimension).some((value) => filters[dimension]?.includes(value)));
    if (failed.length === 0 && report.days[visit.ago]) add(report.days[visit.ago], visit, revenue);

    if (visit.ago < longest && failed.every((dimension) => dimension === "source")) {
      if (!sources.has(visit.source)) sources.set(visit.source, Array.from({ length: longest }, none));
      add(sources.get(visit.source)![visit.ago], visit, revenue);
    }

    const isNow = visit.ago >= newest && visit.ago <= oldest;
    const isBefore = visit.ago >= newest + range && visit.ago <= oldest + range;
    if (!isNow && !isBefore) continue;
    if (isNow) add(report.all, visit, revenue);
    if (isNow && failed.every((dimension) => dimension === "time")) {
      if (!times.has(visit.time)) times.set(visit.time, Array.from({ length: 7 }, none));
      add(times.get(visit.time)![visit.ago % 7], visit, revenue);
    }
    if (isNow && failed.length === 0) {
      // Somebody who ordered also counts for the steps before, even without that page.
      const reached = visit.bought.length ? steps.length - 1 : steps.findLastIndex(({ page }) => page && visit.pages.includes(page));
      report.steps.forEach((step, index) => index <= Math.max(reached, 0) && step.visits++);
    }
    for (const dimension of listed) {
      if (failed.some((other) => other !== dimension)) continue;
      // The same page twice in one visit counts once.
      for (const name of new Set(valuesOf(visit, dimension))) {
        let row = rows[dimension].get(name);
        if (!row) rows[dimension].set(name, (row = { name, now: none(), before: none() }));
        // A product only gets its own part of the order.
        const own = dimension === "product" ? visit.bought.reduce((sum, line) => sum + (line.name === name ? line.amount : 0), 0) : revenue;
        add(isNow ? row.now : row.before, visit, own);
      }
    }
  }
  for (const dimension of listed) report.lists[dimension] = [...rows[dimension].values()];
  report.sources = [...sources].map(([name, days]) => ({ name, days }));
  report.times = [...times].map(([name, weekdays]) => ({ name, weekdays }));
  return report;
}

export function addUp(list: Numbers[]) {
  const total = none();
  for (const { visits, orders, revenue } of list) {
    total.visits += visits;
    total.orders += orders;
    total.revenue += revenue;
  }
  return total;
}

export interface Metric {
  id: "visits" | "orders" | "rate" | "revenue";
  name: string;
  /** null when there is nothing to divide by. */
  of: (numbers: Numbers) => number | null;
  format?: Intl.NumberFormatOptions;
}

// The settings of the page. Change them to what your website counts.
export const locale = "en-US";
const currency = "EUR";

export const metrics: Metric[] = [
  { id: "visits", name: "Visits", of: ({ visits }) => visits },
  { id: "orders", name: "Orders", of: ({ orders }) => orders },
  { id: "rate", name: "Visits with an order", of: ({ orders, visits }) => (visits ? orders / visits : null), format: { style: "percent", maximumFractionDigits: 1 } },
  // The sums stay in cents. Only what people read is divided.
  { id: "revenue", name: "Revenue", of: ({ revenue }) => revenue / 100, format: { style: "currency", currency, maximumFractionDigits: 0 } },
];

/** The way to an order. The first step is every visit and the last one is every order. The steps between them are pages. */
export const steps: { name: string; page?: string }[] = [
  { name: "All visits" },
  { name: "Looked at prices", page: "Pricing" },
  { name: "Opened the cart", page: "Cart" },
  { name: "Ordered" },
];

/** The times of day, in the order of the day. Other names come after them. */
export const dayTimes = ["Morning", "Midday", "Afternoon", "Evening", "Night"];

/** In days. Whole weeks, so a Saturday is always compared with a Saturday. */
export const ranges = [
  { days: 7, name: "1 week" },
  { days: 28, name: "4 weeks" },
  { days: 84, name: "12 weeks" },
];
/** Your server sends twice as many days as this, because every period is compared with the one before it. */
export const longest = 84;

/** What the page shows first. Load this one on the server. */
export const firstQuery: Query = { range: 28, filters: {} };
