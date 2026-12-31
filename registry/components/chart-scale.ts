import { useCallback, useState } from "react";
import { getTicks } from "@/components/presets/chart-math";

export interface Scale {
  /** The round numbers to write beside the scale. */
  ticks: number[];
  /** Where a number stands, from 0 at the start to 1 at the end. */
  place: (value: number) => number;
}

/** A scale from just below low to just above high. With log, every step is ten times the one before, so small and very large numbers fit together. */
export function getScale(low: number, high: number, parts = 4, log = false): Scale {
  if (!log || low <= 0) {
    const ticks = getTicks(low, high, parts);
    const [first, last] = [ticks[0], ticks[ticks.length - 1]];
    return { ticks, place: (value) => (value - first) / (last - first) };
  }
  // Some air at both ends, because the round numbers of this scale are far apart.
  const room = Math.max((Math.log10(high) - Math.log10(low)) * 0.04, 0.05);
  const [first, last] = [Math.log10(low) - room, Math.log10(high) + room];
  const steps = last - first < 1.5 ? [1, 2, 5] : [1];
  const ticks = Array.from({ length: Math.ceil(last) - Math.floor(first) + 1 }, (_, index) => Math.floor(first) + index)
    .flatMap((power) => steps.map((step) => Number((step * 10 ** power).toPrecision(12))))
    .filter((tick) => Math.log10(tick) >= first && Math.log10(tick) <= last);
  const every = Math.ceil(ticks.length / (parts + 1));
  return { ticks: ticks.filter((_, index) => index % every === 0), place: (value) => (Math.log10(value) - first) / (last - first) };
}

/** About how wide a text of 12px is. Measuring it would need the browser, and the first drawing comes from the server. */
export const textWidth = (text: string) => [...text].reduce((sum, letter) => sum + (letter > "\u2e80" ? 12 : /[ilj.,:;'| ]/.test(letter) ? 3.6 : /[A-ZmwMW%$@]/.test(letter) ? 8.8 : 6.6), 0);

/** The size of an element in pixels. The server and the first drawing use the size you give. */
export function useSize(first: { width: number; height: number }) {
  const [size, setSize] = useState(first);
  const ref = useCallback((element: HTMLElement | null) => {
    if (!element) return;
    const read = () => {
      const { clientWidth: width, clientHeight: height } = element;
      if (width && height) setSize((now) => (now.width === width && now.height === height ? now : { width, height }));
    };
    read();
    const watch = new ResizeObserver(read);
    watch.observe(element);
    return () => watch.disconnect();
  }, []);
  return { ...size, ref };
}

/** Moves names apart that would touch, as little as possible. Takes heights from top to bottom and keeps their order. */
export function moveApart(heights: number[], gap: number, height: number) {
  const groups: { sum: number; count: number }[] = [];
  const topOf = ({ sum, count }: { sum: number; count: number }) => Math.min(Math.max(sum / count - ((count - 1) * gap) / 2, 0), Math.max(height - (count - 1) * gap, 0));
  for (const at of heights) {
    groups.push({ sum: at, count: 1 });
    // Names that touch become one group around their common middle.
    while (groups.length > 1) {
      const [above, below] = groups.slice(-2);
      if (topOf(above) + above.count * gap <= topOf(below)) break;
      groups.splice(-2, 2, { sum: above.sum + below.sum, count: above.count + below.count });
    }
  }
  return groups.flatMap((group) => Array.from({ length: group.count }, (_, index) => topOf(group) + index * gap));
}

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const overlap = (a: Box, b: Box) =>
  Math.max(Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x), 0) * Math.max(Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y), 0);

/** Finds a free place beside each point for its name. A name that would cover another name, or too much of the points, is left out. */
export function placeNames(names: { x: number; y: number; r: number; text: string }[], taken: Box[], area: { width: number; height: number }) {
  const placed: Box[] = [];
  return names.map(({ x, y, r, text }) => {
    const [width, height, gap] = [textWidth(text), 16, r + 5];
    const near = gap * 0.7;
    const spots = [
      [x + gap, y - 8],
      [x - gap - width, y - 8],
      [x - width / 2, y - gap - 14],
      [x - width / 2, y + gap - 2],
      [x + near, y - near - 14],
      [x - near - width, y - near - 14],
      [x + near, y + near - 2],
      [x - near - width, y + near - 2],
    ].map(([left, top], order) => {
      const box = { x: left, y: top, width, height };
      const covered = placed.reduce((sum, other) => sum + overlap({ ...box, x: left - 3, width: width + 6 }, other), 0);
      const outside = width * height - overlap(box, { x: 0, y: -8, width: area.width + 8, height: area.height + 8 });
      const hiding = taken.reduce((sum, other) => sum + overlap(box, other), 0);
      return { box, fits: covered === 0 && outside < 40 && hiding < 90, cost: order * 2 + covered * 20 + outside * 20 + hiding };
    });
    const best = spots.reduce((a, b) => (b.cost < a.cost ? b : a));
    if (!best.fits) return undefined;
    placed.push(best.box);
    return { dx: best.box.x - x, dy: best.box.y - y };
  });
}

const shapes = [
  // Circle, square, triangle, diamond, triangle pointing down, plus. All cover about the same area.
  (r: number) => `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`,
  (r: number) => `M${-r * 0.86} ${-r * 0.86}h${r * 1.72}v${r * 1.72}h${-r * 1.72}Z`,
  (r: number) => `M0 ${-r * 1.28}L${r * 1.2} ${r * 0.8}H${-r * 1.2}Z`,
  (r: number) => `M0 ${-r * 1.26}L${r * 1.26} 0L0 ${r * 1.26}L${-r * 1.26} 0Z`,
  (r: number) => `M0 ${r * 1.28}L${r * 1.2} ${-r * 0.8}H${-r * 1.2}Z`,
  (r: number) => `M${-r * 0.4} ${-r * 1.2}h${r * 0.8}v${r * 0.8}h${r * 0.8}v${r * 0.8}h${-r * 0.8}v${r * 0.8}h${-r * 0.8}v${-r * 0.8}h${-r * 0.8}v${-r * 0.8}h${r * 0.8}Z`,
];

/** The shape of each group around 0, 0. Groups differ by shape and color, so people who do not see the colors can tell them apart. */
export const groupShape = (index: number, r: number) => shapes[index % shapes.length](r);
