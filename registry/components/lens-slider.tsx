"use client";

import { Slider as BaseSlider } from "@base-ui/react/slider";
import { useCallback, useId, useState } from "react";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

type Range = readonly [low: number, high: number];

export interface LensSliderPoint {
  value: number;
  /** One or two words, such as "Middle". */
  label: string;
}

export interface LensSliderProps
  extends Omit<BaseSlider.Root.Props<Range>, "className" | "children" | "render" | "orientation" | "thumbAlignment" | "value" | "defaultValue" | "onValueChange" | "onValueCommitted"> {
  className?: string;
  /** What the scale measures, such as "Hourly rate". */
  label: string;
  value?: Range;
  defaultValue?: Range;
  /** Called on every change, also many times during a drag. */
  onValueChange?: (value: Range) => void;
  /** Called once, when people let go or press a key. Use it to search or save. */
  onValueCommitted?: (value: Range) => void;
  /** Places on the scale that help people choose, such as the middle of what others ask. */
  points?: LensSliderPoint[];
}

/** The space from one mark to the next, in pixels. */
const GAP = 7;
/** How far from a handle the marks still grow, in pixels. */
const REACH = 26;
const glide = "duration-150 ease-out motion-reduce:transition-none";

/** A range on a fine scale. The marks near a handle grow, and its value stands above it. */
export function LensSlider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  defaultValue = [min, max],
  onValueChange,
  onValueCommitted,
  points = [],
  format,
  locale = "en-US",
  className,
  ref: outerRef,
  ...props
}: LensSliderProps) {
  const id = useId();
  const [[low, high], setInnerValue, root] = useFormValue<Range, HTMLDivElement>(value, defaultValue, outerRef);
  const { width, ref } = useWidth();
  const at = (number: number) => (number - min) / (max - min || 1);
  const spots = [at(low), at(high)];
  const write = new Intl.NumberFormat(locale, format).format;
  // The ends say how far the scale goes, unless a point stands there.
  const ends = [min, max].filter((end) => points.every((point) => Math.abs(at(point.value) - at(end)) * width > 48));
  const count = Math.max(Math.round(width / GAP), 10);

  // Two values that would touch become one.
  const close = (spots[1] - spots[0]) * width < (write(low).length + write(high).length) * 4 + 24;
  const flags = close ? [{ at: (spots[0] + spots[1]) / 2, text: low === high ? write(low) : `${write(low)} – ${write(high)}` }] : [low, high].map((number, index) => ({ at: spots[index], text: write(number) }));

  return (
    <BaseSlider.Root<Range>
      ref={root}
      data-slot="lens-slider"
      aria-labelledby={`${id}-label`}
      value={[low, high]}
      onValueChange={(next) => {
        setInnerValue([next[0], next[1]]);
        onValueChange?.([next[0], next[1]]);
      }}
      onValueCommitted={(next) => onValueCommitted?.([next[0], next[1]])}
      min={min}
      max={max}
      step={step}
      format={format}
      locale={locale}
      thumbCollisionBehavior="swap"
      className={cn("w-full min-w-0 text-sm data-disabled:opacity-50", className)}
      {...props}
    >
      <span id={`${id}-label`} className="font-medium">
        {label}
      </span>
      <BaseSlider.Control className={cn("mt-3 w-full cursor-pointer touch-none pt-8 select-none data-disabled:cursor-not-allowed", points.length > 0 ? "pb-11" : "pb-5")}>
        <BaseSlider.Track
          ref={ref}
          className="@container h-11 w-full"
          render={(track, { dragging, activeThumbIndex }) => (
            <div {...track}>
              {Array.from({ length: count + 1 }, (_, index) => {
                const place = index / count;
                const near = spots.map((spot, thumb) => Math.exp(-((((place - spot) * width) / REACH) ** 2)) * (dragging && thumb === activeThumbIndex ? 1 : 0.7));
                return (
                  <span
                    key={index}
                    aria-hidden="true"
                    className={cn("absolute bottom-1 h-8 w-0.5 origin-bottom -translate-x-1/2 rounded-full transition-[scale,background-color]", glide, place >= spots[0] && place <= spots[1] ? "bg-primary" : "bg-input", spots.some((spot) => Math.abs(place - spot) * width < 3.5) && "opacity-0")}
                    style={{ left: `${place * 100}%`, scale: `1 ${0.3 + 0.7 * Math.max(...near)}` }}
                  />
                );
              })}
              {points.map((point) => (
                <span key={point.value} aria-hidden="true" className={cn("absolute top-full left-0 pt-2 text-xs whitespace-nowrap transition-colors", glide, point.value >= low && point.value <= high ? "text-foreground" : "text-muted-foreground")} style={{ transform: hold(at(point.value)) }}>
                  <span className="block text-center">{point.label}</span>
                  <span className="block text-center tabular-nums">{write(point.value)}</span>
                </span>
              ))}
              {ends.map((end) => (
                <span key={end} aria-hidden="true" className={cn("absolute top-full mt-2 text-xs text-muted-foreground tabular-nums", end === min ? "left-0" : "right-0")}>
                  {write(end)}
                </span>
              ))}
              {points.map((point) => (
                <span key={point.value} aria-hidden="true" className="absolute top-full size-1 -translate-x-1/2 rounded-full bg-current" style={{ left: `${at(point.value) * 100}%` }} />
              ))}
              {flags.map(({ at, text }, index) => (
                <span
                  key={index}
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-full left-0 mb-1 rounded-sm bg-primary px-2 py-1 text-xs font-medium whitespace-nowrap text-primary-foreground tabular-nums"
                  style={{ transform: hold(at) }}
                >
                  {text}
                </span>
              ))}
              {spots.map((_, index) => (
                <BaseSlider.Thumb
                  key={index}
                  index={index}
                  getAriaLabel={() => `${label}, ${index ? "highest" : "lowest"}`}
                  getAriaValueText={(text, now) => [text, points.find((point) => point.value === now)?.label].filter(Boolean).join(", ")}
                  className={cn(
                    "h-full w-6 cursor-grab data-disabled:cursor-not-allowed pointer-coarse:w-11",
                    "before:absolute before:-top-1 before:bottom-0 before:left-1/2 before:w-1 before:-translate-x-1/2 before:rounded-full before:bg-primary before:outline-ring",
                    "has-[input:focus-visible]:before:outline-2 has-[input:focus-visible]:before:outline-offset-2",
                    dragging && "cursor-grabbing",
                  )}
                />
              ))}
            </div>
          )}
        />
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}

/** Centers a text on a place of the scale, but never past its ends. */
const hold = (place: number) => `translateX(clamp(0px, ${place * 100}cqw - 50%, 100cqw - 100%))`;

/** The width in pixels. The server and the first drawing use a usual one. */
function useWidth() {
  const [width, setWidth] = useState(400);
  const ref = useCallback((element: HTMLElement | null) => {
    if (!element) return;
    const read = () => element.clientWidth && setWidth(element.clientWidth);
    read();
    const watch = new ResizeObserver(read);
    watch.observe(element);
    return () => watch.disconnect();
  }, []);
  return { width, ref };
}
