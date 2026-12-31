/** Puts circles as near to the middle line as they fit. Gives the distance from that line for each one, in the order of the places. */
export function packRow(places: number[], r: number) {
  const step = r * 2;
  const columns = new Map<number, number[]>();
  const offsets = places.map(() => 0);
  // Taking them in a mixed order makes an even crowd. From left to right they would make slanted rows.
  const stride = [13, 11, 7, 1].map((part) => Math.round(places.length * 0.618) + part).find((size) => greatest(size, places.length) === 1) ?? 1;
  for (let turn = 0; turn < places.length; turn++) {
    const index = (turn * stride) % places.length;
    const column = Math.floor(places[index] / step);
    const near = [column - 1, column, column + 1].flatMap((at) => columns.get(at) ?? []).map((other) => ({ away: Math.abs(places[other] - places[index]), y: offsets[other] }));
    const close = near.filter(({ away }) => away < step);
    const free = (y: number) => close.every((other) => other.away ** 2 + (other.y - y) ** 2 >= step ** 2 - 0.01);
    const spots = [0, ...close.flatMap(({ away, y }) => [y + Math.sqrt(step ** 2 - away ** 2), y - Math.sqrt(step ** 2 - away ** 2)])];
    offsets[index] = spots.filter(free).reduce((best, y) => (Math.abs(y) < Math.abs(best) ? y : best), Infinity);
    columns.set(column, [...(columns.get(column) ?? []), index]);
  }
  return offsets;
}

const greatest = (a: number, b: number): number => (b === 0 ? a : greatest(b, a % b));

/** Packs all rows with the largest circles that fit in the height of a row. In a very full row the outer ones are pushed in. */
export function packRows(rows: number[][], height: number) {
  for (let r = 6; ; r -= 0.5) {
    const packed = rows.map((places) => packRow(places, r + 0.5));
    const highest = Math.max(...packed.flat().map(Math.abs), 0);
    if (highest + r <= height / 2) return { r, packed };
    if (r <= 2) return { r, packed: packed.map((offsets) => offsets.map((y) => (y * (height / 2 - r)) / highest)) };
  }
}
