/** Always the same numbers for the same seed, so the server and the browser agree. */
function numbers(seed: number) {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

/** Waiting times in minutes: most near `usual`, some much longer. `night` is the part that had to wait until the morning. */
function waits(seed: number, usual: number, spread: number, night: number) {
  const next = numbers(seed);
  const bell = () => Math.sqrt(-2 * Math.log(next())) * Math.cos(2 * Math.PI * next());
  return Array.from({ length: 420 }, () => Math.min(Math.max(next() < night ? 96 + bell() * 7 : usual * Math.exp(bell() * spread), 1), 120));
}

// Sample content. In June, this made-up team started to answer in the evening too.
export const months = [
  { label: "January", values: waits(101, 50, 0.2, 0.27) },
  { label: "February", values: waits(202, 54, 0.19, 0.3) },
  { label: "March", values: waits(303, 47, 0.22, 0.25) },
  { label: "April", values: waits(404, 49, 0.2, 0.32) },
  { label: "May", values: waits(505, 45, 0.21, 0.28) },
  { label: "June", values: waits(606, 38, 0.26, 0.15) },
  { label: "July", values: waits(707, 32, 0.27, 0.05) },
  { label: "August", values: waits(808, 28, 0.27, 0.03) },
  { label: "September", values: waits(909, 26, 0.26, 0.02) },
  { label: "October", values: waits(111, 24, 0.25, 0.02) },
  { label: "November", values: waits(222, 22, 0.26, 0.01) },
];

export const teams = [
  { label: "Billing", values: waits(333, 21, 0.25, 0) },
  { label: "Orders", values: waits(444, 34, 0.3, 0.08) },
  { label: "Technical questions", values: waits(555, 56, 0.2, 0.22) },
];
