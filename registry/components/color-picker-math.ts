/** Hue from 0 to 360. Saturation, brightness and opacity from 0 to 1. */
export interface Color {
  h: number;
  s: number;
  v: number;
  a: number;
}

export type ColorFormat = "hex" | "rgb" | "oklch";
type Triple = [number, number, number];

const clamp = (value: number, low = 0, high = 1) => Math.min(Math.max(value, low), high);
const round = (value: number, decimals = 0) => Number(value.toFixed(decimals));

/** Red, green and blue from 0 to 1. */
function toRgb({ h, s, v }: Color): Triple {
  const part = (offset: number) => {
    const k = (offset + h / 60) % 6;
    return v - v * s * clamp(Math.min(k, 4 - k));
  };
  return [part(5), part(3), part(1)];
}

function fromRgb([r, g, b]: Triple, a = 1): Color {
  const v = Math.max(r, g, b);
  const range = v - Math.min(r, g, b);
  const h = range === 0 ? 0 : v === r ? (g - b) / range : v === g ? 2 + (b - r) / range : 4 + (r - g) / range;
  return { h: (h * 60 + 360) % 360, s: v === 0 ? 0 : range / v, v, a };
}

const toLinear = (part: number) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4);
const fromLinear = (part: number) => (part <= 0.0031308 ? part * 12.92 : 1.055 * part ** (1 / 2.4) - 0.055);

/** The OKLab numbers by Björn Ottosson. */
function toOklch(rgb: Triple): Triple {
  const [r, g, b] = rgb.map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const [x, y] = [1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  const chroma = Math.hypot(x, y);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, chroma, chroma < 0.0005 ? 0 : (Math.atan2(y, x) * 180) / Math.PI + (y < 0 ? 360 : 0)];
}

function fromOklch(lightness: number, chroma: number, hue: number): Triple {
  const at = (c: number): Triple => {
    const [x, y] = [c * Math.cos((hue * Math.PI) / 180), c * Math.sin((hue * Math.PI) / 180)];
    const l = (lightness + 0.3963377774 * x + 0.2158037573 * y) ** 3;
    const m = (lightness - 0.1055613458 * x - 0.0638541728 * y) ** 3;
    const s = (lightness - 0.0894841775 * x - 1.291485548 * y) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  };
  // Screens cannot show every OKLCH color. A strong one gets weaker until it fits, and keeps its hue.
  const fits = (c: number) => at(c).every((part) => part > -0.0005 && part < 1.0005);
  let [low, high] = [0, chroma];
  if (fits(chroma)) low = chroma;
  else for (let turn = 0; turn < 20; turn += 1) [low, high] = fits((low + high) / 2) ? [(low + high) / 2, high] : [low, (low + high) / 2];
  return at(low).map((part) => clamp(fromLinear(clamp(part)))) as Triple;
}

export function toHex(color: Color) {
  const parts = color.a < 1 ? [...toRgb(color), color.a] : toRgb(color);
  return `#${parts.map((part) => Math.round(part * 255).toString(16).padStart(2, "0")).join("")}`;
}

export function writeColor(color: Color, format: ColorFormat) {
  const end = color.a < 1 ? ` / ${round(color.a * 100)}%` : "";
  if (format === "rgb") return `rgb(${toRgb(color).map((part) => Math.round(part * 255)).join(" ")}${end})`;
  if (format === "oklch") {
    const [l, c, h] = toOklch(toRgb(color));
    return `oklch(${round(l, 3)} ${round(c, 3)} ${round(h, 1)}${end})`;
  }
  return toHex(color);
}

/** Reads hex, rgb(), hsl() and oklch(), however they are written. Returns null for anything else. */
export function readColor(text: string): Color | null {
  const clean = text.trim().toLowerCase().replace(/;$/, "");
  const hex = clean.match(/^#?([\da-f]{3,8})$/)?.[1];
  if (hex && hex.length !== 5 && hex.length !== 7) {
    const parts = (hex.length < 6 ? [...hex].map((digit) => digit + digit) : (hex.match(/../g) ?? [])).map((part) => parseInt(part, 16) / 255);
    return fromRgb(parts.slice(0, 3) as Triple, parts[3] ?? 1);
  }
  const [, name, inside] = clean.match(/^(rgb|hsl|oklch)a?\(([^)]*)\)$/) ?? [];
  const parts: string[] = inside?.match(/-?[\d.]+%?/g) ?? [];
  if (parts.length < 3 || parts.length > 4 || parts.some((part) => Number.isNaN(parseFloat(part)))) return null;
  /** A percentage of `whole`, or the plain number. */
  const read = (part: string, whole = 1) => (part.endsWith("%") ? (parseFloat(part) / 100) * whole : parseFloat(part));
  const [x, y, z] = parts;
  const a = clamp(parts[3] ? read(parts[3]) : 1);
  let rgb: Triple;
  if (name === "rgb") rgb = [x, y, z].map((part) => clamp(read(part, 255) / 255)) as Triple;
  else if (name === "oklch") rgb = fromOklch(clamp(read(x)), Math.max(read(y, 0.4), 0), read(z));
  else {
    const [s, l] = [y, z].map((part) => clamp(parseFloat(part) / 100));
    const v = l + s * Math.min(l, 1 - l);
    return { h: ((parseFloat(x) % 360) + 360) % 360, s: v === 0 ? 0 : 2 * (1 - l / v), v, a };
  }
  return fromRgb(rgb, a);
}

/** How bright a color looks, from 0 for black to 1 for white. */
function getLuminance(rgb: Triple) {
  const [r, g, b] = rgb.map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The contrast from the web accessibility guidelines, from 1 to 21. */
export function getContrast(color: Color, background: Color) {
  const behind = toRgb(background);
  const seen = toRgb(color).map((part, index) => part * color.a + behind[index] * (1 - color.a)) as Triple;
  const [low, high] = [getLuminance(seen), getLuminance(behind)].sort((one, other) => one - other);
  return (high + 0.05) / (low + 0.05);
}

/** Text of a normal size needs this much contrast. */
export const READABLE = 4.5;

/** The brightness where a color starts to be readable, once for lighter and once for darker colors. null when there is none. */
export function getReadableEdges(h: number, s: number, background: Color): [lighter: number | null, darker: number | null] {
  const behind = getLuminance(toRgb(background)) + 0.05;
  const find = (target: number) => {
    const at = (v: number) => getLuminance(toRgb({ h, s, v, a: 1 }));
    if (target <= 0 || at(1) < target) return null;
    let [low, high] = [0, 1];
    for (let turn = 0; turn < 16; turn += 1) [low, high] = at((low + high) / 2) < target ? [(low + high) / 2, high] : [low, (low + high) / 2];
    return (low + high) / 2;
  };
  return [find(behind * READABLE - 0.05), find(behind / READABLE - 0.05)];
}

/** The closest color with the same hue that is readable. */
export function makeReadable(color: Color, background: Color): Color {
  const found: Color[] = [];
  for (const side of [0, 1]) {
    for (let s = color.s; ; s = Math.max(s - 0.02, 0)) {
      const edge = getReadableEdges(color.h, s, background)[side];
      if (edge !== null) {
        const next = { ...color, s, v: edge };
        // Saved colors have 256 steps, so a small push keeps it readable after rounding.
        while (getContrast(readColor(toHex(next)) ?? next, background) < READABLE && next.v > 0 && next.v < 1) next.v = clamp(next.v + (side ? -0.003 : 0.003));
        found.push(next);
        break;
      }
      if (s === 0) break;
    }
  }
  const distance = ({ s, v }: Color) => Math.hypot(s - color.s, v - color.v);
  return found.sort((one, other) => distance(one) - distance(other))[0] ?? color;
}
