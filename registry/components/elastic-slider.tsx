"use client";

import { Slider as BaseSlider } from "@base-ui/react/slider";
import { type KeyboardEvent, type PointerEvent, type ReactNode, useRef, useState } from "react";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export interface ElasticSliderProps extends Omit<BaseSlider.Root.Props<number>, "className" | "children" | "render" | "orientation" | "thumbAlignment"> {
  className?: string;
  /** The icon for the lowest value, such as a quiet speaker. */
  start?: ReactNode;
  /** The icon for the highest value, such as a loud speaker. */
  end?: ReactNode;
}

/** How far the bar can stretch, in pixels. */
const MOST = 14;
const up = ["ArrowRight", "ArrowUp", "PageUp", "End"];
const down = ["ArrowLeft", "ArrowDown", "PageDown", "Home"];
// Swings past the end once and rests.
const spring = "duration-500 ease-[linear(0,0.22_7%,0.72_18%,1.07_30%,1.13_38%,1.04_54%,0.98_66%,0.99_80%,1)] motion-reduce:transition-none";

/** A thick bar without a knob. Pulled past its end, it stretches a little and springs back. */
export function ElasticSlider({ start, end, className, min = 0, max = 100, value, defaultValue = min, onValueChange, "aria-label": label, ref, ...props }: ElasticSliderProps) {
  const [now, setInnerValue, root] = useFormValue<number, HTMLDivElement>(value, defaultValue, ref);
  // How far it is pulled past an end, in pixels. Below zero is the start.
  const [pull, setPull] = useState(0);
  const [width, setWidth] = useState(1);
  const [held, setHeld] = useState<"pressed" | "moving">();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const place = Math.min(Math.max((now - min) / (max - min || 1), 0), 1);

  function move(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    const past = event.clientX > box.right ? event.clientX - box.right : Math.min(event.clientX - box.left, 0);
    setWidth(box.width);
    // The further it goes, the harder it gets.
    setPull(Math.sign(past) * MOST * (1 - Math.exp(-Math.abs(past) / 80)));
    setHeld("moving");
  }
  function release() {
    setPull(0);
    setHeld(undefined);
  }
  /** A key that cannot go further gives a small push, so people feel the end. */
  function push(event: KeyboardEvent<HTMLDivElement>) {
    const side = up.includes(event.key) && now >= max ? 1 : down.includes(event.key) && now <= min ? -1 : 0;
    if (!side || props.disabled) return;
    clearTimeout(timer.current);
    setWidth(event.currentTarget.offsetWidth);
    setPull(side * 5);
    timer.current = setTimeout(() => setPull(0), 90);
  }

  const glide = cn("transition-transform motion-reduce:transform-none!", pull && held ? "transition-none" : spring);

  return (
    <BaseSlider.Root<number>
      ref={root}
      data-slot="elastic-slider"
      min={min}
      max={max}
      value={now}
      onValueChange={(next, details) => {
        setInnerValue(next);
        onValueChange?.(next, details);
      }}
      className={cn("group/elastic flex w-full min-w-0 items-center gap-3 text-muted-foreground data-disabled:opacity-50 [&_svg]:size-5 [&_svg]:shrink-0", className)}
      {...props}
    >
      {start && (
        <span aria-hidden="true" className={cn("shrink-0", glide)} style={{ transform: `translateX(${Math.min(pull, 0)}px)` }}>
          {start}
        </span>
      )}
      <BaseSlider.Control
        onPointerDown={() => setHeld("pressed")}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyDownCapture={push}
        className="flex h-8 min-w-0 flex-1 cursor-pointer touch-none items-center select-none data-disabled:cursor-not-allowed pointer-coarse:h-11"
      >
        <BaseSlider.Track className="h-7 w-full">
          <span
            className={cn("absolute inset-0 rounded-full outline-ring group-has-[input:focus-visible]/elastic:outline-2 group-has-[input:focus-visible]/elastic:outline-offset-1", glide)}
            style={{
              transformOrigin: pull < 0 ? "right" : "left",
              // Pulled longer, it gets thinner.
              transform: `scale(${1 + Math.abs(pull) / width}, ${1 - Math.abs(pull) / 50})`,
            }}
          >
            <span className={cn("absolute inset-0 bg-input transition-[clip-path] duration-200 ease-out motion-reduce:transition-none", held ? "[clip-path:inset(0_round_99px)]" : "[clip-path:inset(4px_0_round_99px)]")}>
              <span
                className={cn("absolute inset-0", held !== "moving" && "transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none")}
                style={{ transform: `translateX(${(place - 1) * 100}%)` }}
              >
                {/* As high as the part of the bar that shows, so its end is fully round. */}
                <span className={cn("absolute inset-x-0 rounded-full bg-primary transition-[inset] duration-200 ease-out motion-reduce:transition-none", held ? "inset-y-0" : "inset-y-1")} />
                {/* Something to hold on to. */}
                <span className="absolute inset-y-2 right-2 w-0.75 rounded-full bg-primary-foreground/80" />
              </span>
            </span>
          </span>
          <BaseSlider.Thumb getAriaLabel={label ? () => label : undefined} className="size-6" />
        </BaseSlider.Track>
      </BaseSlider.Control>
      {end && (
        <span aria-hidden="true" className={cn("shrink-0", glide)} style={{ transform: `translateX(${Math.max(pull, 0)}px)` }}>
          {end}
        </span>
      )}
    </BaseSlider.Root>
  );
}
