import type { Candle } from "@/components/presets/candlestick-chart-math";

export const locale = "en-US";
/** The money of your app. The language is above. */
export const currency = "USD";

export interface Moment {
  /** Such as "2026-12-21T15:40". It is the time at the market, not where the reader is. */
  at: string;
  /** In whole cents. It is the price at the end of this time. */
  price: number;
  /** The first, highest and lowest price of this time. With all three, people can choose candles. */
  open?: number;
  high?: number;
  low?: number;
  /** How many shares changed hands. With it, there are bars below the price. */
  volume?: number;
}

/** The candles of these moments, or nothing when one of them has only a price. */
export function toCandles(moments: Moment[]): Candle[] | undefined {
  const candles = moments.flatMap(({ at, price, open, high, low, volume }) => (at && open !== undefined && high !== undefined && low !== undefined ? [{ time: at, open, high, low, close: price, volume }] : []));
  return candles.length && candles.length === moments.length ? candles : undefined;
}

export interface Company {
  symbol: string;
  name: string;
  /** What it does, in a few words. */
  about: string;
  /** One price for each day of the last year, oldest first. */
  days: Moment[];
  /** One price for every ten minutes of the last five days, oldest first. */
  minutes: Moment[];
}

export type Side = "buy" | "sell";

/** All money is in whole cents, and shares are whole, so every sum is exact. */
export interface Position {
  symbol: string;
  shares: number;
  /** Everything that was paid for them, with fees. */
  cost: number;
}

export interface Order {
  id: string;
  symbol: string;
  side: Side;
  shares: number;
  /** The highest price to buy at, or the lowest to sell at. Without it, the order takes the price of the moment. */
  limit?: number;
}

export interface Account {
  cash: number;
  positions: Position[];
  /** Orders that wait for their price. */
  orders: Order[];
}

/** What the broker says about an order. */
export type Answer = { status: "filled"; price: number } | { status: "waiting" };

/** Your own calls to your broker. Throw an error when one fails. */
export interface TradingServer {
  /** The id is the same when people try again. Use it so an order can never go through twice. */
  send: (order: Order, price: number) => Promise<Answer>;
  cancel: (id: string) => Promise<unknown>;
}

/** For each order, whatever its size. */
export const fee = 100;

const sharesOf = ({ positions }: Account, symbol: string) => positions.find((position) => position.symbol === symbol)?.shares ?? 0;

/** Waiting orders to buy hold their money, so it cannot be spent twice. */
export const freeCash = ({ cash, orders }: Account) => cash - orders.reduce((sum, { side, shares, limit = 0 }) => sum + (side === "buy" ? shares * limit + fee : 0), 0);

/** Waiting orders to sell hold their shares. */
export const freeShares = (account: Account, symbol: string) =>
  sharesOf(account, symbol) - account.orders.reduce((sum, order) => sum + (order.side === "sell" && order.symbol === symbol ? order.shares : 0), 0);

/** Whether the order happens right away. A price that is better than asked for is taken too. */
export const isReached = ({ side, limit }: Pick<Order, "side" | "limit">, price: number) => limit === undefined || (side === "buy" ? price <= limit : price >= limit);

/** What the order costs or brings. For an order that waits, it is worked out with its own price. */
export function estimate(order: Pick<Order, "side" | "limit" | "shares">, price: number) {
  const each = isReached(order, price) ? price : (order.limit ?? price);
  const amount = each * order.shares;
  return { each, amount, total: order.side === "buy" ? amount + fee : amount - fee };
}

export type Problem = "shares" | "limit" | "cash" | "held" | undefined;

/** The first thing that stops an order. */
export function findProblem(account: Account, order: Omit<Order, "id">, price: number): Problem {
  if (!Number.isInteger(order.shares) || order.shares < 1) return "shares";
  if (order.limit !== undefined && (!Number.isInteger(order.limit) || order.limit < 1)) return "limit";
  if (order.side === "sell") return order.shares > freeShares(account, order.symbol) ? "held" : undefined;
  // An order can cost less than its limit, but the limit is what it may cost.
  const most = Math.max(order.limit ?? price, estimate(order, price).each) * order.shares + fee;
  return most > freeCash(account) ? "cash" : undefined;
}

/** The account after an order went through at a price. */
export function fill(account: Account, { id, symbol, side, shares }: Order, price: number): Account {
  const now = account.positions.find((position) => position.symbol === symbol) ?? { symbol, shares: 0, cost: 0 };
  const amount = shares * price;
  const next =
    side === "buy"
      ? { ...now, shares: now.shares + shares, cost: now.cost + amount + fee }
      : // The shares that go take their part of the cost with them.
        { ...now, shares: now.shares - shares, cost: now.shares === shares ? 0 : now.cost - Math.round((now.cost * shares) / now.shares) };
  const others = account.positions.map((position) => (position.symbol === symbol ? next : position));
  return {
    cash: account.cash + (side === "buy" ? -amount - fee : amount - fee),
    positions: (others.includes(next) ? others : [...others, next]).filter((position) => position.shares > 0),
    orders: account.orders.filter((order) => order.id !== id),
  };
}

export const wait = (account: Account, order: Order): Account => ({ ...account, orders: [...account.orders.filter(({ id }) => id !== order.id), order] });
export const withdraw = (account: Account, id: string): Account => ({ ...account, orders: account.orders.filter((order) => order.id !== id) });

/** What the position is worth, and how much more or less that is than what was paid. */
export function gainOf({ shares, cost }: Position, price: number) {
  const value = shares * price;
  return { value, gain: value - cost, share: cost ? (value - cost) / cost : 0 };
}

/** The money and all shares, at the prices that `priceOf` gives. */
export const valueOf = ({ cash, positions }: Account, priceOf: (symbol: string) => number) => positions.reduce((sum, { symbol, shares }) => sum + shares * priceOf(symbol), cash);
