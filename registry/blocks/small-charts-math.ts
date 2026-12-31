export interface SmallSeries {
  name: string;
  /** One number for each day. Use null when there is none. The line stops there. */
  values: (number | null)[];
}

const isNumber = (value: number | null | undefined): value is number => typeof value === "number" && Number.isFinite(value);
const numbersOf = (list: (number | null | undefined)[]) => list.filter(isNumber);

/** The number in the middle. One wild series cannot pull it away, as it would pull an average. */
export function middle(list: (number | null | undefined)[]) {
  const sorted = numbersOf(list).sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  const half = sorted.length >> 1;
  return sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2;
}

/** The middle of all series on each day. */
export const middleLine = (series: SmallSeries[], days: number) => Array.from({ length: days }, (_, day) => middle(series.map(({ values }) => values[day])));

/** How far a series is from the middle line on a usual day. */
export function oddness({ values }: SmallSeries, line: (number | null)[]) {
  const gaps = numbersOf(line.map((usual, day) => (isNumber(values[day]) && isNumber(usual) ? Math.abs(values[day] - usual) : null)));
  return gaps.length ? gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length : 0;
}

export const isOutside = (value: number | null | undefined, normal?: [low: number, high: number]) => isNumber(value) && normal !== undefined && (value < normal[0] || value > normal[1]);

/** The lowest and the highest number of all series, for the one scale that all charts share. */
export function rangeOf(series: SmallSeries[], normal: (number | undefined)[] = []) {
  let [low, high] = [Infinity, -Infinity];
  for (const { values } of [{ values: normal }, ...series]) for (const value of numbersOf(values)) [low, high] = [Math.min(low, value), Math.max(high, value)];
  return low <= high ? ([low, high] as const) : undefined;
}

/** The corners of the line, as one list for each stretch of days without a gap. */
export function stretches(values: (number | null)[], x: (day: number) => number, y: (value: number) => number) {
  const found: string[][] = [[]];
  values.forEach((value, day) => {
    if (isNumber(value)) found[found.length - 1].push(`${x(day).toFixed(2)},${y(value).toFixed(2)}`);
    else if (found[found.length - 1].length) found.push([]);
  });
  // A day between two gaps is a line with no length, which the round ends turn into a dot.
  return found.filter((points) => points.length).map((points) => (points.length === 1 ? `${points[0]} ${points[0]}` : points.join(" ")));
}
