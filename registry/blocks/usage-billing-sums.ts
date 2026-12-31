export interface UsedPart {
  name: string;
  /** What is counted, such as "messages". */
  unit: string;
  /** The price of one pack, in the smallest unit of money, such as cents. */
  price: number;
  /** How many are in one pack. With a price of 1200 and a pack of 1000, one message costs 1.2 cents. */
  pack: number;
  /** How many each month cost nothing. */
  included: number;
  /** How many were used on each day of the month, up to today. */
  daily: number[];
}

export interface Day {
  /** Added up since the first day of the month, in the order of the parts. */
  used: number[];
  costs: number[];
  total: number;
  /** A day that is still to come. */
  isGuess: boolean;
}

/** With less than this, one busy day would decide the guess for the whole month. */
const daysForGuess = 3;

const costOf = ({ price, pack, included }: UsedPart, used: number) => Math.round((Math.max(used - included, 0) * price) / pack);

/**
 * Every day of the month with what it costs until then. The days to come go on like the last seven.
 * The guess counts units and not money, so what is included in the plan is still free.
 */
export function addUpMonth(parts: UsedPart[], base: number, daysInMonth: number): Day[] {
  const known = Math.min(Math.max(0, ...parts.map(({ daily }) => daily.length)), daysInMonth);
  const last = known < daysForGuess ? known : daysInMonth;
  const running = parts.map(() => 0);
  const speeds = parts.map(({ daily }) => {
    const recent = daily.slice(-7);
    return recent.reduce((sum, count) => sum + count, 0) / (recent.length || 1);
  });
  return Array.from({ length: last }, (_, day) => {
    parts.forEach(({ daily }, index) => (running[index] += day < known ? (daily[day] ?? 0) : speeds[index]));
    const used = running.map(Math.round);
    const costs = parts.map((part, index) => costOf(part, used[index]));
    return { used, costs, total: base + costs.reduce((sum, cost) => sum + cost, 0), isGuess: day >= known };
  });
}
