"use client";

import { Slider as BaseSlider } from "@base-ui/react/slider";
import { type PointerEvent, type ReactNode, useRef, useState } from "react";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export interface SliderMark {
  value: number;
  /** Shown under the mark. Screen readers say it instead of the number. */
  label?: string;
}

export interface SliderProps<Value extends number | readonly number[]>
  extends Omit<BaseSlider.Root.Props<Value>, "className" | "children" | "render" | "orientation" | "thumbAlignment"> {
  className?: string;
  /** Small stops on the track. `true` puts one at every step. */
  marks?: boolean | SliderMark[];
  /** What the bubble above the knob says while it moves. false hides it. */
  valueLabel?: boolean | ((value: number) => ReactNode);
  /** The names of the two ends of a range. */
  thumbLabels?: readonly string[];
}

// Half the knob. The knob stays inside the track at both ends.
const EDGE = 9;
// Steps closer together than this, in pixels, are too small to feel.
const SMALLEST_STOP = 10;

export function Slider<Value extends number | readonly number[]>({
  className,
  marks = false,
  valueLabel = true,
  thumbLabels = ["Lowest", "Highest"],
  "aria-label": ariaLabel,
  min = 0,
  max = 100,
  step = 1,
  format,
  locale = "en-US",
  value: controlled,
  defaultValue,
  onValueChange,
  ref,
  ...props
}: SliderProps<Value>) {
  const [value, setValue, root] = useFormValue<Value | number, HTMLDivElement>(controlled, defaultValue ?? min, ref);
  // Where the finger holds the knob, from 0 to 1. The value itself is always on a step.
  const [finger, setFinger] = useState<{ at: number; step: number }>();
  const grip = useRef(0);

  const span = max - min || 1;
  // More than a hundred stops would be a gray line, so then some steps go without.
  const apart = step * Math.ceil(span / step / 100);
  const all = marks === true ? Array.from({ length: Math.floor(span / apart) + 1 }, (_, index) => ({ value: min + index * apart })) : marks || [];
  const stops: SliderMark[] = all.filter(({ value }) => value >= min && value <= max);
  const hasLabels = stops.some(({ label }) => label);
  const write = new Intl.NumberFormat(locale, format).format;

  function press(event: PointerEvent<HTMLDivElement>) {
    const knob = (event.target as Element).closest("[data-slot=slider-thumb]")?.getBoundingClientRect();
    grip.current = knob ? event.clientX - knob.left - knob.width / 2 : 0;
    setFinger(undefined);
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    const width = box.width - EDGE * 2;
    const at = (event.clientX - grip.current - box.left - EDGE) / width;
    const size = step / span;
    setFinger({ at: Math.min(Math.max(at, 0), 1), step: size * width < SMALLEST_STOP ? 0 : size });
  }
  /** Near a stop the knob holds on to it, and halfway to the next one it lets go. */
  function place(value: number, held: boolean) {
    const rest = Math.min(Math.max((value - min) / span, 0), 1);
    if (!held || !finger?.step) return rest;
    const away = (finger.at - rest) / finger.step;
    return Math.abs(away) > 0.501 ? rest : rest + Math.sign(away) * Math.abs(away * 2) ** 2.5 * 0.5 * finger.step;
  }

  return (
    <BaseSlider.Root<Value>
      ref={root}
      data-slot="slider"
      value={value as Value}
      onValueChange={(next, details) => {
        onValueChange?.(next, details);
        if (!details.isCanceled) setValue(next as Value);
      }}
      min={min}
      max={max}
      step={step}
      // Page Up and Page Down stay on a step.
      largeStep={Math.max(Math.round(span / 10 / step), 1) * step}
      format={format}
      locale={locale}
      thumbCollisionBehavior="swap"
      className={cn("w-full min-w-0", className)}
      {...props}
    >
      <BaseSlider.Control
        onPointerDown={press}
        onPointerMove={move}
        style={{ paddingInline: EDGE }}
        className={cn(
          "group/slider flex w-full cursor-pointer touch-none pt-2 select-none data-disabled:cursor-not-allowed data-disabled:opacity-50 pointer-coarse:pt-4",
          hasLabels ? "pb-6" : "pb-2 pointer-coarse:pb-4",
        )}
      >
        <BaseSlider.Track
          className="@container h-1.5 w-full"
          render={(track, { values, dragging, activeThumbIndex }) => {
            const spots = values.map((value, index) => place(value, dragging && index === activeThumbIndex));
            const range = values.length > 1;
            const start = range ? Math.min(...spots) : 0;
            const end = Math.max(...spots);
            // The knob glides to a press or a key, and stays on the finger while it is held.
            const glide = cn(
              "transition-[transform,clip-path] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
              dragging && finger && "transition-none",
            );
            const inside = (value: number) => value <= Math.max(...values) && (!range || value >= Math.min(...values));
            return (
              <div {...track}>
                <span className="absolute inset-y-0 rounded-full bg-input" style={{ insetInline: -EDGE }} />
                <span
                  className={cn("absolute inset-y-0 bg-primary", glide)}
                  style={{
                    insetInline: -EDGE,
                    clipPath: `inset(0 calc((100% - ${EDGE * 2}px) * ${1 - end} + ${EDGE}px) 0 calc((100% - ${EDGE * 2}px) * ${start} + ${range ? EDGE : 0}px) round 99px)`,
                  }}
                />
                {stops.map(({ value, label }) => (
                  <span key={value} aria-hidden="true" className="absolute inset-y-0 w-0" style={{ left: `${((value - min) / span) * 100}%` }}>
                    <span
                      className={cn(
                        "absolute top-1/2 size-1 -translate-1/2 rounded-full transition-colors duration-150 motion-reduce:transition-none",
                        inside(value) ? "bg-primary-foreground/60" : "bg-foreground/40",
                      )}
                    />
                    {label && (
                      <span
                        className={cn(
                          "absolute top-4 text-xs whitespace-nowrap transition-colors duration-150 motion-reduce:transition-none",
                          value === min ? "-left-2" : value === max ? "-right-2" : "-translate-x-1/2",
                          values.includes(value) ? "text-foreground" : "text-muted-foreground",
                        )}
                      >
                        {label}
                      </span>
                    )}
                  </span>
                ))}
                {values.map((value, index) => (
                  <span key={index} className="group/thumb pointer-events-none absolute inset-0">
                    <BaseSlider.Thumb
                      index={index}
                      data-slot="slider-thumb"
                      className="pointer-events-auto size-6 cursor-grab group-data-disabled/slider:cursor-not-allowed group-data-dragging/slider:cursor-grabbing pointer-coarse:size-11"
                      getAriaLabel={range ? () => thumbLabels[index] : ariaLabel ? () => ariaLabel : undefined}
                      getAriaValueText={(text, now) => stops.find((stop) => stop.value === now)?.label ?? text}
                    />
                    <span className={cn("absolute inset-y-0 left-0 w-0", glide)} style={{ transform: `translateX(${spots[index] * 100}cqw)` }}>
                      <span
                        className={cn(
                          "absolute top-1/2 left-0 size-4.5 -translate-1/2 rounded-full border-5 border-primary bg-card outline-ring transition-[scale] duration-150 motion-reduce:transition-none",
                          "group-has-[input:focus-visible]/thumb:outline-2 group-has-[input:focus-visible]/thumb:outline-offset-2",
                          dragging && index === activeThumbIndex && "scale-115",
                        )}
                      />
                      {valueLabel && (
                        // Centered above the knob, but never past the ends of the track.
                        <span
                          aria-hidden="true"
                          className="absolute bottom-4 left-0"
                          style={{ transform: `translateX(max(${spots[index] * -100}cqw - ${EDGE}px, min(-50%, ${100 - spots[index] * 100}cqw + ${EDGE}px - 100%)))` }}
                        >
                          <span
                            className={cn(
                              "block origin-bottom translate-y-1 scale-90 rounded-sm bg-primary px-2 py-1 text-xs font-medium whitespace-nowrap text-primary-foreground tabular-nums opacity-0",
                              "transition-[opacity,scale,translate] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                              "group-has-[input:focus-visible]/thumb:translate-y-0 group-has-[input:focus-visible]/thumb:scale-100 group-has-[input:focus-visible]/thumb:opacity-100",
                              dragging && index === activeThumbIndex && "translate-y-0 scale-100 opacity-100",
                            )}
                          >
                            {typeof valueLabel === "function" ? valueLabel(value) : (stops.find((stop) => stop.value === value)?.label ?? write(value))}
                          </span>
                        </span>
                      )}
                    </span>
                  </span>
                ))}
              </div>
            );
          }}
        />
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}
