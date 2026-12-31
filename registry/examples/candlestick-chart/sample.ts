import type { Candle } from "@/components/presets/candlestick-chart";

/** Always the same numbers for the same seed, so the server and the browser agree. */
function numbers(seed: number) {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

/** Makes up candles that start near `price`. Calm and wild times take turns, as on a real market. */
function walk(times: string[], seed: number, price: number, jump: number, trend: (part: number) => number): Candle[] {
  const next = numbers(seed);
  const bell = () => next() + next() + next() - 1.5;
  let [close, wild] = [price, 1];
  return times.map((time, index) => {
    wild = Math.min(Math.max(wild + bell() * 0.35 + (1 - wild) * 0.1, 0.5), 2.4);
    const open = close * (1 + bell() * jump * 0.25);
    const goal = price * trend(index / times.length);
    close = open * (1 + bell() * jump * wild + ((goal - open) / open) * 0.05);
    const cents = (value: number) => Math.round(value * 100) / 100;
    const reach = () => 1 + next() * next() * jump * wild;
    const size = 1 + Math.abs(close - open) / open / jump;
    return { time, open: cents(open), high: cents(Math.max(open, close) * reach()), low: cents(Math.min(open, close) / reach()), close: cents(close), volume: Math.round(410_000 * size * wild * (0.6 + next())) };
  });
}

const day = 86_400_000;
const newest = Date.UTC(2026, 11, 18);
const days = Array.from({ length: 1094 }, (_, ago) => newest - (1093 - ago) * day)
  .filter((time) => ![0, 6].includes(new Date(time).getUTCDay()))
  .map((time) => new Date(time).toISOString().slice(0, 10));

// Sample content. The company and its prices are made up.
export const prices = walk(days, 4711, 38, 0.024, (part) => 1 + part * 0.72 + Math.sin(part * 14) * 0.17);

const quarters = Array.from({ length: 26 }, (_, slot) => new Date(Date.UTC(2026, 11, 18, 9, 30) + slot * 900_000).toISOString().slice(0, 16));
export const friday = walk(quarters, 977, 63.4, 0.006, (part) => 1 + Math.sin(part * 4) * 0.02);
