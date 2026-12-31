/** The same numbers on every visit, spread like real ones: many near the middle, a longer end above it. */
function spread(count: number, middle: number, width: number, seed: number) {
  let state = seed;
  const next = () => (state = (state * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: count }, () => middle * Math.exp(((next() + next() + next() + next()) / 2 - 1) * width));
}

const round = (size: number) => (value: number) => Math.round(value / size) * size;

export const rents = {
  one: spread(286, 1010, 0.75, 77).map(round(5)),
  two: spread(412, 1290, 0.7, 19).map(round(5)),
  three: spread(194, 1720, 0.65, 8).map(round(5)),
};

/** Seconds until the page can be used. */
export const loads = [...spread(560, 1.4, 1.5, 31), ...spread(38, 7, 1, 3)].map((seconds) => Number(seconds.toFixed(2)));
