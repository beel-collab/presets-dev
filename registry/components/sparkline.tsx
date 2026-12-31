"use client";

import type { ComponentProps } from "react";
import { useTween } from "@/components/presets/chart-parts";
import { cn } from "@/lib/utils";

export interface SparklineProps extends Omit<ComponentProps<"span">, "children"> {
  /** The numbers, oldest first. Use null when there is no number. The line stops there. */
  values: (number | null)[];
  /** What the numbers are, such as "Response time". Leave it out when the text beside it says enough. */
  label?: string;
  variant?: "line" | "bars";
  /** Marks the newest number. The dot is red when the number is outside the normal range. */
  last?: boolean;
  /** Marks the lowest and the highest number. */
  extremes?: boolean;
  /** The normal range. It shows as a quiet band behind the numbers. */
  normal?: [low: number, high: number];
  /** How to write the numbers for screen readers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

const isNumber = (value: number | null): value is number => typeof value === "number" && Number.isFinite(value);

export function Sparkline({ values, label, variant = "line", last = false, extremes = false, normal, format, locale = "en-US", className, ...props }: SparklineProps) {
  const numbers = values.filter(isNumber);
  const bars = variant === "bars";
  const all = [...numbers, ...(normal ?? [])];
  // Bars start at zero. A line may use the whole height, because it shows the shape and not the size.
  const zero = bars || all.length === 0 ? [0] : [];
  const target: Record<string, number> = { low: Math.min(...all, ...zero), high: Math.max(...all, ...zero) };
  values.forEach((value, index) => isNumber(value) && (target[index] = value));
  const now = useTween(target);
  const flat = target.high === target.low;
  const y = (number: number) => (now.high === now.low ? 50 : 100 - ((number - now.low) / (now.high - now.low)) * 100);
  const x = (index: number) => (values.length === 1 ? 50 : (index / (values.length - 1)) * 100);

  const newest = values.findLastIndex(isNumber);
  const lowest = values.indexOf(Math.min(...numbers));
  const highest = values.indexOf(Math.max(...numbers));
  const unusual = normal && newest >= 0 && (values[newest]! < normal[0] || values[newest]! > normal[1]);
  const write = new Intl.NumberFormat(locale, format).format;
  const text = numbers.length ? `${label}: now ${write(values[newest]!)}, lowest ${write(values[lowest]!)}, highest ${write(values[highest]!)}` : `${label}: no numbers yet`;

  const lines: string[][] = [[]];
  values.forEach((value, index) => {
    if (isNumber(value)) lines[lines.length - 1].push(`${x(index)},${y(now[index])}`);
    else if (lines[lines.length - 1].length) lines.push([]);
  });
  const dot = (index: number, look: string) =>
    index >= 0 && <span className={cn("absolute size-1.5 -translate-1/2 rounded-full", look)} style={{ left: `${x(index)}%`, top: `${y(now[index])}%` }} />;

  return (
    <span
      data-slot="sparkline"
      role={label ? "img" : undefined}
      aria-label={label ? text : undefined}
      aria-hidden={label ? undefined : true}
      // The space around it is for the dots, which are larger than the line.
      className={cn("inline-flex h-6 w-20 shrink-0 p-[3px] align-middle text-chart-1", className)}
      {...props}
    >
      <span className={cn("relative flex size-full", values.length <= 24 && "gap-px")}>
        {normal && numbers.length > 0 && <span className="absolute -inset-x-[3px] rounded-[3px] bg-current/15" style={{ top: `${y(normal[1])}%`, bottom: `${100 - y(normal[0])}%` }} />}
        {bars ? (
          values.map((value, index) => {
            const strong = (last && index === newest) || (extremes && (index === lowest || index === highest)) || (!last && !extremes);
            const [from, to] = isNumber(value) ? [y(Math.max(now[index], 0)), y(Math.min(now[index], 0))] : [100, 100];
            return (
              <span key={index} className="relative min-w-0 flex-1">
                {isNumber(value) && <span className={cn("absolute inset-x-0 min-h-px rounded-[1.5px]", strong ? "bg-current" : "bg-current/35")} style={{ top: `${from}%`, height: `${to - from}%` }} />}
              </span>
            );
          })
        ) : (
          <>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" fill="none">
              {lines
                .filter((points) => points.length)
                .map((points) => (
                  <polyline
                    key={points[0]}
                    points={points.length === 1 ? `${points[0]} ${points[0]}` : points.join(" ")}
                    strokeWidth={points.length === 1 ? 4 : 2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                    className="stroke-current"
                  />
                ))}
            </svg>
            {extremes && !flat && dot(lowest, "border-[1.5px] border-current bg-background")}
            {extremes && !flat && dot(highest, "border-[1.5px] border-current bg-background")}
            {last && dot(newest, unusual ? "bg-destructive" : "bg-current")}
          </>
        )}
      </span>
    </span>
  );
}
