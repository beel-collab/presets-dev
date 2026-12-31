/** The value that `part` of the sorted numbers are below, such as 0.5 for the median. */
export function quantile(sorted: number[], part: number) {
  const at = (sorted.length - 1) * part;
  const [low, high] = [sorted[Math.floor(at)], sorted[Math.ceil(at)]];
  return low + (high - low) * (at - Math.floor(at));
}

/** How many of the sorted numbers are at or below this value. */
export function countBelow(sorted: number[], value: number) {
  let [low, high] = [0, sorted.length];
  while (low < high) {
    const middle = (low + high) >> 1;
    if (sorted[middle] <= value) low = middle + 1;
    else high = middle;
  }
  return low;
}

/** How wide each number is spread, so a few numbers make a soft hill and many a precise one. */
function softness(sorted: number[], span: number) {
  const mean = sorted.reduce((sum, value) => sum + value, 0) / sorted.length;
  const spread = Math.sqrt(sorted.reduce((sum, value) => sum + (value - mean) ** 2, 0) / sorted.length);
  const middle = (quantile(sorted, 0.75) - quantile(sorted, 0.25)) / 1.34;
  return Math.max(0.9 * (Math.min(spread, middle || spread) || span * 0.02) * sorted.length ** -0.2, span * 0.008);
}

/** The height of the hill at `count` places from low to high. All hills have the same area, so they can be compared. */
export function getHill(sorted: number[], low: number, high: number, count = 97) {
  if (sorted.length === 0) return Array.from({ length: count }, () => 0);
  const span = high - low;
  const soft = softness(sorted, span);
  // Added up in small steps first, so a hundred thousand numbers are as fast as a hundred.
  const bins = new Float64Array(400);
  for (const value of sorted) if (value >= low && value <= high) bins[Math.min(Math.floor(((value - low) / span) * 400), 399)]++;
  return Array.from({ length: count }, (_, place) => {
    const x = low + (place / (count - 1)) * span;
    let sum = 0;
    bins.forEach((amount, bin) => {
      if (!amount) return;
      const value = low + ((bin + 0.5) / 400) * span;
      // What would leak out at an end is folded back, so a hill that starts at zero does not sink there.
      for (const mirror of [value, 2 * low - value, 2 * high - value]) sum += amount * Math.exp(-0.5 * ((x - mirror) / soft) ** 2);
    });
    return sum / (sorted.length * soft);
  });
}
