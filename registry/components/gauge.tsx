"use client";

import type { ComponentProps } from "react";
import { useTween } from "@/components/presets/chart-parts";
import { cn } from "@/lib/utils";

export interface GaugeZone {
  /** A word for this part of the range, such as "Good". */
  name: string;
  /** The last number in this zone. Leave it out in the last zone. */
  upTo?: number;
  /** Colors the zone. Without it, the gauge is blue. */
  tone?: "good" | "warning" | "bad";
}

export interface GaugeProps extends Omit<ComponentProps<"div">, "children"> {
  /** What is measured, such as "Disk space used". Screen readers say it. */
  label: string;
  /** Use null when there is no number yet. */
  value: number | null;
  min?: number;
  max?: number;
  /** A half circle, or a bar that needs less height. */
  variant?: "arc" | "bar";
  /** Named parts of the range, from low to high. */
  zones?: GaugeZone[];
  /** Marks the number to reach or to stay under. */
  target?: number;
  /** The word before the target number. */
  targetLabel?: string;
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

const looks = {
  good: { bar: "bg-success", arc: "stroke-success" },
  warning: { bar: "bg-warning", arc: "stroke-warning" },
  bad: { bar: "bg-destructive", arc: "stroke-destructive" },
  none: { bar: "bg-chart-1", arc: "stroke-chart-1" },
};

/** The half circle, drawn in a box of 100 by 100. */
const [radius, thick] = [44, 11];
const angle = (place: number) => place * 180 - 90;
function spot(place: number, away = radius) {
  const turn = (angle(place) * Math.PI) / 180;
  // Rounded, because servers and browsers do not agree on the last digits.
  return { x: (50 + Math.sin(turn) * away).toFixed(2), y: (50 - Math.cos(turn) * away).toFixed(2) };
}
function arc(from: number, to: number) {
  const [start, end] = [spot(from), spot(to)];
  return `M${start.x} ${start.y}A${radius} ${radius} 0 0 1 ${end.x} ${end.y}`;
}

const motion = "transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";

export function Gauge({ label, value, min = 0, max = 100, variant = "arc", zones, target, targetLabel = "Target", format, locale = "en-US", className, ...props }: GaugeProps) {
  const write = new Intl.NumberFormat(locale, format).format;
  /** Where a number is in the range, from 0 to 1. */
  const at = (number: number) => Math.min(Math.max((number - min) / (max - min || 1), 0), 1);
  const now = useTween({ value: at(value ?? min) }, 450).value;

  const parts = (zones?.length ? zones : [{ name: "" } as GaugeZone]).map((zone, index, all) => ({
    name: zone.name,
    look: looks[zone.tone ?? "none"],
    from: index ? at(all[index - 1].upTo ?? max) : 0,
    to: at(index === all.length - 1 ? max : (zone.upTo ?? max)),
    last: index === all.length - 1,
    upTo: zone.upTo,
  }));
  const current = value === null ? undefined : parts.find(({ upTo, last }) => last || value <= (upTo ?? max));
  const text = value === null ? "No number yet" : write(value);
  const goal = target === undefined ? undefined : `${targetLabel} ${write(target)}`;

  const meter = {
    role: "meter",
    "aria-label": label,
    "aria-valuemin": min,
    "aria-valuemax": max,
    "aria-valuenow": Math.min(Math.max(value ?? min, min), max),
    "aria-valuetext": [text, current?.name, goal].filter(Boolean).join(", "),
  };

  if (variant === "bar") {
    return (
      <div data-slot="gauge" {...meter} className={cn("w-full text-xs", className)} {...props}>
        <div dir="ltr" className="relative mb-3 [container-type:inline-size]">
          <span className={cn("block", value === null ? "text-sm text-muted-foreground" : "text-2xl leading-none font-semibold tracking-tight")}>{text}</span>
          {/* Above its mark, but never on the number or past the end. */}
          {goal && target !== undefined && (
            <span className={cn("absolute bottom-0 left-0 whitespace-nowrap text-muted-foreground tabular-nums", motion)} style={{ transform: `translateX(max(8rem, ${at(target) * 100}cqw - ${at(target) * 100}%))` }}>
              {goal}
            </span>
          )}
        </div>
        <div dir="ltr" className="relative h-3 [container-type:size]">
          <div className="absolute inset-0 flex gap-0.5 overflow-hidden rounded-full">
            {parts.map(({ from, to, look }, index) => (
              <span key={index} className={cn("opacity-20", look.bar)} style={{ flex: `${to - from} 1 0%` }} />
            ))}
          </div>
          {value !== null && (
            <div className="absolute inset-0 overflow-hidden rounded-full">
              <div className={cn("h-full rounded-full", current?.look.bar)} style={{ width: `${now * 100}%` }} />
            </div>
          )}
          {target !== undefined && (
            <span className={cn("absolute -inset-y-1 left-0 -ml-px w-0.5 rounded-full bg-foreground ring-2 ring-background", motion)} style={{ transform: `translateX(${at(target) * 100}cqw)` }} />
          )}
        </div>
        <div dir="ltr" className="mt-2 flex gap-0.5 text-muted-foreground">
          {zones?.length ? (
            parts.map((part, index) => (
              <span key={index} className={cn("min-w-0 truncate transition-colors", part.name === current?.name && "font-medium text-foreground")} style={{ flex: `${part.to - part.from} 1 0%` }}>
                {part.name}
              </span>
            ))
          ) : (
            <>
              <span>{write(min)}</span>
              <span className="ml-auto">{write(max)}</span>
            </>
          )}
        </div>
      </div>
    );
  }

  const mark = target === undefined ? undefined : at(target);
  return (
    <div data-slot="gauge" {...meter} className={cn("max-w-full text-xs", mark === undefined ? "w-56" : "w-76 px-10", mark !== undefined && mark > 0.25 && mark < 0.75 && "pt-8", className)} {...props}>
      <div className="relative aspect-2/1 [container-type:inline-size]">
        <div className="absolute inset-x-0 top-0 aspect-square">
          <svg viewBox="0 0 100 100" className="absolute inset-0 size-full fill-none" strokeWidth={thick} aria-hidden="true">
            <g className="opacity-20">
              {parts.map(({ from, to, look, last }, index) => (
                <g key={index} className={look.arc}>
                  <path d={arc(from + (index ? 0.006 : 0), to - (last ? 0 : 0.006))} />
                  {/* Round ends for the first and the last zone. */}
                  {[...(index ? [] : [0]), ...(last ? [1] : [])].map((end) => (
                    <path key={end} d={arc(end, end)} strokeLinecap="round" />
                  ))}
                </g>
              ))}
            </g>
            {value !== null && now > 0 && <path d={arc(0, now)} strokeLinecap="round" className={current?.look.arc} />}
          </svg>
          {mark !== undefined && (
            <>
              <span className={cn("absolute inset-y-0 left-1/2 -ml-px w-0.5", motion)} style={{ transform: `rotate(${angle(mark)}deg)` }}>
                <span className="absolute inset-x-0 -top-[2%] h-[15.5%] rounded-full bg-foreground ring-2 ring-background" />
              </span>
              <span
                dir="ltr"
                className="absolute text-center leading-4 whitespace-nowrap text-muted-foreground tabular-nums"
                style={{ left: `${spot(mark, 55).x}%`, top: `${spot(mark, 55).y}%`, transform: `translate(-${100 - Number(spot(mark, 50).x)}%, -${100 - Number(spot(mark, 50).y)}%)` }}
              >
                {targetLabel}
                <span className="block font-medium text-foreground">{write(target!)}</span>
              </span>
            </>
          )}
        </div>
        <div className="absolute inset-x-[16%] bottom-0 flex flex-col items-center gap-2 text-center">
          <span className={value === null ? "text-sm text-muted-foreground" : cn("leading-none font-semibold tracking-tight", text.length > 8 ? "text-[clamp(1rem,11cqw,1.75rem)]" : "text-[clamp(1.5rem,18cqw,2.75rem)]")}>{text}</span>
          {current?.name && <span className="max-w-full truncate text-sm leading-none font-medium">{current.name}</span>}
        </div>
      </div>
      {/* Each number stands under its end of the arc. */}
      <div dir="ltr" className="mt-[8%] flex justify-between text-muted-foreground tabular-nums *:flex *:w-[11%] *:justify-center">
        <span>{write(min)}</span>
        <span>{write(max)}</span>
      </div>
    </div>
  );
}
