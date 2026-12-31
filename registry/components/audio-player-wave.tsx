"use client";

import { type ComponentProps, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface AudioPlayerWaveProps extends Omit<ComponentProps<"div">, "children"> {
  /** How loud it is from start to end, from 0 to 1. Without it there is a row of dots. */
  peaks?: number[];
}

const bar = 3;
const step = 5;

/** The picture of a sound. The part up to the CSS variable --played, from 0 to 1, is in full color. */
export function AudioPlayerWave({ peaks, className, ...props }: AudioPlayerWaveProps) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 320, height: 40 });

  useLayoutEffect(() => {
    const element = box.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      if (element.clientWidth && element.clientHeight) setSize({ width: element.clientWidth, height: element.clientHeight });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const { width, height } = size;
  const count = Math.max(Math.floor((width + step - bar) / step), 1);
  // The bars fill the width to the last pixel.
  const gap = count > 1 ? (width - bar) / (count - 1) : 0;
  const lines = Array.from({ length: count }, (_, index) => {
    const from = Math.floor((index / count) * (peaks?.length ?? 0));
    const to = Math.max(Math.ceil(((index + 1) / count) * (peaks?.length ?? 0)), from + 1);
    const part = peaks?.slice(from, to) ?? [];
    // Between the loudest and the usual, so a narrow wave keeps its hills and valleys.
    const loud = part.length ? (Math.max(...part) + part.reduce((sum, value) => sum + value, 0) / part.length) / 2 : 0;
    const half = Math.max((Math.min(loud, 1) * (height - bar)) / 2, 0.01);
    const x = Math.round((bar / 2 + index * gap) * 100) / 100;
    return `M${x} ${(height / 2 - half).toFixed(1)}V${(height / 2 + half).toFixed(2)}`;
  }).join("");
  const picture = (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={cn("size-full origin-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", !peaks && "scale-y-50")}
      fill="none"
      stroke="currentColor"
      strokeWidth={bar}
      strokeLinecap="round"
    >
      <path d={lines} />
    </svg>
  );

  return (
    <div ref={box} aria-hidden="true" data-slot="audio-player-wave" className={cn("relative h-10 w-full", className)} {...props}>
      <div className="absolute inset-0 opacity-30">{picture}</div>
      <div className="absolute inset-0" style={{ clipPath: "inset(0 calc((1 - var(--played, 0)) * 100%) 0 0)" }}>
        {picture}
      </div>
    </div>
  );
}
