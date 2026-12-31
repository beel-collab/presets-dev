"use client";

import { type ComponentProps, type ReactNode, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// The shine is as large as the window and stays in place behind the page, so every shape shows its own part of the same light.
const styles = `
@keyframes skeleton-shine { from { background-position-x: -100vw } 65%, to { background-position-x: 100vw } }
[data-slot=skeleton] {
  background-image: linear-gradient(105deg, transparent 30%, color-mix(in oklab, var(--foreground) 9%, transparent) 50%, transparent 70%);
  background-size: 100vw 100vh;
  background-repeat: no-repeat;
  background-attachment: fixed;
  animation: skeleton-shine 2.8s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
@media (prefers-reduced-motion: reduce) { [data-slot=skeleton] { animation: none; background-image: none } }
`;

/** Shapes that show up later join the shine where it is, instead of starting their own. */
function joinShine(shape: HTMLDivElement | null) {
  shape?.getAnimations().forEach((animation) => (animation.startTime = 0));
}

/** One gray shape. Give it the size of what comes in its place. */
export function Skeleton({ className, ...props }: Omit<ComponentProps<"div">, "ref">) {
  return (
    <>
      <style href="presets-skeleton" precedence="default">
        {styles}
      </style>
      <div ref={joinShine} data-slot="skeleton" className={cn("h-4 w-full rounded-md bg-secondary", className)} {...props} />
    </>
  );
}

export interface SkeletonTextProps extends ComponentProps<"div"> {
  /** How many lines the text will take. The last one is shorter. */
  lines?: number;
}

/** Lines of text. Each line is as high as real text with the same classes, such as text-sm. */
export function SkeletonText({ lines = 1, className, ...props }: SkeletonTextProps) {
  return (
    <div data-slot="skeleton-text" className={cn("w-full", className)} {...props}>
      {Array.from({ length: lines }, (_, index) => (
        <div key={index} className="flex h-lh items-center">
          <Skeleton className={cn("h-[0.75em] rounded-sm", lines > 1 && index === lines - 1 && "w-3/5")} />
        </div>
      ))}
    </div>
  );
}

export interface SkeletonSwapProps extends ComponentProps<"div"> {
  loading: boolean;
  /** The shapes to show while it loads. */
  skeleton: ReactNode;
  /** What screen readers say while it loads. */
  label?: string;
}

/** Shows the shapes until loading is false, then lets the content in piece by piece. */
export function SkeletonSwap({ loading, skeleton, label = "Loading", children, className, ref, ...props }: SkeletonSwapProps) {
  const box = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => box.current!, []);
  const shapes = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [showShapes, setShowShapes] = useState(loading);
  if (loading && !showShapes) setShowShapes(true);

  useLayoutEffect(() => {
    if (loading || !box.current || !shapes.current || !content.current) return;
    const quick = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1;
    const easing = "cubic-bezier(0.16, 1, 0.3, 1)";
    const [from, to] = [shapes.current.offsetHeight, content.current.offsetHeight];
    // A list or a table is one child, so its rows are the pieces.
    const outer = content.current.children;
    const pieces = outer.length === 1 && outer[0].children.length ? outer[0].children : outer;

    const animations = [...pieces].map((piece, index) =>
      piece.animate({ opacity: [0, 1] }, { duration: 300 * quick, delay: Math.min(index, 8) * 45 * quick, easing: "ease-out", fill: "backwards" }),
    );
    if (from !== to) animations.push(box.current.animate({ height: [`${from}px`, `${to}px`], overflow: ["clip", "clip"] }, { duration: 300 * quick, easing }));
    const leave = shapes.current.animate({ opacity: [1, 0] }, { duration: 250 * quick, easing: "ease-out", fill: "forwards" });
    leave.onfinish = () => setShowShapes(false);
    return () => [...animations, leave].forEach((animation) => animation.cancel());
  }, [loading]);

  return (
    <div ref={box} data-slot="skeleton-swap" aria-busy={loading} className={cn("relative", className)} {...props}>
      {!loading && <div ref={content}>{children}</div>}
      {showShapes && (
        <div ref={shapes} aria-hidden="true" className={cn(!loading && "pointer-events-none absolute inset-x-0 top-0")}>
          {skeleton}
        </div>
      )}
      <span role="status" className="sr-only">
        {loading && label}
      </span>
    </div>
  );
}
