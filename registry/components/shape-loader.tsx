"use client";

import { type ComponentProps, type CSSProperties, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface ShapeLoaderProps extends Omit<ComponentProps<"span">, "children"> {
  /** Idle keeps the space and shows nothing. */
  status?: "idle" | "working" | "done" | "error";
  /** Milliseconds before it shows, so fast work shows nothing. */
  delay?: number;
  /** What screen readers say for each status. */
  labels?: { working?: string; done?: string; error?: string };
}

/** A round shape with waves in its edge. All shapes have the same number of points, so each one can turn into the next. */
function shape(corners: number, depth: number) {
  const points = Array.from({ length: 96 }, (_, index) => {
    const angle = (index / 96) * 2 * Math.PI;
    const radius = 50 * (1 - depth + depth * Math.cos(corners * angle));
    return `${(50 + radius * Math.sin(angle)).toFixed(1)}% ${(50 - radius * Math.cos(angle)).toFixed(1)}%`;
  });
  return `polygon(${points.join()})`;
}

const circle = shape(0, 0);
const steps = [shape(3, 0.1), shape(4, 0.08), shape(8, 0.06), shape(5, 0.09)];
const frames = [...steps, steps[0]].map((path, index) => `${index * 25}% { clip-path: ${path}; rotate: ${index * 90}deg; }`).join("\n");

const css = `
@keyframes shape-loader-turn { ${frames} }
@keyframes shape-loader-breathe { 50% { opacity: .4 } }
@keyframes shape-loader-appear { from { opacity: 0; scale: .5 } }
.shape-loader { transition: opacity 200ms, scale 200ms; }
.shape-loader[data-status=working] { animation: shape-loader-appear 300ms cubic-bezier(.16, 1, .3, 1) var(--delay) backwards; }
.shape-loader[data-status=idle] { opacity: 0; scale: .5; }
.shape-loader-body { clip-path: ${circle}; transition: background-color 300ms; }
.shape-loader-body[data-moving] { animation: shape-loader-turn 3.6s cubic-bezier(.5, 0, .1, 1) infinite; }
.shape-loader path { stroke-dasharray: 1 2; stroke-dashoffset: 1; opacity: 0; }
.shape-loader path[data-on=true] { stroke-dashoffset: 0; opacity: 1; transition: stroke-dashoffset 300ms cubic-bezier(.16, 1, .3, 1) 160ms, opacity 1ms 160ms; }
.shape-loader path[data-second=true] { transition-delay: 260ms; }
@media (prefers-reduced-motion: reduce) {
  .shape-loader, .shape-loader-body, .shape-loader path[data-on] { transition: none; }
  .shape-loader-body[data-moving] { animation: shape-loader-breathe 3s ease-in-out infinite; }
}
`;

export function ShapeLoader({ status = "working", delay = 300, labels, className, style, ...props }: ShapeLoaderProps) {
  const body = useRef<HTMLSpanElement>(null);
  const [startsMoving] = useState(status === "working");
  const working = status === "working";

  // React writes data-moving only once. Here it goes away after the shape of this moment is read, so the circle grows out of that shape.
  useLayoutEffect(() => {
    const element = body.current!;
    if (working) element.dataset.moving = "";
    if (working || element.dataset.moving === undefined) return;
    const { clipPath, rotate } = getComputedStyle(element);
    delete element.dataset.moving;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    element.animate(
      { clipPath: [clipPath, circle], rotate: [rotate, `${(parseFloat(rotate) || 0) + 60}deg`], scale: [1, 1.08, 1] },
      { duration: 380, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" },
    );
  }, [working]);

  const text = { idle: "", working: labels?.working ?? "Loading", done: labels?.done ?? "Done", error: labels?.error ?? "Failed" }[status];
  return (
    <span
      data-slot="shape-loader"
      data-status={status}
      className={cn("shape-loader relative inline-block size-12 shrink-0 align-middle text-primary", className)}
      style={{ "--delay": `${delay}ms`, ...style } as CSSProperties}
      {...props}
    >
      <style href="presets-shape-loader" precedence="default">
        {css}
      </style>
      <span ref={body} data-moving={startsMoving ? "" : undefined} className={cn("shape-loader-body absolute inset-0 bg-current", status === "done" && "bg-success", status === "error" && "bg-destructive")} />
      <svg viewBox="0 0 24 24" className="absolute inset-0 size-full stroke-background" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m7.5 12.4 3.1 3.1 6-6.6" pathLength={1} data-on={status === "done"} />
        <path d="m8.6 8.6 6.8 6.8" pathLength={1} data-on={status === "error"} />
        <path d="m15.4 8.6-6.8 6.8" pathLength={1} data-on={status === "error"} data-second="true" />
      </svg>
      <span role="status" className="sr-only">
        {text}
      </span>
    </span>
  );
}
