"use client";

import { useEffect, useRef, useState } from "react";
import { glide } from "@/components/presets/photo-viewer-motion";
import type { Seat } from "@/components/presets/seat-map-find";
import { cn } from "@/lib/utils";

// Everything is measured in seats. x goes to the right, y goes up, z comes out of the stage into the room, and the stage starts at z = 0.
type Point = [x: number, y: number, z: number];

const width = 320;
const height = 184;
const zoom = 215;
/** From the first row to the stage, and how much higher every step back is. */
const firstRow = 6.5;
const slope = 0.17;

const eyeOf = (seat: Seat): Point => [seat.x, 2.4 + seat.y * slope, seat.y + firstRow];

/** Draws points in the room the way somebody in this place sees them, looking at the middle of the stage. */
function lookFrom([eyeX, eyeY, eyeZ]: Point) {
  const turn = Math.atan2(-eyeX, eyeZ + 2);
  const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
  function see([x, y, z]: Point) {
    const [aside, ahead] = [x - eyeX, eyeZ - z];
    const depth = aside * sin + ahead * cos;
    return { x: (zoom * (aside * cos - ahead * sin)) / depth, y: (-zoom * (y - eyeY)) / depth, depth };
  }
  const center = see([0, 4.2, -2]);
  return (point: Point) => {
    const { x, y, depth } = see(point);
    return { x: Math.round((x + width / 2) * 10) / 10, y: Math.round((y - center.y + height * 0.46) * 10) / 10, depth };
  };
}

/** The pool of light on the floor. */
const light = (size: number): Point[] => Array.from({ length: 36 }, (_, step): Point => [Math.cos((step / 18) * Math.PI) * size, 1, -3.2 + Math.sin((step / 18) * Math.PI) * size * 0.45]);

// An empty stage, so people see how far away it is and from which side they look. Show photos of the room instead when you have them.
const stage: { points: Point[]; className: string }[] = [
  { points: [[-14, 1, -6], [14, 1, -6], [14, 13, -6], [-14, 13, -6]], className: "fill-muted" },
  { points: [[-14, 1, 0], [14, 1, 0], [14, 1, -6], [-14, 1, -6]], className: "fill-accent" },
  { points: light(4.4), className: "fill-foreground/15" },
  { points: light(3), className: "fill-foreground/25" },
  // The curtain, open at both sides.
  { points: [[-8, 1, -0.4], [-6, 1, -0.4], [-6, 8.6, -0.4], [-8, 8.6, -0.4]], className: "fill-red-soft" },
  { points: [[8, 1, -0.4], [6, 1, -0.4], [6, 8.6, -0.4], [8, 8.6, -0.4]], className: "fill-red-soft" },
];
const opening: Point[] = [[-7, 1, 0], [7, 1, 0], [7, 8, 0], [-7, 8, 0]];

/** What people see from a seat. The numbers of the seat are the place of the eye, so every seat has its own view. */
export function SeatView({ seat, seats, className }: { seat: Seat; seats: Seat[]; className?: string }) {
  const [eye, setEye] = useState(() => eyeOf(seat));
  const now = useRef(eye);
  const [x, y, z] = eyeOf(seat);
  useEffect(
    () =>
      glide(now.current, [x, y, z], [0, 0, 0], (place) => {
        now.current = place as Point;
        setEye(now.current);
      }),
    [x, y, z],
  );

  const see = lookFrom(eye);
  const line = (points: Point[]) => points.map((point) => { const { x, y } = see(point); return `${x} ${y}`; }).join("L");
  const heads = seats.flatMap((one) => {
    const [headX, headY, headZ] = eyeOf(one);
    // Only the rows in front. A head is a little lower than the eyes behind it.
    if (headZ > eye[2] - 0.7 || headZ < eye[2] - 5) return [];
    const at = see([headX, headY - 0.24, headZ]);
    const size = (zoom * 0.24) / at.depth;
    return at.depth > 0.6 && at.x > -40 && at.x < width + 40 ? [{ id: one.id, ...at, size }] : [];
  });

  return (
    // The room is dark, on a light page too.
    <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className={cn("dark w-full bg-background", className)}>
      {stage.map(({ points, className }, index) => (
        <path key={index} d={`M${line(points)}z`} className={className} />
      ))}
      <path d={`M-9 -9H${width + 9}V${height + 9}H-9zM${line(opening)}z`} fillRule="evenodd" className="fill-background" />
      <path d={`M${line([[-7.25, 0.9, 0], [-7.25, 8.25, 0], [7.25, 8.25, 0], [7.25, 0.9, 0]])}`} className="fill-none stroke-yellow-ink" strokeWidth="3" strokeLinejoin="round" />
      <path d={`M${line([[-9, 1, 0], [9, 1, 0], [9, 0, 0], [-9, 0, 0]])}z`} className="fill-orange-soft" />
      {heads.sort((a, b) => b.depth - a.depth).map(({ id, x, y, size }) => (
        <g key={id} className="fill-background stroke-border" strokeWidth="0.75">
          <path d={`M${x - size * 2} ${y + size * 6}V${y + size * 2.4}Q${x - size * 2} ${y + size * 1.2} ${x} ${y + size * 1.2}T${x + size * 2} ${y + size * 2.4}V${y + size * 6}z`} />
          <ellipse cx={x} cy={y} rx={size * 0.85} ry={size} />
        </g>
      ))}
    </svg>
  );
}
