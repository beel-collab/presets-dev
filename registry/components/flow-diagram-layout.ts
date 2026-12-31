export interface Edge {
  from: string;
  to: string;
}

interface Sizes {
  /** The size of a box in the direction of the flow, and across it. */
  along: number;
  across: number;
  gapAlong: number;
  gapAcross: number;
}

/** A place in the direction of the flow and across it. */
type Point = [along: number, across: number];

export interface Route {
  /** The places where the line bends, from the end of one box to the start of the next. */
  points: Point[];
  /** It leads back to an earlier box, on a way around the others. */
  isBack: boolean;
}

/** The layer of each box: one after the last box that sends something to it. Lines that lead back do not count. */
export function getLayers(ids: string[], edges: Edge[]) {
  const known = edges.filter(({ from, to }) => from !== to && ids.includes(from) && ids.includes(to));
  const forward: Edge[] = [];
  const reaches = (start: string, end: string, seen = new Set<string>()): boolean => {
    if (start === end) return true;
    seen.add(start);
    return forward.some(({ from, to }) => from === start && !seen.has(to) && reaches(to, end, seen));
  };
  for (const edge of known) if (!reaches(edge.to, edge.from)) forward.push(edge);

  const layer = new Map(ids.map((id) => [id, 0]));
  for (let pass = 0, moved = true; moved && pass < ids.length; pass++) {
    moved = false;
    for (const { from, to } of forward) {
      if (layer.get(to)! > layer.get(from)!) continue;
      layer.set(to, layer.get(from)! + 1);
      moved = true;
    }
  }
  return { layer, forward };
}

interface Spot {
  key: string;
  size: number;
  middle: number;
}

/** Finds a place for every box and a way for every line. */
export function layoutFlow(ids: string[], edges: Edge[], { along, across, gapAlong, gapAcross }: Sizes) {
  const { layer, forward } = getLayers(ids, edges);
  const layers: Spot[][] = Array.from({ length: Math.max(0, ...layer.values()) + 1 }, () => []);
  for (const id of ids) layers[layer.get(id)!].push({ key: id, size: across, middle: 0 });

  // A line that skips a layer gets a narrow place in it, so it goes past the boxes and not behind them.
  const steps: [string, string][] = [];
  const ways = new Map<Edge, string[]>();
  for (const edge of forward) {
    const way = [edge.from];
    for (let at = layer.get(edge.from)! + 1; at < layer.get(edge.to)!; at++) {
      const key = JSON.stringify([edge.from, edge.to, at]);
      layers[at].push({ key, size: 12, middle: 0 });
      way.push(key);
    }
    way.push(edge.to);
    ways.set(edge, way);
    way.slice(1).forEach((key, index) => steps.push([way[index], key]));
  }

  const spots = new Map(layers.flat().map((spot) => [spot.key, spot]));
  const extent = Math.max(...layers.map((list) => list.reduce((sum, { size }) => sum + size + gapAcross, -gapAcross)));

  /** Moves boxes apart where they touch, and back into the drawing. */
  function settle(list: Spot[]) {
    list.sort((a, b) => a.middle - b.middle);
    let edge = 0;
    for (const spot of list) {
      spot.middle = Math.max(spot.middle, edge + spot.size / 2);
      edge = spot.middle + spot.size / 2 + gapAcross;
    }
    edge = extent;
    for (const spot of [...list].reverse()) {
      spot.middle = Math.min(spot.middle, edge - spot.size / 2);
      edge = spot.middle - spot.size / 2 - gapAcross;
    }
  }
  /** Pulls every box toward the ones it is linked to. */
  function pull(list: Spot[], isBefore: boolean) {
    for (const spot of list) {
      const near = steps.flatMap(([from, to]) => (isBefore ? (to === spot.key ? [from] : []) : from === spot.key ? [to] : []));
      if (near.length) spot.middle = near.reduce((sum, key) => sum + spots.get(key)!.middle, 0) / near.length;
    }
    settle(list);
  }
  for (const list of layers) {
    // In the order of the data, around the middle.
    let place = (extent - list.reduce((sum, { size }) => sum + size + gapAcross, -gapAcross)) / 2;
    for (const spot of list) {
      spot.middle = place + spot.size / 2;
      place += spot.size + gapAcross;
    }
  }
  for (let pass = 0; pass < 6; pass++) {
    for (const list of layers.slice(1)) pull(list, true);
    for (const list of layers.slice(0, -1).reverse()) pull(list, false);
  }

  const start = (at: number) => at * (along + gapAlong);
  const boxes = new Map(ids.map((id) => [id, { along: start(layer.get(id)!), across: spots.get(id)!.middle - across / 2 }]));
  let lanes = 0;
  const routes = edges.map((edge): Route | undefined => {
    const way = ways.get(edge);
    if (way) {
      const first = layer.get(edge.from)!;
      const points = way.flatMap((key, index): Point[] => {
        const { middle } = spots.get(key)!;
        const at = start(first + index);
        return index === 0 ? [[at + along, middle]] : index === way.length - 1 ? [[at, middle]] : [[at, middle], [at + along, middle]];
      });
      return { points, isBack: false };
    }
    const [from, to] = [boxes.get(edge.from), boxes.get(edge.to)];
    if (!from || !to || edge.from === edge.to) return undefined;
    const lane = extent + 20 + lanes++ * 16;
    return { isBack: true, points: [[from.along + along * 0.6, from.across + across], [from.along + along * 0.6, lane], [to.along + along * 0.4, lane], [to.along + along * 0.4, to.across + across]] };
  });
  // The longest row, so one can work out how much space fits between.
  const most = Math.max(...layers.map((list) => list.length));
  return { boxes, routes, most, along: start(layers.length) - gapAlong, across: extent + (lanes ? 20 + lanes * 16 : 0) };
}
