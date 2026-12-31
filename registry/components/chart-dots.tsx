"use client";

import { useRef } from "react";
import { useWhenSeen } from "@/components/presets/chart-parts";
import { cn } from "@/lib/utils";

export interface ChartDot {
  key: string;
  /** The color. */
  look: string;
  /** In milliseconds. */
  delay: number;
  duration: number;
  /** Where it goes. A dot can only be seen where a frame gives it an opacity. */
  frames: Keyframe[];
}

/** A number from 0 to 1 for each dot. They look mixed, and are the same on the server and in the browser. */
export const mix = (index: number, by = 0.618) => (index * by) % 1;

/** Small dots that move along a chart once when it comes into view, and again for every new run. */
export function ChartDots({ run, dots }: { run?: number; dots: ChartDot[] }) {
  const box = useRef<HTMLSpanElement>(null);
  useWhenSeen(box, run, () => {
    dots.forEach(({ frames, delay, duration }, index) => {
      const dot = box.current?.children[index];
      dot?.getAnimations().forEach((animation) => animation.cancel());
      dot?.animate(frames, { delay, duration });
    });
  });

  if (!run) return null;
  return (
    <span ref={box} data-chart-dots aria-hidden="true" className="pointer-events-none absolute inset-0">
      {dots.map(({ key, look }) => (
        <span key={key} className={cn("absolute size-1.5 -translate-1/2 rounded-full opacity-0", look)} />
      ))}
    </span>
  );
}
