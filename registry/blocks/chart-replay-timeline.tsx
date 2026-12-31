"use client";

import type { ReplayMoment } from "@/components/presets/chart-replay-story";
import { cn } from "@/lib/utils";

export const strokes = ["stroke-chart-1", "stroke-chart-2", "stroke-chart-3", "stroke-chart-4", "stroke-chart-5", "stroke-chart-6"];

interface TimelineProps {
  /** The numbers of the followed series. */
  values: (number | null)[];
  moments: ReplayMoment[];
  turns: { at: number; isUp: boolean }[];
  /** Can be between two moments. */
  at: number;
  moment: number;
  isRunning: boolean;
  color: number;
  /** What screen readers say for the moment. */
  text: string;
  onMove: (moment: number) => void;
}

/** The slider and the line of the followed series in one: people drag along the line to go to a moment. */
export function Timeline({ values, moments, turns, at, moment, isRunning, color, text, onMove }: TimelineProps) {
  const last = Math.max(moments.length - 1, 1);
  const largest = Math.max(...values.map((value) => value ?? 0)) || 1;
  const x = (index: number) => (index / last) * 100;
  const y = (value: number) => 100 - (value / largest) * 100;
  const path = values.map((value, index) => (value === null ? "" : `${typeof values[index - 1] === "number" ? "L" : "M"}${x(index)} ${y(value)}`)).join("");
  const [from, to] = [values[Math.floor(at)], values[Math.ceil(at)]];
  const height = typeof from === "number" && typeof to === "number" ? from + (to - from) * (at % 1) : null;
  const glide = cn("transition-[translate,clip-path] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", isRunning && "transition-none");
  // Long lists of moments only name some of them.
  const every = Math.ceil(moments.length / 12);
  // Short words such as "Jan" also work as one letter, so on a phone every moment keeps its name.
  const hasLetters = every === 1 && moments.every(({ short }) => /^\p{L}{1,3}$/u.test(short));

  return (
    <div className="relative rounded-lg bg-muted px-3 pt-4 pb-2 outline-ring has-focus-visible:outline-2">
      <div aria-hidden="true">
        <div className="@container relative h-14">
          {[false, true].map((isPlayed) => (
            <svg
              key={String(isPlayed)}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className={cn("absolute inset-0 size-full overflow-visible", isPlayed ? glide : "opacity-35")}
              style={isPlayed ? { clipPath: `inset(-0.5rem ${100 - x(at)}% -0.5rem -0.5rem)` } : undefined}
            >
              <path d={path} fill="none" strokeWidth={isPlayed ? 2.5 : 2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className={strokes[color % strokes.length]} />
            </svg>
          ))}
          <div className={cn("absolute inset-y-0 left-0 w-0", glide)} style={{ translate: `${x(at)}cqw` }}>
            <span className="absolute -inset-y-2 -left-px w-0.5 rounded-full bg-foreground" />
            {height !== null && <span className={cn("absolute size-3.5 -translate-1/2 rounded-full border-[3px] border-muted bg-foreground transition-[top] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", isRunning && "transition-none")} style={{ top: `${y(height)}%` }} />}
          </div>
        </div>
        <div className="relative mt-3 h-3">
          {turns.map((turn) => (
            <svg key={turn.at} viewBox="0 0 10 10" className={cn("absolute top-0.5 size-2 -translate-x-1/2", turn.at > moment ? "fill-muted-foreground/50" : "fill-foreground")} style={{ left: `${x(turn.at)}%` }}>
              <path d={turn.isUp ? "M5 1 9.5 9h-9z" : "M5 9 .5 1h9z"} />
            </svg>
          ))}
        </div>
        <div className="relative h-5 text-xs leading-5">
          {moments.map(({ short }, index) => {
            const isNow = index === moment;
            if (index % every && !isNow) return null;
            return (
              <span
                key={index}
                className={cn(
                  "absolute -translate-x-1/2 whitespace-nowrap",
                  // The first and the last name stay inside.
                  index === 0 && (hasLetters ? "@lg:-ml-1.5 @lg:translate-x-0" : "-ml-1.5 translate-x-0"),
                  index === moments.length - 1 && (hasLetters ? "@lg:ml-1.5 @lg:-translate-x-full" : "ml-1.5 -translate-x-full"),
                  isNow ? cn("z-1 font-semibold", !hasLetters && "bg-muted px-0.5") : "text-muted-foreground",
                  !hasLetters && !isNow && (index / every) % 3 !== 0 && "@max-lg:hidden",
                  !isNow && Math.abs(index - moment) < every && "hidden",
                  !hasLetters && !isNow && Math.abs(index - moment) < every * 2 && "@max-lg:hidden",
                )}
                style={{ left: `${x(index)}%` }}
              >
                {hasLetters ? (
                  <>
                    {short.slice(0, 1)}
                    <span className="@max-lg:hidden">{short.slice(1)}</span>
                  </>
                ) : (
                  short
                )}
              </span>
            );
          })}
        </div>
      </div>
      <input
        type="range"
        aria-label="Moment"
        aria-valuetext={text}
        min={0}
        max={moments.length - 1}
        value={moment}
        onChange={(event) => onMove(Number(event.target.value))}
        // The invisible knob is as wide as the space at both sides, so its middle is always on the line.
        className="absolute inset-0 size-full cursor-ew-resize touch-pan-y appearance-none opacity-0 [&::-moz-range-thumb]:h-24 [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:border-0 [&::-webkit-slider-thumb]:h-24 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:appearance-none"
      />
    </div>
  );
}
