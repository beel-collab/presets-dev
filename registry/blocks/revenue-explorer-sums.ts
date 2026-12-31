import { getShares } from "@/components/presets/chart-math";

export interface RevenueRow {
  /** Where the money comes from, one name for each way to split it, such as { Product: "Hosting", Country: "Denmark" }. */
  from: Record<string, string>;
  /** The money of this row in each period, in the same order as the periods. Zero or more, with refunds already taken off. */
  amounts: number[];
}

/** One step down: the part that was opened, and the split it was in. */
export interface Step {
  by: string;
  name: string;
}

export interface Part {
  name: string;
  now: number;
  before: number;
  /** In whole percent. All parts of a level make 100. */
  share: number;
  /** Its place in the bar. Without it, the part is in the last piece, together with other small parts. */
  place?: number;
}

export interface Piece {
  name: string;
  now: number;
  share: number;
  /** In percent of the bar. */
  start: number;
  width: number;
  /** The last piece can stand for some small parts together. It cannot be opened. */
  isRest?: boolean;
}

export interface Level {
  by: string;
  parts: Part[];
  pieces: Piece[];
  now: number;
  before: number;
  /** The part that is open below. The last level has none. */
  open?: string;
}

/** More pieces than this are too thin to tell apart. */
const mostPieces = 6;

const inside = (row: RevenueRow, steps: Step[]) => steps.every(({ by, name }) => nameIn(row, by) === name);
const nameIn = (row: RevenueRow, by: string) => row.from[by] ?? "Not known";

/** Leaves out the steps that lead to nothing, for example after new rows came in. */
export function walkable(rows: RevenueRow[], path: Step[]) {
  const end = path.findIndex((_, index) => !rows.some((row) => inside(row, path.slice(0, index + 1)) && row.amounts.some(Boolean)));
  return end < 0 ? path : path.slice(0, end);
}

/** Adds up the rows of one level. The parts always add up to the part above, because both come from the same rows. */
export function levelOf(rows: RevenueRow[], above: Step[], by: string, compared: number, open?: string): Level {
  const sums = new Map<string, { now: number; before: number }>();
  for (const row of rows) {
    if (!inside(row, above)) continue;
    const sum = sums.get(nameIn(row, by)) ?? { now: 0, before: 0 };
    sum.now += row.amounts[0] ?? 0;
    sum.before += row.amounts[compared] ?? 0;
    sums.set(nameIn(row, by), sum);
  }
  const list = [...sums].map(([name, sum]) => ({ name, ...sum })).filter(({ now, before }) => now > 0 || before > 0);
  list.sort((a, b) => b.now - a.now || b.before - a.before || (a.name < b.name ? -1 : 1));
  const shares = getShares(list.map(({ now }) => now));
  const total = list.reduce((sum, { now }) => sum + now, 0);

  const all = list.map((part, index) => ({ ...part, share: shares[index] }));
  const withMoney = all.filter(({ now }) => now > 0);
  let shown = withMoney;
  if (withMoney.length > mostPieces) {
    shown = withMoney.slice(0, mostPieces - 1);
    // An open part needs a piece of its own, because the next bar comes out of it.
    const small = withMoney.slice(mostPieces - 1).find(({ name }) => name === open);
    if (small) shown = [...shown.slice(0, -1), small];
  }
  const rest = withMoney.filter((part) => !shown.includes(part));
  const pieces = [
    ...shown.map(({ name, now, share }) => ({ name, now, share })),
    ...(rest.length ? [{ name: `${rest.length} others`, now: sumOf(rest, "now"), share: sumOf(rest, "share"), isRest: true }] : []),
  ];
  let start = 0;
  const placed = pieces.map((piece) => {
    const width = (piece.now / total) * 100;
    start += width;
    return { ...piece, start: start - width, width };
  });
  return {
    by,
    open,
    now: total,
    before: sumOf(all, "before"),
    pieces: placed,
    parts: all.map((part) => ({ ...part, place: shown.some(({ name }) => name === part.name) ? shown.findIndex(({ name }) => name === part.name) : undefined })),
  };
}

const sumOf = <Key extends string>(list: Record<Key, number>[], key: Key) => list.reduce((sum, item) => sum + item[key], 0);
