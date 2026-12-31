"use client";

import { type ComponentProps, createContext, use, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { Skeleton, SkeletonText } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

const RevealContext = createContext({ loading: false, showShapes: false });

export interface SkeletonRevealProps extends ComponentProps<"div"> {
  loading: boolean;
  /** What screen readers say while it loads. */
  label?: string;
}

/** Your card or row, written once. While it loads, each SkeletonPiece in it is a gray shape. */
export function SkeletonReveal({ loading, label = "Loading", children, className, ref, ...props }: SkeletonRevealProps) {
  const root = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  const [showShapes, setShowShapes] = useState(loading);
  if (loading && !showShapes) setShowShapes(true);

  useLayoutEffect(() => {
    const pieces = [...root.current!.querySelectorAll<HTMLElement>("[data-slot=skeleton-piece]")].filter((piece) => piece.querySelector("[data-shapes]"));
    if (loading || !pieces.length) return;
    const quick = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1;
    // Measure everything before anything moves.
    const jobs = pieces.map((piece) => {
      const [content, shapes] = [piece.querySelector<HTMLElement>("[data-content]")!, piece.querySelector<HTMLElement>("[data-shapes]")!];
      const targets = shapes.dataset.shapes === "lines" ? linesOf(content) : [content.firstElementChild?.getBoundingClientRect()];
      const bars = [...shapes.querySelectorAll<HTMLElement>("[data-slot=skeleton]")].map((bar, line) => ({ bar, from: bar.getBoundingClientRect(), to: targets[line] }));
      return { piece, content, shapes, bars, heights: [shapes.offsetHeight, content.offsetHeight] };
    });
    const animations = jobs.flatMap(({ piece, content, shapes, bars, heights }, index) => {
      const delay = Math.min(index, 8) * 60 * quick;
      const size = { duration: 380 * quick, delay, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "both" } as const;
      return [
        ...bars.flatMap(({ bar, from, to }) =>
          to ? bar.animate({ width: [`${from.width}px`, `${to.width}px`], height: [`${from.height}px`, `${to.height}px`], flexShrink: [0, 0] }, size) : [],
        ),
        heights[0] === heights[1] ? [] : piece.animate({ height: heights.map((height) => `${height}px`) }, size),
        shapes.animate({ opacity: [1, 1, 0], offset: [0, 0.3, 1] }, { duration: 420 * quick, delay, fill: "both" }),
        content.animate({ opacity: [0, 0, 1], offset: [0, 0.3, 1] }, { duration: 420 * quick, delay, fill: "backwards" }),
      ].flat();
    });
    let stopped = false;
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (!stopped) setShowShapes(false);
    });
    return () => {
      stopped = true;
      animations.forEach((animation) => animation.cancel());
    };
  }, [loading]);

  return (
    <RevealContext value={{ loading, showShapes }}>
      <div ref={root} data-slot="skeleton-reveal" aria-busy={loading} className={cn("relative w-full", className)} {...props}>
        {children}
        <span role="status" className="sr-only">
          {loading && label}
        </span>
      </div>
    </RevealContext>
  );
}

/** The place and size of each line of text. */
function linesOf(content: HTMLElement) {
  const lines: DOMRect[] = [];
  const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    range.selectNodeContents(walker.currentNode);
    for (const { left, top, right, bottom } of range.getClientRects()) {
      const last = lines.at(-1);
      // Words in bold or a link are pieces of the same line.
      if (last && top < last.bottom - 2) lines[lines.length - 1] = new DOMRect(last.left, last.top, right - last.left, last.height);
      else lines.push(new DOMRect(left, top, right - left, bottom - top));
    }
  }
  return lines;
}

export interface SkeletonPieceProps extends ComponentProps<"div"> {
  /** The size and corners of the gray shape, such as "size-14 rounded-full". With lines, only the width. */
  shape?: string;
  /** For text: how many lines to expect. The gray lines are as high as the text with the same classes. */
  lines?: number;
}

/** One part of the content: a picture, a text, a button. */
export function SkeletonPiece({ shape, lines, className, children, ...props }: SkeletonPieceProps) {
  const { loading, showShapes } = use(RevealContext);
  return (
    <div data-slot="skeleton-piece" className={cn("relative min-w-0", className)} {...props}>
      {!loading && <div data-content="">{children}</div>}
      {showShapes && (
        <div data-shapes={lines ? "lines" : "block"} aria-hidden="true" className={cn(!loading && "pointer-events-none absolute inset-x-0 top-0")}>
          {lines ? <SkeletonText lines={lines} className={shape} /> : <Skeleton className={shape} />}
        </div>
      )}
    </div>
  );
}
