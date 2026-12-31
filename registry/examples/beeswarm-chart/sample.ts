/** The same numbers on every visit, spread like real ones: many near the middle, a few far away. */
function spread(count: number, middle: number, width: number, seed: number) {
  let state = seed;
  const next = () => (state = (state * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: count }, () => {
    const near = (next() + next() + next()) / 1.5 - 1;
    return middle + near * width + (next() > 0.93 ? next() * width : 0);
  });
}

export const plans = ["Business", "Team", "Free"];

export const tickets = [
  ...spread(84, 27, 13, 41).map((minutes) => ({ minutes, group: plans[0] })),
  ...spread(76, 32, 14, 97).map((minutes) => ({ minutes, group: plans[1] })),
  ...spread(44, 45, 17, 5).map((minutes) => ({ minutes, group: plans[2] })),
  { minutes: 88, group: plans[1] },
].map(({ minutes, group }, index) => ({ label: `Ticket ${4100 + index * 3}`, value: Math.round(minutes), group, named: minutes === 88 }));

export const queries = [
  ...spread(90, 1.1, 0.7, 11).map((power) => ({ power, group: "Read" })),
  ...spread(46, 1.7, 0.6, 23).map((power) => ({ power, group: "Write" })),
].map(({ power, group }, index) => ({ label: `Query ${index + 1}`, value: Number((10 ** power).toPrecision(2)), group }));
