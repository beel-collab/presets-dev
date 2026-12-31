import type { Account, Company, Moment, TradingServer } from "@/components/presets/trading-math";

const lastDay = Date.UTC(2026, 11, 21);
const day = 86_400_000;
const write = (time: number) => new Date(time).toISOString().slice(0, 16);

/** The days of the last year without weekends, oldest first. */
const tradingDays = Array.from({ length: 366 }, (_, ago) => lastDay - (365 - ago) * day).filter((time) => ![0, 6].includes(new Date(time).getUTCDay()));

/** Always the same numbers for the same seed, so the server and the browser agree. */
function numbers(seed: number) {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

/** Makes up a year of prices that ends at `price`. `growth` is for the whole year, `calm` is how little it jumps. */
function company(symbol: string, name: string, about: string, price: number, growth: number, calm: number): Company {
  const next = numbers([...symbol].reduce((sum, letter) => sum * 31 + letter.charCodeAt(0), 7) % 2147483647);
  for (let i = 0; i < 9; i++) next();
  const jump = () => (next() + next() + next() - 1.5) / calm;
  const steps = tradingDays.map(jump);
  const drift = (Math.log(1 + growth) - steps.reduce((sum, step) => sum + step, 0)) / steps.length;
  let height = 0;
  const path = steps.map((step) => (height += step + drift));
  const ends = path.map((step, index) => ({ at: write(tradingDays[index] + 16 * 3_600_000), price: Math.round(price * Math.exp(step - height)) }));

  // Numbers of their own, so the prices above stay the same.
  const more = numbers(symbol.charCodeAt(0) * 7919 + symbol.charCodeAt(1));
  /** The candle of one moment, from the price before it. */
  const candle = (at: string, price: number, before: number, size: number, usual: number): Moment => {
    const open = Math.round(before + (price - before) * more() * 0.2);
    const reach = () => 1 + (more() * more() * size) / calm;
    const moved = Math.abs(price - open) / open / (size / calm);
    return { at, price, open, high: Math.round(Math.max(open, price) * reach()), low: Math.round(Math.min(open, price) / reach()), volume: Math.round(usual * (0.5 + more() * 0.7 + moved)) };
  };

  const minutes = ends.slice(-5).flatMap(({ at, price: end }, index) => {
    const start = ends[ends.length - 6 + index].price;
    let before = start;
    let way = 0;
    const walk = Array.from({ length: 40 }, () => (way += jump() / 7));
    // From the last close to this close, with a small jump in the morning.
    return walk.map((step, slot) => {
      const part = 0.25 + (0.75 * slot) / 39;
      const price = Math.round((start + (end - start) * part) * Math.exp(step - (way * slot) / 39));
      // Most trades happen in the first and the last hour.
      const now = candle(write(Date.parse(`${at.slice(0, 10)}T09:30Z`) + slot * 600_000), price, before, 0.12, 9000 * (0.6 + Math.abs(slot - 19.5) / 19.5));
      before = price;
      return now;
    });
  });
  const days = ends.map(({ at, price: end }, index) => {
    const parts = minutes.filter((moment) => moment.at.slice(0, 10) === at.slice(0, 10));
    if (!parts.length) return candle(at, end, ends[index - 1]?.price ?? end, 0.7, 380_000);
    return { at, price: end, open: parts[0].open, high: Math.max(...parts.map(({ high = 0 }) => high)), low: Math.min(...parts.map(({ low = end }) => low)), volume: parts.reduce((sum, { volume = 0 }) => sum + volume, 0) };
  });
  return { symbol, name, about, days, minutes };
}

// Sample content. These companies and prices are made up.
export const companies = [
  company("ALDR", "Alder Cloud", "Servers for small companies", 6420, 0.31, 26),
  company("BRWD", "Brightwell Data", "Charts and reports for teams", 3875, -0.06, 48),
  company("CBTL", "Cobble Tools", "Tools to test software", 11240, 0.12, 34),
  company("DUNA", "Dunaway Solar", "Solar power for data centers", 2718, -0.34, 17),
  company("FRNC", "Ferncliff Media", "Videos for online courses", 1964, 0.08, 40),
  company("HBLN", "Harbor Lane", "Cables between data centers", 8830, 0.22, 30),
  company("KSTL", "Kestral Drones", "Drones that check power lines", 4512, 0.47, 19),
  company("LNDQ", "Lindquist Glass", "Glass for phones and screens", 20360, 0.17, 36),
  company("MRLD", "Moorlind Games", "Games for phones", 1488, -0.11, 38),
  company("ORCH", "Orchard Row", "Online shops for small brands", 5207, 0.05, 52),
  company("PLMB", "Plumb and Level", "Checks for online payments", 7345, 0.28, 28),
  company("TRNW", "Ternwater", "Cooling for data centers", 9610, 0.14, 42),
];

export const watched = ["ALDR", "KSTL", "DUNA", "LNDQ", "HBLN", "TRNW", "CBTL", "BRWD", "PLMB", "ORCH"];

export const account: Account = {
  cash: 841_250,
  positions: [
    { symbol: "ALDR", shares: 40, cost: 198_340 },
    { symbol: "DUNA", shares: 85, cost: 271_915 },
    { symbol: "KSTL", shares: 60, cost: 236_100 },
    { symbol: "LNDQ", shares: 12, cost: 251_620 },
  ],
  orders: [
    { id: "o1", symbol: "ALDR", side: "buy", shares: 10, limit: 6310 },
    { id: "o2", symbol: "KSTL", side: "sell", shares: 30, limit: 4800 },
  ],
};

const pause = (time: number) => new Promise<void>((resolve) => setTimeout(resolve, time));

// Stands in for your broker. It takes a moment and always works. No order leaves this page.
export const server: TradingServer = {
  async send({ side, limit }, price) {
    await pause(700);
    const waits = limit !== undefined && (side === "buy" ? price > limit : price < limit);
    return waits ? { status: "waiting" } : { status: "filled", price };
  },
  cancel: () => pause(400),
};
