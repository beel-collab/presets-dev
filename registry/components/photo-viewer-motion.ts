/** Where the picture is: how far from the middle of its place, and how much larger than when it fits. */
export interface View {
  x: number;
  y: number;
  scale: number;
}

export interface Box {
  width: number;
  height: number;
}

export const whole: View = { x: 0, y: 0, scale: 1 };

export const prefersLessMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high);

/** Past the end a pull still moves, but less and less. */
export function resist(value: number, low: number, high: number, size: number) {
  const end = clamp(value, low, high);
  const over = Math.abs(value - end);
  return end + Math.sign(value - end) * (1 - 1 / ((over * 0.55) / size + 1)) * size;
}

/** How far the picture can move before the screen shows what is beside it. `middle` is the middle of its place on the screen. */
export function limits(scale: number, picture: Box, screen: Box, middle: { x: number; y: number }) {
  const along = (size: number, room: number, center: number) => {
    const half = (size * scale) / 2;
    // A side with room to spare stays in the middle.
    return half * 2 <= room ? [0, 0] : [Math.min(room - half - center, 0), Math.max(half - center, 0)];
  };
  return { x: along(picture.width, screen.width, middle.x), y: along(picture.height, screen.height, middle.y) };
}

/** Changes the size and keeps the point under the finger where it is. The point is counted from the middle of the place. */
export function zoomAt(view: View, scale: number, point: { x: number; y: number }): View {
  const grown = scale / view.scale;
  return { scale, x: point.x - (point.x - view.x) * grown, y: point.y - (point.y - view.y) * grown };
}

/** Moves numbers to their place with the speed they have now, in units per millisecond. Gives back a function that stops it. */
export function glide(from: number[], to: number[], speed: number[], draw: (now: number[]) => void, done?: () => void) {
  if (prefersLessMotion()) {
    draw(to);
    done?.();
    return () => {};
  }
  const stiffness = 0.014;
  const distance = from.map((value, index) => value - to[index]);
  const push = distance.map((value, index) => speed[index] + stiffness * value);
  const startedAt = performance.now();
  let frame = requestAnimationFrame(function step(now) {
    const time = Math.max(now - startedAt, 0);
    if (time > 650) {
      draw(to);
      done?.();
      return;
    }
    draw(to.map((end, index) => end + (distance[index] + push[index] * time) * Math.exp(-stiffness * time)));
    frame = requestAnimationFrame(step);
  });
  return () => cancelAnimationFrame(frame);
}
