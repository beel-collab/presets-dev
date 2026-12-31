export interface ChordLink {
  from: string;
  to: string;
  value: number;
}

interface Span {
  /** Places on the circle, from 0 at the top to 1. */
  start: number;
  end: number;
}

export interface ChordGroup extends Span {
  name: string;
  out: number;
  in: number;
}

export interface ChordBand {
  key: string;
  /** The places of both groups in the list. The first one sends more. */
  a: number;
  b: number;
  /** From a to b, and from b to a. */
  there: number;
  back: number;
  atA: Span;
  atB: Span;
}

/** Gives every group a part of the circle as long as all that comes and goes, and every pair one band. */
export function layoutChords(links: ChordLink[], order: string[] = [], gap = 0.012) {
  const known = links.filter(({ from, to, value }) => value > 0 && from !== to);
  const names = [...new Set([...order, ...known.flatMap(({ from, to }) => [from, to])])].filter((name) => known.some(({ from, to }) => from === name || to === name));
  const count = names.length;
  const flow = names.map(() => names.map(() => 0));
  for (const { from, to, value } of known) flow[names.indexOf(from)][names.indexOf(to)] += value;
  const both = (a: number, b: number) => flow[a][b] + flow[b][a];
  const sum = (numbers: number[]) => numbers.reduce((total, number) => total + number, 0);
  const sizes = names.map((_, a) => sum(names.map((_, b) => both(a, b))));
  const scale = (1 - (count > 1 ? gap * count : 0)) / (sum(sizes) || 1);

  let turn = gap / 2;
  const groups: ChordGroup[] = names.map((name, a) => {
    const start = turn;
    turn += sizes[a] * scale + gap;
    return { name, out: sum(flow[a]), in: sum(flow.map((row) => row[a])), start, end: start + sizes[a] * scale };
  });

  /** Where each band meets its group. The next group on the circle gets the end nearest to it, so bands cross as little as possible. */
  const spans = groups.map(({ start }, a) => {
    const found = new Map<number, Span>();
    let place = start;
    for (let step = 1; step < count; step++) {
      const b = (a - step + count) % count;
      const size = both(a, b) * scale;
      if (size) found.set(b, { start: place, end: place + size });
      place += size;
    }
    return found;
  });

  const bands: ChordBand[] = names.flatMap((_, first) =>
    names.slice(first + 1).flatMap((_, step) => {
      const second = first + 1 + step;
      if (!both(first, second)) return [];
      const [a, b] = flow[first][second] >= flow[second][first] ? [first, second] : [second, first];
      return [{ key: JSON.stringify([names[first], names[second]]), a, b, there: flow[a][b], back: flow[b][a], atA: spans[a].get(b)!, atB: spans[b].get(a)! }];
    }),
  );
  return { groups, bands, flow };
}

const at = (turn: number, radius: number) => {
  const angle = (turn - 0.25) * 2 * Math.PI;
  return `${(radius * Math.cos(angle)).toFixed(1)} ${(radius * Math.sin(angle)).toFixed(1)}`;
};

/** A band between two parts of a circle around 0, 0. It bends through the middle. */
export function bandPath(a: Span, b: Span, radius: number) {
  const arc = ({ start, end }: Span) => `A${radius} ${radius} 0 ${end - start > 0.5 ? 1 : 0} 1 ${at(end, radius)}`;
  return `M${at(a.start, radius)}${arc(a)}Q0 0 ${at(b.start, radius)}${arc(b)}Q0 0 ${at(a.start, radius)}Z`;
}
