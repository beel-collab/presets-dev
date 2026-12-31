import type { ViewerProduct } from "@/components/presets/product-viewer";
import { bar, type Part, pebble, ring } from "@/components/presets/product-viewer-mesh";

// Sample content: headphones. The colors are the ones of the real thing, so they stay the same on a dark page.
export const product: ViewerProduct = {
  name: "Dune headphones",
  kind: "Wireless, for home and travel",
  about: "Forty hours of music, wool you can wash, and one wheel for everything.",
  price: 24900,
  colors: [
    { id: "clay", name: "Clay", tone: "orange", paint: { body: "#cf6b4b", knit: "#8c412e", metal: "#d8cfc6", dark: "#2b1d19" } },
    { id: "moss", name: "Moss", tone: "green", paint: { body: "#6f8560", knit: "#3e4f37", metal: "#cfd1c6", dark: "#1e241b" } },
    { id: "fog", name: "Fog", tone: "blue", paint: { body: "#dcdedd", knit: "#8d969c", metal: "#d4d6d8", dark: "#2a2d31" } },
    { id: "ink", name: "Ink", tone: "purple", paint: { body: "#3b4157", knit: "#23273a", metal: "#b9bcc8", dark: "#12141c" } },
  ],
  points: [
    { id: "cushions", name: "Wool cushions", text: "Soft foam under knitted wool. They hold with magnets, so you can take them off and wash them.", at: [0.6, -0.5, 0.3], out: [-0.8, 0, 0.6], turn: 44, tilt: 8 },
    { id: "wheel", name: "One wheel", text: "Turn it for the volume, press it to stop the music. It works with gloves on.", at: [0.88, -0.13, -0.2], out: [0.4, 1, 0.2], turn: -128, tilt: 26, zoom: 2 },
    { id: "band", name: "A band that gives", text: "Steel inside, wool where it touches your head. It is so light that you forget it.", at: [0, 1.16, 0.02], out: [0, 0.5, 0.6], turn: -18, tilt: 24 },
    { id: "socket", name: "Five minutes, five hours", text: "A short charge is enough for the trip home. The cable is the same as the one of your phone.", at: [-0.87, -1.04, 0], out: [-0.3, -1, 0.2], turn: 38, tilt: -30, zoom: 2 },
  ],
};

const bow = (from: number, high: number, wide: number) => (u: number): [number, number] => {
  const angle = (u * 2 - 1) * from;
  return [Math.sin(angle) * wide, 0.22 + Math.cos(angle) * high];
};

/** The two sides look the same, so each side is made once and used twice. */
const both = (part: (side: 1 | -1) => Part) => [part(1), part(-1)];

/** The shape of the headphones, made of bars, pebbles and rings. */
export const parts: Part[] = [
  { skin: bar(bow(1.78, 1.02, 0.86), (u) => [0.042, 0.075 + 0.075 * Math.sin(u * Math.PI)]), steps: [110, 22], color: "body", gloss: 0.55 },
  { skin: bar(bow(1.12, 0.94, 0.79), (u) => [0.06, 0.11 + 0.055 * Math.sin(u * Math.PI)]), steps: [90, 22], color: "knit", gloss: 0, stitches: [90, 22] },
  ...both((side) => ({ skin: bar((u) => [side * (0.846 + 0.012 * u), 0.16 - u * 0.42], () => [0.026, 0.026], 1), steps: [16, 16], color: "metal", gloss: 1 })),
  ...both((side) => ({ skin: pebble([side * 0.87, -0.58, 0], [0.165, 0.46, 0.4], 0.42), steps: [44, 72], color: "body", gloss: 0.6 })),
  // The plate on the outside, with a thin line around it.
  ...both((side) => ({ skin: ring([side * 1.026, -0.58, 0], 0.3, 0.255, 0.012, 0.014), steps: [72, 10], color: "metal", gloss: 1 })),
  ...both((side) => ({ skin: pebble([side * 1.02, -0.58, 0], [0.022, 0.29, 0.245], 0.35), steps: [18, 64], color: "body", gloss: 0.8 })),
  ...both((side) => ({ skin: ring([side * 0.665, -0.58, 0], 0.32, 0.262, 0.115, 0.1), steps: [84, 26], color: "knit", gloss: 0, stitches: [100, 24] })),
  ...both((side) => ({ skin: pebble([side * 0.7, -0.58, 0], [0.02, 0.28, 0.23], 0.4), steps: [8, 40], color: "dark", gloss: 0.1, stitches: [14, 60] })),
  // The wheel and the button on the right side.
  { skin: (u, v) => {
      const [x, y, z] = pebble([0.88, -0.175, -0.2], [0.07, 0.07, 0.07], 0.35, 1)(u, v);
      return [x, y + 0.02, z];
    }, steps: [20, 40], color: "metal", gloss: 1, stitches: [0, 40] },
  { skin: pebble([0.88, -0.165, 0.2], [0.04, 0.035, 0.09], 0.6, 0.6), steps: [16, 32], color: "metal", gloss: 1 },
  // The socket, and two holes for the voice, on the left side.
  { skin: pebble([-0.87, -1.032, 0], [0.034, 0.012, 0.085], 0.6, 0.6), steps: [12, 28], color: "dark", gloss: 0.3 },
  { skin: pebble([-0.87, -0.87, 0.31], [0.014, 0.016, 0.016], 0.8, 1), steps: [10, 14], color: "dark", gloss: 0 },
  { skin: pebble([-0.87, -0.79, 0.345], [0.014, 0.016, 0.016], 0.8, 1), steps: [10, 14], color: "dark", gloss: 0 },
];
