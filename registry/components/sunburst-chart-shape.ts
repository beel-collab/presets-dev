export interface SunburstPart {
  /** Has to be different from the other parts beside it. */
  label: string;
  /** How much this part is. With parts inside, it is the sum of those. */
  value?: number;
  /** The parts inside this one. People can press it to see only them. */
  parts?: SunburstPart[];
}

export interface Slice {
  key: string;
  /** The names from the outermost part down to this one. */
  path: string[];
  label: string;
  value: number;
  /** Where it is on the whole circle, from 0 to 1. */
  start: number;
  end: number;
  /** The place of its outermost part, which gives the color. */
  tone: number;
  /** How many levels are inside. */
  inside: number;
  parts: Slice[];
}

export const keyOf = (path: string[]) => JSON.stringify(path);

const sizeOf = ({ value = 0, parts }: SunburstPart): number => (parts?.length ? parts.reduce((sum, part) => sum + sizeOf(part), 0) : Math.max(value, 0));

/** Gives every part its place on the circle. Parts without a size are left out. */
export function placeParts(parts: SunburstPart[], path: string[] = [], start = 0, end = 1, tone?: number): Slice[] {
  const known = parts.filter((part) => sizeOf(part) > 0);
  const total = known.reduce((sum, part) => sum + sizeOf(part), 0);
  let before = 0;
  return known.map((part, index) => {
    const own = [...path, part.label];
    const from = start + (before / total) * (end - start);
    before += sizeOf(part);
    const to = index === known.length - 1 ? end : start + (before / total) * (end - start);
    const inner = placeParts(part.parts ?? [], own, from, to, tone ?? index);
    return { key: keyOf(own), path: own, label: part.label, value: sizeOf(part), start: from, end: to, tone: tone ?? index, inside: inner.length ? 1 + Math.max(...inner.map(({ inside }) => inside)) : 0, parts: inner };
  });
}

export const flatten = (slices: Slice[]): Slice[] => slices.flatMap((slice) => [slice, ...flatten(slice.parts)]);

const at = (turn: number, radius: number) => {
  const angle = (turn - 0.25) * 2 * Math.PI;
  return `${(radius * Math.cos(angle)).toFixed(2)} ${(radius * Math.sin(angle)).toFixed(2)}`;
};

/** A piece of a ring around 0, 0. from and to are parts of a turn. The gap to the next piece is the same near the center as at the edge. */
export function piece(from: number, to: number, inner: number, outer: number) {
  const edge = (radius: number) => {
    const cut = to - from > 0.9999 ? 0 : Math.min(0.75 / Math.max(radius, 1) / (2 * Math.PI), (to - from) * 0.3);
    return [from + cut, (from + to) / 2, to - cut];
  };
  const [a, b, c] = edge(outer);
  const [d, e, f] = edge(inner);
  // Each side in two halves, because one curve cannot draw a whole circle.
  return `M${at(a, outer)}A${outer} ${outer} 0 0 1 ${at(b, outer)}A${outer} ${outer} 0 0 1 ${at(c, outer)}L${at(f, inner)}A${inner} ${inner} 0 0 0 ${at(e, inner)}A${inner} ${inner} 0 0 0 ${at(d, inner)}Z`;
}

/** The line for a name that runs outward, in a piece too narrow for it. In the left half it runs inward, so it is never upside down. */
export function outwardLine(from: number, to: number, inner: number, outer: number) {
  const middle = (from + to) / 2;
  const side = middle < 0.5 ? 1 : -1;
  const spot = (radius: number) => at(middle + (side * 4) / (2 * Math.PI * radius), radius);
  return side === 1 ? `M${spot(inner)}L${spot(outer)}` : `M${spot(outer)}L${spot(inner)}`;
}

/** The line that a name stands on. In the lower half it runs the other way, so no name is upside down. */
export function nameLine(from: number, to: number, radius: number) {
  const middle = (from + to) / 2;
  const isLow = middle > 0.25 && middle < 0.75;
  // Half the height of small letters, so the name stands in the middle of its ring.
  const line = isLow ? radius + 4 : radius - 4;
  return isLow ? `M${at(to, line)}A${line} ${line} 0 0 0 ${at(middle, line)}A${line} ${line} 0 0 0 ${at(from, line)}` : `M${at(from, line)}A${line} ${line} 0 0 1 ${at(middle, line)}A${line} ${line} 0 0 1 ${at(to, line)}`;
}
