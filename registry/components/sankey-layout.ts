export interface SankeyLink {
  from: string;
  to: string;
  value: number;
}

export interface SankeyNode {
  name: string;
  /** What comes in or goes out, whichever is more. */
  value: number;
  column: number;
  /** Top and height in pixels. */
  y: number;
  height: number;
}

export interface SankeyRibbon extends SankeyLink {
  /** The middle of the ribbon at its start and at its end, in pixels. */
  startY: number;
  endY: number;
  height: number;
}

export interface SankeySpace {
  /** The room across the ribbons, in pixels. The drawing takes more when the names need it. */
  size?: number;
  /** The least room a node needs for its text. */
  room?: (node: SankeyNode) => number;
  /** Space between two nodes. */
  gap?: number;
  /** How much more than the text needs the drawing gets at least, so large nodes can stand out. */
  spare?: number;
}

const sum = (numbers: number[]) => numbers.reduce((total, number) => total + number, 0);

/** Finds a place for every node and ribbon. One unit of value has the same height everywhere. */
export function layoutSankey(input: SankeyLink[], { size = 300, room: textRoom = () => 20, gap = 16, spare = 4 / 3 }: SankeySpace = {}) {
  // Two links between the same nodes become one.
  const merged = new Map<string, SankeyLink>();
  for (const link of input) {
    if (!(link.value > 0) || link.from === link.to) continue;
    const key = JSON.stringify([link.from, link.to]);
    merged.set(key, { ...link, value: link.value + (merged.get(key)?.value ?? 0) });
  }

  // A link that leads back to where it came from cannot be drawn from left to right, so it is left out.
  const links: SankeyLink[] = [];
  const reaches = (start: string, end: string): boolean => start === end || links.some(({ from, to }) => from === start && reaches(to, end));
  for (const link of merged.values()) if (!reaches(link.to, link.from)) links.push(link);

  const names = [...new Set(links.flatMap(({ from, to }) => [from, to]))];
  const column = new Map(names.map((name) => [name, 0]));
  for (let pass = 0, moved = true; moved && pass < names.length; pass++) {
    moved = false;
    for (const { from, to } of links) {
      const next = column.get(from)! + 1;
      if (column.get(to)! < next) {
        column.set(to, next);
        moved = true;
      }
    }
  }

  const total = (name: string, side: "from" | "to") => sum(links.filter((link) => link[side] === name).map(({ value }) => value));
  const nodes: SankeyNode[] = names.map((name) => ({ name, value: Math.max(total(name, "from"), total(name, "to")), column: column.get(name)!, y: 0, height: 0 }));
  const columns: SankeyNode[][] = [];
  for (const node of nodes) (columns[node.column] ??= []).push(node);

  const least = new Map(nodes.map((node) => [node, textRoom(node)]));
  const height = Math.max(size, ...columns.map((list) => (sum(list.map((node) => least.get(node)! + gap)) - gap) * spare));
  // The largest scale at which every column still fits, with room for the text of small nodes.
  let [low, scale] = [0, height / Math.max(...columns.map((list) => sum(list.map(({ value }) => value))), 1e-9)];
  const fits = (size: number) => columns.every((list) => sum(list.map((node) => Math.max(node.value * size, least.get(node)!) + gap)) - gap <= height);
  if (!fits(scale)) {
    let high = scale;
    for (let step = 0; step < 40; step++) {
      const middle = (low + high) / 2;
      if (fits(middle)) low = middle;
      else high = middle;
    }
    scale = low;
  }
  for (const node of nodes) node.height = node.value * scale;

  const byName = new Map(nodes.map((node) => [node.name, node]));
  const middle = (node: SankeyNode) => node.y + node.height / 2;
  const room = (node: SankeyNode) => Math.max(node.height, least.get(node)!);

  /** Moves nodes apart where they touch, and back into the drawing. */
  function settle(list: SankeyNode[]) {
    list.sort((a, b) => middle(a) - middle(b));
    let edge = 0;
    for (const node of list) {
      const top = Math.max(middle(node) - room(node) / 2, edge);
      node.y = top + (room(node) - node.height) / 2;
      edge = top + room(node) + gap;
    }
    edge = height;
    for (const node of [...list].reverse()) {
      const bottom = Math.min(middle(node) + room(node) / 2, edge);
      node.y = bottom - (room(node) + node.height) / 2;
      edge = bottom - room(node) - gap;
    }
  }

  // Start in the order of the data, then pull every node toward the nodes it is linked to.
  for (const list of columns) {
    let y = (height - sum(list.map((node) => room(node) + gap)) + gap) / 2;
    for (const node of list) {
      node.y = y + (room(node) - node.height) / 2;
      y += room(node) + gap;
    }
  }
  const pull = (list: SankeyNode[], side: "from" | "to") => {
    for (const node of list) {
      const near = links.filter((link) => link[side === "from" ? "to" : "from"] === node.name);
      if (near.length) node.y = sum(near.map((link) => middle(byName.get(link[side])!) * link.value)) / sum(near.map(({ value }) => value)) - node.height / 2;
    }
    settle(list);
  };
  for (let pass = 0; pass < 8; pass++) {
    for (const list of columns.slice(1)) pull(list, "from");
    for (const list of columns.slice(0, -1).reverse()) pull(list, "to");
  }

  /** Stacks the ribbons of a node in the order of the nodes at their other end, so they cross as little as possible. */
  const place = (link: SankeyLink, side: "from" | "to") => {
    const other = side === "from" ? "to" : "from";
    const node = byName.get(link[side])!;
    const all = links.filter((item) => item[side] === link[side]).sort((a, b) => middle(byName.get(a[other])!) - middle(byName.get(b[other])!));
    const size = sum(all.map(({ value }) => value)) * scale;
    const before = sum(all.slice(0, all.indexOf(link)).map(({ value }) => value)) * scale;
    return node.y + (node.height - size) / 2 + before + (link.value * scale) / 2;
  };
  const ribbons: SankeyRibbon[] = links.map((link) => ({ ...link, startY: place(link, "from"), endY: place(link, "to"), height: link.value * scale }));

  return { nodes: columns.flatMap((list) => list), ribbons, columns: columns.length, height };
}

/** All nodes and links that lead to these nodes or come from them. */
export function followSankey(links: SankeyLink[], before: string, after: string) {
  const found = new Set([before, after]);
  const walk = (name: string, side: "from" | "to") => {
    for (const link of links) {
      if (link[side] !== name) continue;
      found.add(JSON.stringify([link.from, link.to]));
      const next = link[side === "from" ? "to" : "from"];
      if (!found.has(next)) {
        found.add(next);
        walk(next, side);
      }
    }
  };
  walk(before, "to");
  walk(after, "from");
  return found;
}
