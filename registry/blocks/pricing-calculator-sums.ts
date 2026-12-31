export type PayPeriod = "month" | "year";

/** Something people have a number of, such as drivers. */
export interface Use {
  /** Many of them, such as "drivers". */
  name: string;
  /** One of them, such as "driver". */
  one: string;
  min: number;
  max: number;
  step: number;
  /** The number people see first. */
  start: number;
  /** Counted at the end of each month, so it is paid every month, also by people who pay the plan yearly. */
  metered?: boolean;
}

/** All prices are for one month, in the smallest unit, such as cents. `year` is the price of a month for people who pay a whole year at once. */
export interface CalculatorPlan {
  name: string;
  month: number;
  year: number;
  /** One entry for each use, in the same order. */
  uses: {
    included: number;
    /** What each pack above that costs. */
    month: number;
    year: number;
    /** How many are in one pack. Every pack that is started counts. */
    pack: number;
    /** With more than this, people cannot have the plan. */
    most?: number;
  }[];
}

/** What one month costs, in whole cents. The lines and the plan always add up to the total. */
export function getCost(plan: CalculatorPlan, amounts: number[], period: PayPeriod) {
  const lines = plan.uses.map(({ included, pack, ...price }, index) => {
    const extra = Math.max(amounts[index] - included, 0);
    return { included, extra, pack, price: price[period], cost: Math.ceil(extra / pack) * price[period] };
  });
  return { base: plan[period], lines, total: lines.reduce((sum, { cost }) => sum + cost, plan[period]) };
}

export const isPossible = (plan: CalculatorPlan, amounts: number[]) => plan.uses.every(({ most = Infinity }, index) => amounts[index] <= most);

/** The place of the plan that costs least. When two cost the same, it is the first of them. When none is possible, it is the last plan. */
export function getBest(plans: CalculatorPlan[], amounts: number[], period: PayPeriod) {
  let best = -1;
  plans.forEach((plan, index) => {
    if (isPossible(plan, amounts) && (best < 0 || getCost(plan, amounts, period).total < getCost(plans[best], amounts, period).total)) best = index;
  });
  return best < 0 ? plans.length - 1 : best;
}

export interface Zone {
  plan: number;
  from: number;
  to: number;
}

/** Which plan costs least from the smallest to the largest number of one use, while the others stay as they are. */
export function getZones(plans: CalculatorPlan[], uses: Use[], amounts: number[], index: number, period: PayPeriod) {
  const { min, max, step } = uses[index];
  const bestAt = (value: number) => getBest(plans, amounts.with(index, value), period);
  const zones: Zone[] = [{ plan: bestAt(min), from: min, to: max }];
  for (let value = min; value < max; value += step) {
    const last = zones[zones.length - 1];
    if (bestAt(Math.min(value + step, max)) === last.plan) continue;
    // The change is somewhere between the two steps. Find the last number of the old plan.
    let edge = value;
    while (edge + 1 < value + step && bestAt(edge + 1) === last.plan) edge++;
    last.to = edge;
    zones.push({ plan: bestAt(Math.min(value + step, max)), from: edge + 1, to: max });
  }
  return zones;
}
