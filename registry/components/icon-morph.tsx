"use client";

import { type ComponentProps, useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";

// The first shape, then its partner, on a 24 by 24 grid. Both need the same commands in the same order,
// because each number moves to the number in its place. That is why some points sit on top of each other.
const icons = {
  menu: ["M4 6L20 6M4 12L20 12M4 18L20 18", "M6 6L18 18M12 12L12 12M6 18L18 6"],
  play: [
    "M7 5L13 8.5L13 15.5L7 19ZM13 8.5L19 12L19 12L13 15.5Z",
    "M7 5L9 5L9 19L7 19ZM15 5L17 5L17 19L15 19Z",
  ],
  plus: ["M5 12L19 12M12 5L12 19", "M5 12L19 12M19 12L5 12"],
  chevron: ["M6 9L12 15L18 9", "M6 15L12 9L18 15"],
  copy: [
    "M9 11C9 9.9 9.9 9 11 9L19 9C20.1 9 21 9.9 21 11L21 19C21 20.1 20.1 21 19 21L11 21C9.9 21 9 20.1 9 19ZM5 15C3.9 15 3 14.1 3 13L3 5C3 3.9 3.9 3 5 3L13 3C14.1 3 15 3.9 15 5",
    "M9 17C9 17 9 17 9 17L20 6C20 6 20 6 20 6L9 17C9 17 9 17 9 17L4 12C4 12 4 12 4 12ZM4 12C4 12 4 12 4 12L9 17C9 17 9 17 9 17L20 6C20 6 20 6 20 6",
  ],
  volume: [
    "M11 5L6 9L3 9L3 15L6 15L11 19ZM15.54 8.46C17.49 10.41 17.49 13.59 15.54 15.54M18.36 5.64C21.88 9.15 21.88 14.85 18.36 18.36",
    "M11 5L6 9L3 9L3 15L6 15L11 19ZM16 9.5C17.67 11.17 19.33 12.83 21 14.5M21 9.5C19.33 11.17 17.67 12.83 16 14.5",
  ],
  // The lines that are only in one shape start inside a line of the other, or they would show as a dot.
  sun: [
    "M16 12C16 14.2 14.2 16 12 16C9.8 16 8 14.2 8 12C8 9.8 9.8 8 12 8C14.2 8 16 9.8 16 12ZM12 2L12 4M12 20L12 22M2 12L4 12M20 12L22 12M17.66 6.34L19.07 4.93M17.66 17.66L19.07 19.07M6.34 17.66L4.93 19.07M6.34 6.34L4.93 4.93",
    "M20.5 14.5C19.3 17.8 16 20.5 12.2 20.5C7.4 20.5 3.5 16.6 3.5 11.8C3.5 8 6 4.8 9.5 3.7C8 8.5 11.5 15.5 20.5 14.5ZM9.5 3.7L9.5 3.7M12.2 20.5L12.2 20.5M3.5 11.8L3.5 11.8M20.5 14.5L20.5 14.5M11.06 11.28L11.06 11.28M17.33 18.74L17.33 18.74M6.05 17.95L6.05 17.95M5.19 6.74L5.19 6.74",
  ],
  bell: [
    "M6 9C6 5.7 8.7 3 12 3C15.3 3 18 5.7 18 9C18 14 20 16 20 16L4 16C4 16 6 14 6 9ZM10 20C10.6 20.7 11.3 21 12 21C12.7 21 13.4 20.7 14 20M7.76 4.76L7.76 4.76",
    "M6 9C6 5.7 8.7 3 12 3C15.3 3 18 5.7 18 9C18 14 20 16 20 16L4 16C4 16 6 14 6 9ZM10 20C10.6 20.7 11.3 21 12 21C12.7 21 13.4 20.7 14 20M3 3L21 21",
  ],
  eye: [
    "M2 12C5 6.5 8.5 5 12 5C15.5 5 19 6.5 22 12C19 17.5 15.5 19 12 19C8.5 19 5 17.5 2 12ZM15 12C15 13.66 13.66 15 12 15C10.34 15 9 13.66 9 12C9 10.34 10.34 9 12 9C13.66 9 15 10.34 15 12ZM6.81 6.44L6.81 6.44",
    "M2 12C5 6.5 8.5 5 12 5C15.5 5 19 6.5 22 12C19 17.5 15.5 19 12 19C8.5 19 5 17.5 2 12ZM15 12C15 13.66 13.66 15 12 15C10.34 15 9 13.66 9 12C9 10.34 10.34 9 12 9C13.66 9 15 10.34 15 12ZM3 3L21 21",
  ],
  lock: [
    "M6 11L18 11C19.1 11 20 11.9 20 13L20 19C20 20.1 19.1 21 18 21L6 21C4.9 21 4 20.1 4 19L4 13C4 11.9 4.9 11 6 11ZM8 11L8 7C8 4.8 9.8 3 12 3C14.2 3 16 4.8 16 7L16 11",
    "M6 11L18 11C19.1 11 20 11.9 20 13L20 19C20 20.1 19.1 21 18 21L6 21C4.9 21 4 20.1 4 19L4 13C4 11.9 4.9 11 6 11ZM8 11L8 6C8 3.8 9.8 2 12 2C13.9 2 15.5 3.2 15.9 5L15.9 5",
  ],
} satisfies Record<string, [string, string]>;

export interface IconMorphProps extends Omit<ComponentProps<"svg">, "children"> {
  /** Named after the first shape: menu to close, play to pause, plus to minus, chevron down to up, copy to check, volume to muted, sun to moon, bell to bell off, eye to eye off, lock to open lock. */
  icon: keyof typeof icons;
  /** Shows the partner. */
  active: boolean;
}

// Higher is faster. 28 settles in about a quarter of a second.
const speed = 28;

/** One icon that turns into its partner. It is hidden from screen readers, so name the button around it. */
export function IconMorph({ icon, active, className, ...props }: IconMorphProps) {
  const path = useRef<SVGPathElement>(null);
  const target = active ? 1 : 0;
  const motion = useRef({ position: target, velocity: 0 });

  // React has already drawn the end shape. This goes back to the current one before the screen updates.
  useLayoutEffect(() => {
    const now = motion.current;
    if (now.position === target) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      now.position = target;
      now.velocity = 0;
      return;
    }

    let last = performance.now();
    let frame = 0;
    function step(time: number) {
      // A spring without a bounce. It keeps its speed when active changes halfway.
      const seconds = Math.min(Math.max(time - last, 0), 50) / 1000;
      last = time;
      const distance = now.position - target;
      const push = now.velocity + speed * distance;
      const fade = Math.exp(-speed * seconds);
      now.position = target + (distance + push * seconds) * fade;
      now.velocity = (now.velocity - speed * push * seconds) * fade;

      const done = Math.abs(now.position - target) < 0.002 && Math.abs(now.velocity) < 0.05;
      if (done) {
        now.position = target;
        now.velocity = 0;
      }
      path.current?.setAttribute("d", shape(icon, now.position));
      if (!done) frame = requestAnimationFrame(step);
    }
    step(last);
    return () => cancelAnimationFrame(frame);
  }, [icon, target]);

  return (
    <svg
      data-slot="icon-morph"
      viewBox="0 0 24 24"
      fill={icon === "play" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-4 shrink-0", className)}
      {...props}
    >
      <path ref={path} d={shape(icon, target)} />
    </svg>
  );
}

/** The path at a point between the two shapes, from 0 to 1. */
function shape(icon: keyof typeof icons, position: number) {
  const [from, to] = icons[icon];
  if (position === 0) return from;
  if (position === 1) return to;
  const ends = to.match(/[\d.]+/g) ?? [];
  let index = 0;
  return from.replace(/[\d.]+/g, (start) => (+start + (+ends[index++] - +start) * position).toFixed(2));
}
