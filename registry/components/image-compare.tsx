"use client";

import { type ComponentProps, type PointerEvent, type ReactNode, type SyntheticEvent, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface ImageCompareProps extends Omit<ComponentProps<"div">, "children" | "defaultValue"> {
  /** The picture on the left, or on top. Usually an img. */
  before: ReactNode;
  /** The picture on the right, or below. It gives the whole piece its shape. */
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  /** How much of the first picture shows, from 0 to 100. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** "vertical" puts one picture above the other. */
  orientation?: "horizontal" | "vertical";
  /** What people compare. Screen readers say it as the name of the line. */
  label?: string;
}

type Side = "before" | "after";

const steps: Record<string, number> = { ArrowLeft: -5, ArrowUp: -5, ArrowRight: 5, ArrowDown: 5, PageUp: -20, PageDown: 20, Home: -100, End: 100 };

/** Two pictures of the same thing, one over the other, with a line between them that people move. */
export function ImageCompare({
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
  value: controlled,
  defaultValue = 50,
  onValueChange,
  orientation = "horizontal",
  label = "Before and after",
  className,
  ...props
}: ImageCompareProps) {
  const [own, setOwn] = useState(defaultValue);
  const [dragging, setDragging] = useState(false);
  const [failed, setFailed] = useState<Partial<Record<Side, boolean>>>({});
  const frame = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  // How far from the line the finger took hold, so the line does not jump under it.
  const grip = useRef<number>(undefined);
  // Where a finger came down on the picture. Undefined as soon as it is clear that it moves the line.
  const start = useRef<number>(undefined);
  const value = Math.min(Math.max(controlled ?? own, 0), 100);
  const upright = orientation === "vertical";
  const unit = upright ? "cqh" : "cqw";

  // A picture can fail before React is there to hear it.
  useEffect(() => {
    const broken = [...frame.current!.querySelectorAll("img")].filter((image) => image.complete && image.src && !image.naturalWidth);
    for (const image of broken) image.dispatchEvent(new Event("error"));
  }, []);

  function move(next: number) {
    const inside = Math.min(Math.max(next, 0), 100);
    if (inside === value) return;
    setOwn(inside);
    onValueChange?.(inside);
  }
  function placeOf(event: PointerEvent) {
    const box = frame.current!.getBoundingClientRect();
    return upright ? ((event.clientY - box.top) / box.height) * 100 : ((event.clientX - box.left) / box.width) * 100;
  }
  function press(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary) return;
    const onKnob = (event.target as Element).closest("[data-knob]");
    grip.current = onKnob ? placeOf(event) - value : 0;
    // A finger on the picture may only want to scroll the page.
    start.current = event.pointerType === "touch" && !onKnob ? event.clientX : undefined;
    if (start.current !== undefined) return;
    event.preventDefault();
    range.current?.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    if (!onKnob) move(placeOf(event));
  }
  function drag(event: PointerEvent<HTMLDivElement>) {
    if (grip.current === undefined) return;
    if (start.current !== undefined && (upright || Math.abs(event.clientX - start.current) < 8)) return;
    start.current = undefined;
    setDragging(true);
    move(placeOf(event) - grip.current);
  }
  function release(event: PointerEvent<HTMLDivElement>) {
    if (event.type === "pointerup" && start.current !== undefined) move(placeOf(event));
    grip.current = start.current = undefined;
    setDragging(false);
  }

  const glide = cn("transition-[clip-path,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", dragging && "transition-none");
  const along = (at: string) => ({ transform: upright ? `translateY(${at})` : `translateX(${at})` });
  const layer = (side: Side, name: string, picture: ReactNode) => (
    <div
      onErrorCapture={(event: SyntheticEvent) => event.target instanceof HTMLImageElement && setFailed((all) => ({ ...all, [side]: true }))}
      onLoadCapture={() => setFailed((all) => (all[side] ? { ...all, [side]: false } : all))}
      className={cn("bg-muted [&>img]:block [&>img]:size-full [&>img]:object-cover", side === "before" ? cn("absolute inset-0", glide) : "size-full min-h-40")}
      style={side === "before" ? { clipPath: upright ? `inset(0 0 ${100 - value}% 0)` : `inset(0 ${100 - value}% 0 0)` } : undefined}
    >
      {picture}
      {failed[side] && <p className="absolute inset-0 grid place-items-center bg-muted p-6 text-center text-pretty text-muted-foreground">This picture did not load.</p>}
      {name && (
        <span
          className={cn(
            "absolute max-w-[45%] truncate rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium text-foreground",
            side === "before" ? "top-3 left-3" : upright ? "bottom-3 left-3" : "top-3 right-3",
          )}
        >
          {name}
        </span>
      )}
    </div>
  );

  return (
    <div data-slot="image-compare" data-dragging={dragging || undefined} className={cn("group/compare relative w-full overflow-hidden rounded-xl text-sm", className)} {...props}>
      <div
        ref={frame}
        onPointerDown={press}
        onPointerMove={drag}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
        className={cn("relative size-full touch-pan-y select-none [&_img]:pointer-events-none", upright ? "cursor-ns-resize" : "cursor-ew-resize")}
      >
        {layer("after", afterLabel, after)}
        {layer("before", beforeLabel, before)}
        <div className="@container-size pointer-events-none absolute inset-0">
          {/* Light in both themes. A dark line gets lost on most photos. */}
          <span
            className={cn("absolute bg-background shadow-md dark:bg-foreground", glide, upright ? "inset-x-0 -top-px h-0.5" : "inset-y-0 -left-px w-0.5")}
            style={along(`${value}${unit}`)}
          />
          <input
            ref={range}
            type="range"
            min={0}
            max={100}
            step="any"
            value={value}
            aria-label={label}
            aria-orientation={orientation}
            aria-valuetext={`${Math.round(value)}% ${beforeLabel}, ${100 - Math.round(value)}% ${afterLabel}`}
            onChange={(event) => move(Number(event.target.value))}
            onKeyDown={(event) => {
              if (!(event.key in steps) || event.altKey || event.ctrlKey || event.metaKey) return;
              event.preventDefault();
              move(value + steps[event.key]);
            }}
            className="peer sr-only"
          />
          {/* The knob stays whole at both ends, while the line goes to the edge. */}
          <span
            data-knob=""
            className={cn(
              "pointer-events-auto absolute grid size-12 touch-none place-items-center rounded-full outline-ring",
              "peer-focus-visible:[&>span]:outline-2 peer-focus-visible:[&>span]:outline-offset-2",
              glide,
              upright ? "-top-6 left-[calc(50%-1.5rem)]" : "top-[calc(50%-1.5rem)] -left-6",
            )}
            style={along(`clamp(1.5rem, ${value}${unit}, 100${unit} - 1.5rem)`)}
          >
            {/* Smaller while it moves, to show more of the picture under it. */}
            <span className="grid size-10 place-items-center rounded-full bg-background text-foreground shadow-md outline-ring dark:bg-foreground dark:text-background transition-[scale] duration-200 group-data-dragging/compare:scale-70 motion-reduce:transition-none">
              <svg viewBox="0 0 24 24" className={cn("size-5", upright && "rotate-90")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
              </svg>
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
