import type { ComponentProps, CSSProperties } from "react";
import { cn } from "@/lib/utils";

export interface DotLoaderProps extends Omit<ComponentProps<"span">, "children"> {
  /** Empty means that it worked, but there is nothing to show. */
  status?: "working" | "done" | "empty" | "error";
  /** How far the work is, from 0 to 100. Leave it out when nobody knows. */
  value?: number;
  /** How the dots move while nobody knows how long it takes. */
  pattern?: "wave" | "ripple" | "orbit" | "spiral" | "snake" | "rain" | "twinkle";
  /** What screen readers say for each status. */
  labels?: { working?: string; done?: string; empty?: string; error?: string };
}

const dots = Array.from({ length: 25 }, (_, index) => ({ x: index % 5, y: Math.floor(index / 5) }));

// From the corner to the middle, and a mix that shows no order.
const spiral = [0, 1, 2, 3, 4, 9, 14, 19, 24, 23, 22, 21, 20, 15, 10, 5, 6, 7, 8, 13, 18, 17, 16, 11, 12];
const mixed = [13, 4, 21, 9, 17, 0, 24, 7, 15, 2, 19, 11, 5, 22, 8, 14, 1, 18, 10, 23, 6, 20, 3, 16, 12];

/** Where a dot is in the round, from 0 to 1. */
const turn = {
  wave: ({ x, y }) => (x + 4 - y) / 10,
  ripple: ({ x, y }) => Math.hypot(x - 2, y - 2) / 4,
  orbit: ({ x, y }) => Math.atan2(y - 2, x - 2) / (2 * Math.PI) + 0.5,
  spiral: ({ x, y }) => spiral.indexOf(y * 5 + x) / 25,
  snake: ({ x, y }) => (y * 5 + (y % 2 ? 4 - x : x)) / 25,
  rain: ({ x, y }) => (y * 0.12 + [0, 0.45, 0.2, 0.7, 0.35][x]) % 1,
  twinkle: ({ x, y }) => mixed[y * 5 + x] / 25,
} satisfies Record<string, (dot: { x: number; y: number }) => number>;

// The places that draw the sign, in the order a hand would draw them.
const signs = { done: [15, 21, 17, 13, 9], empty: [11, 12, 13], error: [0, 6, 12, 18, 24, 4, 8, 16, 20] };

const css = `
@keyframes dot-loader { 0%, 55%, 100% { opacity: 0; scale: .7 } 20% { opacity: 1; scale: 1 } }
.dot-loader circle { transform-box: fill-box; transform-origin: center; }
.dot-loader [data-moving] { transition: opacity 250ms; }
.dot-loader [data-moving] circle { animation: dot-loader 1.5s linear var(--wait) infinite; }
.dot-loader [data-moving=false] { opacity: 0; }
.dot-loader [data-moving=false] circle { animation-play-state: paused; }
.dot-loader [data-still] circle { transition: opacity 250ms var(--wait), scale 350ms cubic-bezier(.3, 1.6, .5, 1) var(--wait); }
@media (prefers-reduced-motion: reduce) {
  .dot-loader [data-moving] circle { animation-duration: 4s; }
  .dot-loader [data-still] circle, .dot-loader [data-moving] { transition: none; }
}
`;

export function DotLoader({ status = "working", value, pattern = "wave", labels, className, ...props }: DotLoaderProps) {
  const text = { working: labels?.working ?? "Loading", done: labels?.done ?? "Done", empty: labels?.empty ?? "Nothing there", error: labels?.error ?? "Failed" }[status];
  const working = status === "working";
  const amount = value === undefined ? undefined : Math.min(Math.max(value, 0), 100);

  /** How much a dot is lit, and when it starts to change. */
  function light(index: number) {
    const { x, y } = dots[index];
    if (!working) {
      const place = signs[status].indexOf(index);
      return place < 0 ? { on: 0, wait: 0 } : { on: 1, wait: 60 + place * 35 };
    }
    // The grid fills from the bottom, and the last dot is lit in part, so every percent shows.
    return { on: amount === undefined ? 0 : Math.min(Math.max(amount / 4 - ((4 - y) * 5 + x), 0), 1), wait: 0 };
  }

  return (
    <span
      data-slot="dot-loader"
      data-status={status}
      className={cn("dot-loader inline-block size-10 shrink-0 align-middle", status === "done" && "text-success", status === "empty" && "text-muted-foreground", status === "error" && "text-destructive", className)}
      {...props}
    >
      <style href="presets-dot-loader" precedence="default">
        {css}
      </style>
      <svg
        viewBox="0 0 25 25"
        className="block size-full"
        fill="currentColor"
        {...(working && amount !== undefined ? { role: "progressbar", "aria-label": text, "aria-valuenow": Math.round(amount) } : { "aria-hidden": true })}
      >
        <g data-still="">
          {dots.map(({ x, y }, index) => {
            const { on, wait } = light(index);
            return <circle key={index} cx={x * 5 + 2.5} cy={y * 5 + 2.5} r="1.9" style={{ opacity: 0.18 + on * 0.82, scale: 0.8 + on * 0.2, "--wait": `${wait}ms` } as CSSProperties} />;
          })}
        </g>
        <g data-moving={working && amount === undefined}>
          {dots.map((dot, index) => (
            <circle key={index} cx={dot.x * 5 + 2.5} cy={dot.y * 5 + 2.5} r="1.9" style={{ "--wait": `${(turn[pattern](dot) - 1.5) * 1.5}s` } as CSSProperties} />
          ))}
        </g>
      </svg>
      <span role="status" className="sr-only">
        {text}
      </span>
    </span>
  );
}
