const clean = (number: number) => Number(number.toPrecision(12));

/** Round numbers for a scale, such as 0, 20, 40. They reach at least from low to high. */
export function getTicks(low: number, high: number, parts = 4, smallest = 0) {
  const rough = (high - low || Math.abs(high) || 1) / parts;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = Math.max([1, 2, 5, 10].map((size) => size * power).find((size) => size >= clean(rough)) ?? rough, smallest);
  const first = Math.floor(clean(low / step));
  const count = Math.max(Math.ceil(clean(high / step)), first + 1) - first;
  return Array.from({ length: count + 1 }, (_, index) => clean((first + index) * step));
}

/** Which moments have their name under a chart: the newest, then every so many before it, and always the oldest. */
export function hasName(index: number, last: number, every: number) {
  return index === 0 || index === last || (index >= every && (last - index) % every === 0);
}

/** The smallest step that this format can write. Without decimals 0.5 and 1 would both read 1. */
export function smallestStep(locale: string, format?: Intl.NumberFormatOptions) {
  const { maximumFractionDigits = 0, style } = new Intl.NumberFormat(locale, format).resolvedOptions();
  return clean(10 ** -(maximumFractionDigits + (style === "percent" ? 2 : 0)));
}

/** Writes the numbers of a scale. Large ones get short, such as $40K, unless two of them would then read the same. */
export function writeTicks(ticks: number[], locale: string, format?: Intl.NumberFormatOptions) {
  const short = ticks.map(new Intl.NumberFormat(locale, { ...format, notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 2 }).format);
  const large = Math.max(...ticks.map(Math.abs)) >= 10_000;
  return large && new Set(short).size === ticks.length ? short : ticks.map(new Intl.NumberFormat(locale, format).format);
}

/** Whole percents that always add up to 100. The parts that lose most by rounding down get the points that are left. */
export function getShares(values: number[]) {
  const parts = values.map((value) => Math.max(value, 0));
  const total = parts.reduce((sum, part) => sum + part, 0);
  if (total === 0) return parts.map(() => 0);
  const exact = parts.map((part) => clean((part / total) * 100));
  const shares = exact.map(Math.floor);
  const left = 100 - shares.reduce((sum, share) => sum + share, 0);
  exact
    .map((share, index) => ({ index, lost: share - shares[index] }))
    .sort((a, b) => b.lost - a.lost || a.index - b.index)
    .slice(0, left)
    .forEach(({ index }) => shares[index]++);
  return shares;
}

/** Writes a share. A part that is there but rounds to nothing reads "<1%", not "0%". */
export function writeShare(share: number, value: number, locale: string) {
  const write = new Intl.NumberFormat(locale, { style: "percent" }).format;
  return share === 0 && value > 0 ? `<${write(0.01)}` : write(share / 100);
}

/** The corners of a piece of a ring in a box of 100 by 100. Angles are in degrees and start at the top. The box ends at a radius of 50. */
export function ringPoints(from: number, to: number, inner: number, outer: number, gap = 0) {
  const steps = Math.max(Math.ceil((to - from) / 2), 1);
  const edge = (radius: number) => {
    // The same gap near the center as at the edge. Very thin pieces give up most of it, so they stay visible.
    const cut = Math.min((gap / 2 / radius) * (180 / Math.PI), (to - from) * 0.3);
    return Array.from({ length: steps + 1 }, (_, step) => {
      const angle = ((from + cut + ((to - from - cut * 2) * step) / steps - 90) * Math.PI) / 180;
      return [(50 + radius * Math.cos(angle)).toFixed(2), (50 + radius * Math.sin(angle)).toFixed(2)];
    });
  };
  return [...edge(outer), ...edge(inner).reverse()];
}
