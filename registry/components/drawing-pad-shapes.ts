export interface DrawnPoint {
  x: number;
  y: number;
}

const round = (value: number) => Math.round(value * 10) / 10;

/** A smooth line through what the hand drew. */
export function toPath(points: DrawnPoint[]) {
  const [first, ...rest] = points;
  if (!first) return "";
  // A press without moving is a dot.
  if (rest.length === 0) return `M${round(first.x)} ${round(first.y)}h0`;
  return rest.reduce((path, point, index) => {
    const next = rest[index + 1];
    // Goes through the middle between two points, so there are no corners.
    return `${path}${next ? `Q${round(point.x)} ${round(point.y)} ${round((point.x + next.x) / 2)} ${round((point.y + next.y) / 2)}` : `L${round(point.x)} ${round(point.y)}`}`;
  }, `M${round(first.x)} ${round(first.y)}`);
}

/** Adds a point a little behind the hand, which takes the shaking out. */
export function addPoint(points: DrawnPoint[], next: DrawnPoint) {
  const last = points.at(-1);
  if (!last) return [next];
  const point = { x: last.x + (next.x - last.x) * 0.6, y: last.y + (next.y - last.y) * 0.6 };
  return Math.hypot(point.x - last.x, point.y - last.y) < 2 ? points : [...points, point];
}

/** The straight line, circle or box that someone meant, or nothing when it looks like none of them. */
export function toShape(points: DrawnPoint[]): string | undefined {
  const [first, last] = [points[0], points.at(-1)];
  if (!first || !last || points.length < 4) return;
  const [xs, ys] = [points.map(({ x }) => x), points.map(({ y }) => y)];
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const [width, height] = [right - left, bottom - top];
  const size = Math.hypot(width, height);
  // Small marks are often letters or dots.
  if (size < 40) return;

  const [dx, dy] = [last.x - first.x, last.y - first.y];
  const gap = Math.hypot(dx, dy);
  if (gap > size * 0.9) {
    const away = Math.max(...points.map(({ x, y }) => Math.abs((x - first.x) * dy - (y - first.y) * dx) / gap));
    if (away > gap * 0.05) return;
    // Almost flat or almost upright means flat or upright.
    if (Math.abs(dy) < gap * 0.08) return `M${round(first.x)} ${round(first.y + dy / 2)}H${round(last.x)}`;
    if (Math.abs(dx) < gap * 0.08) return `M${round(first.x + dx / 2)} ${round(first.y)}V${round(last.y)}`;
    return `M${round(first.x)} ${round(first.y)}L${round(last.x)} ${round(last.y)}`;
  }
  if (gap > size * 0.25 || Math.min(width, height) < size * 0.15) return;

  // How far the line is from a perfect circle and from a perfect box around the same place, on average.
  const [x, y] = [left + width / 2, top + height / 2];
  const far = (measure: (u: number, v: number) => number) =>
    points.reduce((sum, point) => sum + Math.abs(measure(Math.abs(point.x - x) / (width / 2), Math.abs(point.y - y) / (height / 2)) - 1), 0) / points.length;
  const [fromCircle, fromBox] = [far(Math.hypot), far(Math.max)];
  if (Math.min(fromCircle, fromBox) > 0.1) return;

  // Nearly as high as wide means exactly as high as wide.
  const isEven = Math.abs(width - height) < Math.max(width, height) * 0.15;
  const [w, h] = isEven ? [(width + height) / 4, (width + height) / 4] : [width / 2, height / 2];
  if (fromBox < fromCircle) {
    const r = Math.min(8, w, h);
    return `M${round(x - w + r)} ${round(y - h)}h${round(2 * (w - r))}q${r} 0 ${r} ${r}v${round(2 * (h - r))}q0 ${r} ${-r} ${r}h${round(-2 * (w - r))}q${-r} 0 ${-r} ${-r}v${round(-2 * (h - r))}q0 ${-r} ${r} ${-r}z`;
  }
  return `M${round(x - w)} ${round(y)}a${round(w)} ${round(h)} 0 1 0 ${round(2 * w)} 0a${round(w)} ${round(h)} 0 1 0 ${round(-2 * w)} 0z`;
}
