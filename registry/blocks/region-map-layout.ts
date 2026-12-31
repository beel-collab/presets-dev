export interface Region {
  /** The short name on the tile, such as "DK". It has to be in the map. */
  code: string;
  name: string;
  /** One number for each measure, in the same order. Use null when there is none. */
  values: (number | null)[];
}

export interface Measure {
  name: string;
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  /** How to say that one region has more, such as "is {amount} slower than". By default "is {amount} higher than". */
  apart?: string;
  /** The highest number there can be, such as 5 for a rating. A full bar then means this number. */
  max?: number;
}

export interface Tile {
  code: string;
  column: number;
  row: number;
}

/** A map with real borders. All places are on a grid of width by height. */
export interface MapShapes {
  width: number;
  height: number;
  /** Land around the regions, as an SVG path. It is gray and cannot be pressed. */
  land?: string;
  regions: {
    /** The same code as in the numbers. */
    code: string;
    /** The outline, as an SVG path. */
    d: string;
    /** The middle of the region. Its letter and its number box stand there. */
    x: number;
    y: number;
  }[];
}

/** Reads the drawing of the map: one line for each row, codes between spaces, and a dot for an empty place. */
export function readMap(map: string) {
  const lines = map.split("\n").map((line) => line.trim()).filter(Boolean);
  const cells = lines.map((line) => line.split(/\s+/));
  const tiles: Tile[] = cells.flatMap((codes, row) => codes.flatMap((code, column) => (code === "." ? [] : [{ code, column, row }])));
  return { tiles, columns: Math.max(...cells.map((codes) => codes.length), 1) };
}

export interface Step {
  from: number;
  to: number;
  count: number;
}

/** Up to five steps from low to high, with about the same number of regions in each. One very large region does not make all others look the same. */
export function stepsOf(numbers: number[], most = 5): Step[] {
  const sorted = [...numbers].sort((a, b) => a - b);
  const starts = [...new Set(Array.from({ length: most }, (_, index) => sorted[Math.floor((sorted.length * index) / most)]))];
  return starts.map((from, index) => {
    const inside = sorted.filter((value) => value >= from && (index === starts.length - 1 || value < starts[index + 1]));
    return { from, to: inside[inside.length - 1], count: inside.length };
  });
}

export const stepOf = (steps: Step[], value: number) => steps.findLastIndex(({ from }) => value >= from);

/** The tile an arrow key goes to: the next one in the row, or the closest one in the next row that has any. */
export function nextTile(tiles: Tile[], from: Tile, key: string) {
  const side = { ArrowLeft: -1, ArrowRight: 1 }[key];
  const up = { ArrowUp: -1, ArrowDown: 1 }[key];
  if (side) {
    const row = tiles.filter((tile) => tile.row === from.row && (tile.column - from.column) * side > 0);
    return row.sort((a, b) => Math.abs(a.column - from.column) - Math.abs(b.column - from.column))[0];
  }
  if (up) {
    const away = (tile: Tile) => (tile.row - from.row) * up;
    const others = tiles.filter((tile) => away(tile) > 0);
    return others.sort((a, b) => away(a) - away(b) || Math.abs(a.column - from.column) - Math.abs(b.column - from.column))[0];
  }
}

/** The region an arrow key goes to on a map with real borders: a close one that lies mostly in that direction. */
export function nextRegion(regions: MapShapes["regions"], from: MapShapes["regions"][number], key: string) {
  const [right, down] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key] ?? [0, 0];
  const ways = regions
    .map((region) => {
      const [x, y] = [region.x - from.x, region.y - from.y];
      return { region, ahead: x * right + y * down, aside: Math.abs(x * down) + Math.abs(y * right) };
    })
    .filter(({ ahead }) => ahead > 0);
  const straight = ways.filter(({ ahead, aside }) => aside <= ahead);
  return (straight.length ? straight : ways).sort((a, b) => a.ahead + a.aside * 2 - b.ahead - b.aside * 2)[0]?.region;
}
