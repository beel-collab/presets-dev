"use client";

import { Slider } from "@base-ui/react/slider";
import { type PointerEvent, type ReactNode, useRef } from "react";
import { cn } from "@/lib/utils";

export type View = [from: number, to: number];

interface ChartWindowProps {
  /** The highest place. The first one is 0. */
  max: number;
  view: View;
  /** Where the window is drawn, when that is not exactly its view, such as at the edges of the bars behind it. */
  drawn?: View;
  /** held is true while people drag the window itself, which has to follow the finger. The places then have parts of a step. */
  onViewChange: (view: View, held: boolean) => void;
  /** People let go, or pressed a key. */
  onViewDone?: (view: View) => void;
  /** The fewest steps between the two ends. */
  smallest: number;
  /** The window moves to a new view in a short time. Turn it off while people drag. */
  glide?: boolean;
  /** What screen readers say for each end and its place. */
  names?: [first: string, last: string];
  read: (place: number, end: number) => string;
  /** The drawing behind the window. */
  children: ReactNode;
  /** Set the height here. */
  className?: string;
  /** Such as another place for the two ends, when they would cover the drawing. */
  thumbClassName?: string;
  "data-slot"?: string;
}

/** A window over a drawing. Its ends are the two thumbs of a slider, and the part between them can be dragged. */
export function ChartWindow({ max, view, drawn = view, onViewChange, onViewDone, smallest, glide = false, names = ["First moment to show", "Last moment to show"], read, children, className, thumbClassName, ...props }: ChartWindowProps) {
  const root = useRef<HTMLDivElement>(null);
  const [left, right] = drawn.map((place) => (place / max) * 100);

  function drag(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    // The slider would move its nearest end to this place.
    event.stopPropagation();
    const target = event.currentTarget;
    const perPixel = max / root.current!.getBoundingClientRect().width;
    const [start, width] = [event.clientX, view[1] - view[0]];
    let from = view[0];
    target.setPointerCapture(event.pointerId);

    const move = (next: globalThis.PointerEvent) => {
      from = Math.min(Math.max(view[0] + (next.clientX - start) * perPixel, 0), max - width);
      onViewChange([from, from + width], true);
    };
    const stop = () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("lostpointercapture", stop);
      const end: View = [Math.round(from), Math.round(from) + width];
      onViewChange(end, false);
      onViewDone?.(end);
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("lostpointercapture", stop);
  }

  return (
    <Slider.Root
      data-slot="chart-window"
      ref={root}
      min={0}
      max={max}
      step={1}
      largeStep={Math.max(Math.round(max / 10), 1)}
      minStepsBetweenValues={smallest}
      thumbCollisionBehavior="none"
      value={view.map(Math.round)}
      onValueChange={(value) => onViewChange(value as unknown as View, false)}
      onValueCommitted={(value) => onViewDone?.(value as unknown as View)}
      className="min-w-0 flex-1"
      {...props}
    >
      <Slider.Control className={cn("relative h-10 cursor-pointer touch-pan-y rounded-(--radius-button) select-none", className)}>
        <Slider.Track className="size-full">
          <span className="absolute inset-0 overflow-hidden rounded-md">{children}</span>
          <div
            onPointerDown={drag}
            className={cn("absolute inset-y-0 cursor-grab touch-none rounded-md border border-foreground/30 active:cursor-grabbing", glide && "transition-[left,width] duration-250 ease-out motion-reduce:transition-none")}
            style={{ left: `${left}%`, width: `${right - left}%` }}
          />
          {names.map((name, index) => (
            <Slider.Thumb
              key={name}
              index={index}
              style={{ insetInlineStart: `${index ? right : left}%` }}
              getAriaLabel={() => name}
              getAriaValueText={(_, value) => read(value, index)}
              className={cn(
                "relative h-6 w-2 cursor-ew-resize touch-none rounded-full bg-foreground ring-2 ring-background outline-ring after:absolute after:-inset-x-3 after:-inset-y-2 hover:scale-y-110 has-focus-visible:outline-2 has-focus-visible:outline-offset-3 motion-reduce:transition-none",
                glide ? "transition-[inset-inline-start,transform] duration-250 ease-out" : "transition-transform",
                thumbClassName,
              )}
            />
          ))}
        </Slider.Track>
      </Slider.Control>
    </Slider.Root>
  );
}
