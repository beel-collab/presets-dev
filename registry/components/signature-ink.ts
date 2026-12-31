/** A place on the pad, with half the width of the ink there. */
export interface InkPoint {
  x: number;
  y: number;
  r: number;
  time: number;
}

/** One line, from pen down to pen up. */
export interface Stroke {
  points: InkPoint[];
  outline: string;
  /** Round ends and corners. They are apart from the outline, so where the two overlap there is never a hole. */
  joints: string;
}

const round = (value: number) => Math.round(value * 10) / 10;
const thinnest = 0.65;
const thickest = 2.1;

/** Adds a point, a little behind the finger so the line is smooth. Fast lines get thin, like real ink. */
export function addPoint(points: InkPoint[], next: { x: number; y: number; time: number; pressure?: number }): InkPoint[] {
  const last = points.at(-1);
  if (!last) return [{ ...next, r: next.pressure === undefined ? 1.5 : thinnest + next.pressure * 1.8 }];
  const x = last.x + (next.x - last.x) * 0.6;
  const y = last.y + (next.y - last.y) * 0.6;
  const distance = Math.hypot(x - last.x, y - last.y);
  if (distance < 1.5) return points;
  const speed = distance / Math.max(next.time - last.time, 1);
  const wanted = next.pressure === undefined ? Math.max(thickest / (1 + speed * 0.9), thinnest) : thinnest + next.pressure * 1.8;
  return [...points, { x, y, r: last.r + (wanted - last.r) * 0.3, time: next.time }];
}

function curve(points: { x: number; y: number }[], start: "M" | "L") {
  const [first, ...rest] = points;
  let path = `${start}${round(first.x)} ${round(first.y)}`;
  rest.forEach((point, index) => {
    const next = rest[index + 1];
    // Goes through the middle between two points, so there are no corners.
    path += next ? `Q${round(point.x)} ${round(point.y)} ${round((point.x + next.x) / 2)} ${round((point.y + next.y) / 2)}` : `L${round(point.x)} ${round(point.y)}`;
  });
  return path;
}

const circle = ({ x, y, r }: InkPoint) => `M${round(x - r)} ${round(y)}a${round(r)} ${round(r)} 0 1 0 ${round(r) * 2} 0a${round(r)} ${round(r)} 0 1 0 ${-round(r) * 2} 0`;

export function makeStroke(points: InkPoint[]): Stroke {
  if (points.length < 2) return { points, outline: "", joints: points.map(circle).join("") };
  const directions = points.map((point, index) => {
    const [from, to] = [points[Math.max(index - 1, 0)], points[Math.min(index + 1, points.length - 1)]];
    const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
    return { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
  });
  const side = (sign: number) => points.map(({ x, y, r }, index) => ({ x: x - directions[index].y * r * sign, y: y + directions[index].x * r * sign }));
  const isTurn = (index: number) => {
    const [a, b] = [directions[index - 1], directions[index + 1]];
    return !a || !b || a.x * b.x + a.y * b.y < 0.6;
  };
  return {
    points,
    outline: `${curve(side(1), "M")}${curve(side(-1).reverse(), "L")}Z`,
    joints: points
      .flatMap((point, index) => {
        if (!isTurn(index)) return [];
        const [a, b] = [points[index - 1] ?? point, points[index + 1] ?? point];
        if (a === point || b === point) return [circle(point)];
        // The curve cuts the corner a little. This is where it really goes.
        return [circle({ ...point, x: (a.x + 6 * point.x + b.x) / 8, y: (a.y + 6 * point.y + b.y) / 8 })];
      })
      .join(""),
  };
}

const svg = (box: number[], content: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.map(round).join(" ")}" width="${round(box[2])}" height="${round(box[3])}">${content}</svg>`;

/** The drawing as a black SVG with nothing behind it, cut to the ink. */
export function strokesToSvg(strokes: Stroke[]) {
  const points = strokes.flatMap(({ points }) => points);
  if (!points.length) return "";
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  const [left, top, space] = [Math.min(...xs), Math.min(...ys), 8];
  const box = [left - space, top - space, Math.max(...xs) - left + space * 2, Math.max(...ys) - top + space * 2];
  return svg(box, strokes.map(({ outline, joints }) => `<g><path d="${outline}"/><path d="${joints}"/></g>`).join("").replaceAll('<path d=""/>', ""));
}

/** The size of the pad that a saved drawing is shown for. On a smaller pad it gets smaller. */
const page = { width: 448, height: 208 };

/** The way the pen went: the middle between the two sides of an outline. */
function middle(outline: string): InkPoint[] {
  const numbers = outline.match(/-?[\d.]+/g)?.map(Number) ?? [];
  const places = numbers.flatMap((x, index) => (index % 2 ? [] : [{ x, y: numbers[index + 1] ?? 0 }]));
  const half = Math.floor(places.length / 2);
  // Each side is its two ends, with a corner and a halfway place for every point between them.
  const points = (side: typeof places) => side.filter((_, index) => index === 0 || index === side.length - 1 || index % 2 === 1);
  const [one, other] = [points(places.slice(0, half)), points(places.slice(half)).reverse()];
  return one.map((a, index) => {
    const b = other[index] ?? a;
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, r: Math.hypot(a.x - b.x, a.y - b.y) / 2, time: 0 };
  });
}

const dots = (joints: string): InkPoint[] => [...joints.matchAll(/M(-?[\d.]+) (-?[\d.]+)a([\d.]+)/g)].map(([, x, y, r]) => ({ x: Number(x) + Number(r), y: Number(y), r: Number(r), time: 0 }));

const far = (a: InkPoint, b: InkPoint) => Math.hypot(b.x - a.x, b.y - a.y);
/** The way the pen makes in the air between two lines takes time too, but less. */
const lift = 24;

/** How long the pen needs to write it again, in milliseconds. */
export function writingTime(strokes: Stroke[]) {
  const length = strokes.reduce((sum, { points }) => sum + lift + points.reduce((way, point, index) => way + (index ? far(points[index - 1], point) : 0), 0), 0);
  return Math.min(Math.max(length * 1.7, 700), 2800);
}

/** The strokes as they were when this part of it was written, from 0 to 1. */
export function writtenUntil(strokes: Stroke[], part: number): Stroke[] {
  const ways = strokes.map(({ points }) => points.map((point, index) => (index ? far(points[index - 1], point) : 0)));
  let left = ways.flat().reduce((sum, way) => sum + way, lift * strokes.length) * Math.min(Math.max(part, 0), 1);
  const shown: Stroke[] = [];
  for (const [index, stroke] of strokes.entries()) {
    const way = ways[index].reduce((sum, step) => sum + step, 0);
    if (left <= 0) break;
    if (left >= way) {
      shown.push(stroke);
      left -= way + lift;
      continue;
    }
    const points: InkPoint[] = [];
    for (const [at, point] of stroke.points.entries()) {
      const step = ways[index][at];
      if (step > left) {
        const before = stroke.points[at - 1];
        const share = left / step;
        points.push({ ...point, x: before.x + (point.x - before.x) * share, y: before.y + (point.y - before.y) * share, r: before.r + (point.r - before.r) * share });
        break;
      }
      points.push(point);
      left -= step;
    }
    shown.push(makeStroke(points));
    break;
  }
  return shown;
}

/** Reads what strokesToSvg and nameToSvg made. It only takes the lines or the name, so nothing else in the text gets on the page. */
export function readSignature(saved = "") {
  const name = saved.match(/<text[^>]*>([^<]*)<\/text>/)?.[1].replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code))) ?? "";
  const strokes = (saved.match(/<g>.*?<\/g>/g) ?? []).map((line): Stroke => {
    const paths = [...line.matchAll(/ d="([MLQaZ\d\s.-]+)"/g)].map(([, path]) => path);
    // An outline is closed with a Z at the end, round ends are not.
    const outline = paths.find((path) => path.endsWith("Z")) ?? "";
    const joints = paths.find((path) => !path.endsWith("Z")) ?? "";
    return { points: outline ? middle(outline) : dots(joints), outline, joints };
  });
  if (!strokes.length) return { name, strokes };
  const [xs, ys] = [strokes.flatMap(({ points }) => points.map(({ x }) => x)), strokes.flatMap(({ points }) => points.map(({ y }) => y))];
  // In the middle, right above the line to sign on.
  const [x, y] = [(Math.min(...xs) + Math.max(...xs) - page.width) / 2, (Math.min(...ys) + Math.max(...ys)) / 2 - page.height * 0.54];
  return { name, strokes, box: { x: round(x), y: round(y), ...page } };
}

export const scriptFont = "'Snell Roundhand', 'Segoe Script', 'Apple Chancery', 'Brush Script MT', cursive";

/** A typed name as SVG text. */
export function nameToSvg(name: string) {
  if (!name.trim()) return "";
  const context = document.createElement("canvas").getContext("2d");
  if (context) context.font = `48px ${scriptFont}`;
  const width = (context?.measureText(name).width ?? name.length * 24) + 32;
  const safe = name.trim().replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`);
  return svg([0, 0, width, 80], `<text x="16" y="54" font-size="48" font-family="${scriptFont}">${safe}</text>`);
}

/** Turns the SVG into a PNG with nothing behind the ink. Call it in the browser. */
export async function signatureToPng(signature: string, width = 1200): Promise<Blob> {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(signature)}`;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.round((width * image.naturalHeight) / image.naturalWidth);
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The PNG could not be made."))), "image/png"));
}
