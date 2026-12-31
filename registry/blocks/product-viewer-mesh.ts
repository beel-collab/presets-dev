/** x goes to the right, y goes up, z comes to the person who looks. The product is about 2.4 high, around 0. */
export type Point = [x: number, y: number, z: number];

/** What a part is made of. The three colors come from the chosen color of the product. */
export interface Part {
  /** A point for two numbers from 0 to 1. Together they make the skin of the part. */
  skin: (u: number, v: number) => Point;
  /** How many steps u and v get. More steps are rounder. */
  steps: [u: number, v: number];
  color: "body" | "knit" | "metal" | "dark";
  /** 0 is dull like wool, 1 shines like metal. */
  gloss: number;
  /** How many stitches there are along u and v. */
  stitches?: [u: number, v: number];
}

const round = Math.PI * 2;
/** A circle that is a little square, like most things people make. With power 1 it is a real circle. */
const soft = (angle: number, power: number): [number, number] => {
  const [x, y] = [Math.cos(angle), Math.sin(angle)];
  return [Math.sign(x) * Math.abs(x) ** power, Math.sign(y) * Math.abs(y) ** power];
};

/** A bar that follows a line. The line and the two halves of the bar change along the way. */
export function bar(line: (u: number) => [x: number, y: number], half: (u: number) => [thick: number, wide: number], power = 0.7): Part["skin"] {
  return (u, v) => {
    const [x, y] = line(u);
    const [nextX, nextY] = line(u + 0.001);
    const length = Math.hypot(nextX - x, nextY - y);
    const [thick, wide] = half(u);
    const [out, side] = soft(v * round, power);
    // Closes both ends.
    const end = Math.sqrt(Math.max(1 - Math.max(Math.abs(u - 0.5) * 2 - 0.96, 0) ** 2 / 0.0016, 0));
    return [x - ((nextY - y) / length) * out * thick * end, y + ((nextX - x) / length) * out * thick * end, side * wide * end];
  };
}

/** Something round and closed, such as a cup or a button. `size` is half of it in each direction. */
export function pebble([x, y, z]: Point, size: Point, power = 0.5, across = 0.8): Part["skin"] {
  return (u, v) => {
    const [ring, out] = soft((u - 0.5) * Math.PI, power);
    const [up, deep] = soft(v * round, across);
    return [x + out * size[0], y + up * ring * size[1], z + deep * ring * size[2]];
  };
}

/** An oval ring. */
export function ring([x, y, z]: Point, high: number, deep: number, thick: number, wide: number): Part["skin"] {
  return (u, v) => {
    const [up, side] = soft(u * round, 0.85);
    const [out, along] = soft(v * round, 0.8);
    return [x + along * wide, y + up * (high + out * thick), z + side * (deep + out * thick)];
  };
}

/** Turns a part into triangles, with the direction each corner looks in. */
export function toTriangles({ skin, steps: [across, along] }: Part) {
  const numbers = new Float32Array((across + 1) * (along + 1) * 8);
  const corners = new Uint16Array(across * along * 6);
  const step = 0.002;
  let at = 0;
  for (let i = 0; i <= across; i++) {
    for (let j = 0; j <= along; j++) {
      const [u, v] = [i / across, j / along];
      const [x, y, z] = skin(u, v);
      // At the ends of a pebble all lines meet, so this looks a little way inside.
      const [near, far] = [Math.min(Math.max(u, step * 2), 1 - step * 2), v];
      const [a, b] = [skin(near - step, far), skin(near + step, far)];
      const [c, d] = [skin(near, far - step), skin(near, far + step)];
      const [p, q] = [[b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - c[0], d[1] - c[1], d[2] - c[2]]];
      const out = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
      const length = Math.hypot(...out) || 1;
      numbers.set([x, y, z, out[0] / length, out[1] / length, out[2] / length, u, v], at);
      at += 8;
    }
  }
  at = 0;
  for (let i = 0; i < across; i++) {
    for (let j = 0; j < along; j++) {
      const corner = i * (along + 1) + j;
      corners.set([corner, corner + along + 1, corner + 1, corner + 1, corner + along + 1, corner + along + 2], at);
      at += 6;
    }
  }
  return { numbers, corners };
}
