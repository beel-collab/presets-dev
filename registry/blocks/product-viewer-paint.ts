import { type Part, type Point, toTriangles } from "@/components/presets/product-viewer-mesh";

/** How people look at the product. */
export interface Pose {
  /** In degrees, to the right. 0 is the front. */
  turn: number;
  /** In degrees. Above 0, people look from above. */
  tilt: number;
  zoom: number;
  /** The point in the middle of the picture. */
  x: number;
  y: number;
  z: number;
}

export type Paint = Record<Part["color"], string>;

const camera = 7;
/** How much of the picture the product fills. */
const fill = 0.72;

function turned([x, y, z]: Point, turn: number, tilt: number): Point {
  const [sinY, cosY, sinX, cosX] = [Math.sin(turn), Math.cos(turn), Math.sin(tilt), Math.cos(tilt)];
  const [left, deep] = [x * cosY + z * sinY, z * cosY - x * sinY];
  return [left, y * cosX - deep * sinX, y * sinX + deep * cosX];
}
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** How large one step of the product is, in half heights of the picture. In a narrow picture, the width decides. */
const sizeOf = (pose: Pose, shape: number) => fill * pose.zoom * Math.min(1, shape * 1.02);

/** Where a point of the product is in the picture, in parts of its width and height. `shape` is the width divided by the height. */
export function toScreen(point: Point, pose: Pose, shape: number) {
  const [x, y, z] = turned([point[0] - pose.x, point[1] - pose.y, point[2] - pose.z], toRadians(pose.turn), toRadians(pose.tilt));
  const size = (sizeOf(pose, shape) * camera) / (camera - z);
  return { x: 0.5 + (x * size) / shape / 2, y: 0.5 - (y * size) / 2 };
}

/** Above 0 when this side looks to the person. */
export const facing = (out: Point, pose: Pose) => turned(out, toRadians(pose.turn), toRadians(pose.tilt))[2] / Math.hypot(...out);

const corners = `
attribute vec3 place; attribute vec3 out_; attribute vec2 uv;
uniform mat3 turn; uniform vec3 middle; uniform vec2 size; uniform float lift; uniform float camera;
varying vec3 normal; varying vec3 spot; varying vec2 cloth;
void main() {
  normal = turn * out_; spot = turn * (place - middle); cloth = uv;
  float away = camera - spot.z;
  gl_Position = vec4(spot.x * size.x * camera, spot.y * size.y * camera + lift * away, -spot.z * 0.9, away);
}`;

// The lights stay where they are, like in a photo studio, and the product turns below them.
const dots = `
precision highp float;
uniform vec3 color; uniform float gloss; uniform vec2 stitches; uniform float camera;
varying vec3 normal; varying vec3 spot; varying vec2 cloth;
void main() {
  vec3 eye = normalize(vec3(0.0, 0.0, camera) - spot);
  vec3 n = normalize(normal);
  if (dot(n, eye) < 0.0) n = -n;
  float knit = 1.0;
  if (stitches.y > 0.0) {
    vec2 at = cloth * stitches;
    if (stitches.x > 0.0) at.x += 0.5 * mod(floor(at.y), 2.0);
    vec2 hole = abs(fract(at) - 0.5) * 2.0;
    float fine = 1.0 - smoothstep(0.2, 0.7, max(fwidth(at.x), fwidth(at.y)));
    knit = 1.0 - fine * (stitches.x > 0.0 ? 0.42 * dot(hole, hole) * 0.8 : 0.5 * hole.y * hole.y);
  }
  vec3 key = normalize(vec3(-0.45, 0.8, 0.6));
  float sky = n.y * 0.5 + 0.5;
  float light = 0.3 + 0.32 * sky + 0.62 * max(dot(n, key), 0.0) + 0.16 * max(dot(n, normalize(vec3(0.9, 0.1, 0.5))), 0.0);
  float edge = pow(1.0 - max(dot(n, eye), 0.0), 3.0);
  vec3 shade = color * light * knit + mix(color, vec3(1.0), 0.5) * edge * (gloss > 0.0 ? 0.22 : 0.3);
  // A large lamp above, a tall one on the right, and the dark room between them.
  vec3 r = reflect(-eye, n);
  float above = smoothstep(0.72, 0.9, dot(r, key));
  float aside = smoothstep(0.75, 0.86, r.x) * smoothstep(-0.7, -0.1, r.y) * 0.5;
  shade += gloss * gloss * (above * 0.42 + aside * 0.4) * mix(color, vec3(1.0), 0.65);
  if (gloss > 0.9) shade = mix(shade, color * (0.35 + 0.9 * smoothstep(-0.5, 0.7, r.y)) + above * 0.4, 0.6);
  gl_FragColor = vec4(pow(clamp(shade, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;

const toLight = (hex: string) => [1, 3, 5].map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2);

/** Draws parts on a canvas with WebGL. Gives back nothing when the browser cannot do it. */
export function painter(canvas: HTMLCanvasElement, parts: Part[]) {
  const gl = canvas.getContext("webgl", { antialias: true, alpha: true });
  if (!gl) return;
  gl.getExtension("OES_standard_derivatives");
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, corners], [gl.FRAGMENT_SHADER, `#extension GL_OES_standard_derivatives : enable\n${dots}`]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);

  const uniform = Object.fromEntries(["turn", "middle", "size", "lift", "camera", "color", "gloss", "stitches"].map((name) => [name, gl.getUniformLocation(program, name)]));
  const shapes = parts.map((part) => {
    const { numbers, corners } = toTriangles(part);
    const [points, order] = [gl.createBuffer(), gl.createBuffer()];
    gl.bindBuffer(gl.ARRAY_BUFFER, points);
    gl.bufferData(gl.ARRAY_BUFFER, numbers, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, corners, gl.STATIC_DRAW);
    return { part, points, order, count: corners.length };
  });
  const inputs = [["place", 3, 0], ["out_", 3, 12], ["uv", 2, 24]] as const;

  return {
    /** `mix` is how far it is on the way from the first to the second colors. `room` is the part of the canvas, from the top, that has the product in its middle. */
    draw(pose: Pose, from: Paint, to: Paint, mix: number, room: number) {
      const { width, height } = canvas;
      const size = sizeOf(pose, width / room) * room;
      const [turn, tilt] = [toRadians(pose.turn), toRadians(pose.tilt)];
      gl.viewport(0, 0, width, height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix3fv(uniform.turn, false, ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Point[]).flatMap((axis) => turned(axis, turn, tilt)));
      gl.uniform3f(uniform.middle, pose.x, pose.y, pose.z);
      gl.uniform2f(uniform.size, size / width, size / height);
      gl.uniform1f(uniform.lift, 1 - room / height);
      gl.uniform1f(uniform.camera, camera);
      for (const { part, points, order, count } of shapes) {
        const [old, next] = [toLight(from[part.color]), toLight(to[part.color])];
        gl.uniform3f(uniform.color, ...(old.map((value, index) => value + (next[index] - value) * mix) as Point));
        gl.uniform1f(uniform.gloss, part.gloss);
        gl.uniform2f(uniform.stitches, ...(part.stitches ?? [0, 0]));
        gl.bindBuffer(gl.ARRAY_BUFFER, points);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
        for (const [name, length, offset] of inputs) {
          const at = gl.getAttribLocation(program, name);
          gl.enableVertexAttribArray(at);
          gl.vertexAttribPointer(at, length, gl.FLOAT, false, 32, offset);
        }
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
      }
    },
    free() {
      for (const { points, order } of shapes) {
        gl.deleteBuffer(points);
        gl.deleteBuffer(order);
      }
      gl.deleteProgram(program);
    },
  };
}
