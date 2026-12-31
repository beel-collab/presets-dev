"use client";

import { Children, type ComponentProps, type CSSProperties, type KeyboardEvent, type PointerEvent, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

export interface CarouselProps extends ComponentProps<"section"> {
  /** What the slides are, such as "Customer stories". Screen readers say it. */
  label: string;
  /** Sets how wide a slide is, such as w-64. Leave room for a part of the next one, so people see that there is more. The slide at the start has data-current. */
  slideClassName?: string;
}

/** The scroll places where a slide sits at the start. The last few slides can share one, at the end. */
function measure(track: HTMLElement) {
  const end = track.scrollWidth - track.clientWidth;
  const first = (track.children[0] as HTMLElement | undefined)?.offsetLeft ?? 0;
  const places = [...track.children].map((slide) => Math.min((slide as HTMLElement).offsetLeft - first, end));
  return places.filter((place, index) => index === 0 || place - places[index - 1] > 1);
}

/** Where the scrolling is, counted in slides: 1.5 is halfway between the second and the third. */
function progressAt(stops: number[], left: number) {
  const after = stops.findIndex((stop) => stop > left + 0.5);
  if (after === 0) return 0;
  if (after < 0) return Math.max(stops.length - 1, 0);
  return after - 1 + (left - stops[after - 1]) / (stops[after] - stops[after - 1]);
}

const prefersLessMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Carousel({ label, slideClassName, className, children, ref, ...props }: CarouselProps) {
  const slides = Children.toArray(children);
  const root = useRef<HTMLElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  const track = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const drag = useRef<{ startX: number; startLeft: number; lastX: number; lastTime: number; speed: number; isMoving: boolean }>(undefined);
  const wasDragged = useRef(false);
  /** Where a button or key is taking us, so fast presses add up. */
  const heading = useRef<number>(undefined);
  // The server cannot measure, so at first every slide counts.
  const [count, setCount] = useState(slides.length);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    let stops = measure(element);

    function follow() {
      if (!element) return;
      const progress = progressAt(stops, element.scrollLeft);
      const part = progress % 1;
      root.current?.style.setProperty("--progress", `${progress}`);
      root.current?.style.setProperty("--stretch", `${1 + Math.min(part, 1 - part)}`);
      setIndex(Math.round(progress));
    }
    function update() {
      if (!element) return;
      stops = measure(element);
      setCount(stops.length);
      follow();
    }
    const arrive = () => {
      heading.current = undefined;
    };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    for (const slide of element.children) observer.observe(slide);
    element.addEventListener("scroll", follow, { passive: true });
    element.addEventListener("scrollend", arrive);
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", follow);
      element.removeEventListener("scrollend", arrive);
      cancelAnimationFrame(frame.current);
    };
  }, [slides.length]);

  function goTo(target: number) {
    const element = track.current;
    if (!element) return;
    stopGliding();
    const next = Math.min(Math.max(target, 0), count - 1);
    heading.current = next;
    element.scrollTo({ left: measure(element)[next], behavior: prefersLessMotion() ? "instant" : "smooth" });
  }
  const step = (by: number) => goTo((heading.current ?? index) + by);

  function stopGliding() {
    cancelAnimationFrame(frame.current);
    track.current?.style.removeProperty("scroll-snap-type");
  }

  /** Goes on with the speed of the hand and comes to rest at a slide. A damped spring, written out. */
  function glide(element: HTMLElement, speed: number) {
    const stops = measure(element);
    const start = element.scrollLeft;
    const from = progressAt(stops, start);
    let target = Math.round(progressAt(stops, start + speed * 240));
    // A clear throw always reaches the next slide.
    if (speed > 0.3) target = Math.max(target, Math.floor(from) + 1);
    if (speed < -0.3) target = Math.min(target, Math.ceil(from) - 1);
    const end = stops[Math.min(Math.max(target, 0), stops.length - 1)];
    if (prefersLessMotion()) {
      element.scrollLeft = end;
      return stopGliding();
    }
    const stiffness = 0.011;
    const distance = start - end;
    const push = speed + stiffness * distance;
    const startedAt = performance.now();
    function draw(now: number) {
      const time = Math.max(now - startedAt, 0);
      const rest = (distance + push * time) * Math.exp(-stiffness * time);
      element.scrollLeft = end + rest;
      if (time < 200 || Math.abs(rest) > 0.5) frame.current = requestAnimationFrame(draw);
      else {
        element.scrollLeft = end;
        stopGliding();
      }
    }
    frame.current = requestAnimationFrame(draw);
  }

  // Touch and trackpads scroll by themselves. This is only for dragging with a mouse.
  function press(event: PointerEvent<HTMLDivElement>) {
    wasDragged.current = false;
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    cancelAnimationFrame(frame.current);
    heading.current = undefined;
    drag.current = { startX: event.clientX, startLeft: event.currentTarget.scrollLeft, lastX: event.clientX, lastTime: event.timeStamp, speed: 0, isMoving: false };
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state) return;
    const element = event.currentTarget;
    const moved = event.clientX - state.startX;
    if (!state.isMoving) {
      if (Math.abs(moved) < 5) return;
      state.isMoving = wasDragged.current = true;
      element.setPointerCapture(event.pointerId);
      element.style.scrollSnapType = "none";
      getSelection()?.removeAllRanges();
    }
    element.scrollLeft = state.startLeft - moved;
    const time = event.timeStamp - state.lastTime;
    if (time > 0) {
      // Mostly the newest movement, a little of the ones before, so one shaky step does not decide.
      state.speed = 0.7 * ((state.lastX - event.clientX) / time) + 0.3 * state.speed;
      state.lastX = event.clientX;
      state.lastTime = event.timeStamp;
    }
  }
  function release(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    drag.current = undefined;
    if (!state) return;
    if (state.isMoving) glide(event.currentTarget, event.timeStamp - state.lastTime > 80 ? 0 : state.speed);
    else stopGliding();
  }

  function pressKey(event: KeyboardEvent) {
    // Keys inside a slide belong to what is in it.
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowRight") step(1);
    else if (event.key === "ArrowLeft") step(-1);
    else if (event.key === "Home") goTo(0);
    else if (event.key === "End") goTo(count - 1);
    else return;
    event.preventDefault();
  }

  return (
    <section ref={root} data-slot="carousel" aria-roledescription="carousel" aria-label={label} className={cn("relative w-full min-w-0 rounded-lg", className)} {...props}>
      <div
        ref={track}
        role="group"
        aria-label="Slides"
        tabIndex={0}
        onPointerDown={press}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
        onWheel={stopGliding}
        onKeyDown={pressKey}
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          // Letting go after a drag is not a click on what is under the pointer.
          if (!wasDragged.current) return;
          event.preventDefault();
          event.stopPropagation();
        }}
        className={cn(
          "relative flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain rounded-[inherit] outline-ring [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4",
          count > 1 && "cursor-grab select-none active:cursor-grabbing",
        )}
      >
        {slides.map((slide, position) => (
          <div
            key={position}
            role="group"
            aria-roledescription="slide"
            aria-label={`${position + 1} of ${slides.length}`}
            data-current={position === index || (index === count - 1 && position > index) || undefined}
            className={cn("w-[85%] shrink-0 snap-start", slideClassName)}
          >
            {slide}
          </div>
        ))}
      </div>
      <p role="status" className="sr-only">
        Slide {index + 1} of {slides.length}
      </p>
      {count > 1 && (
        <div className="mt-4 flex items-center justify-between gap-4">
          {count <= 8 ? <Dots count={count} index={index} goTo={goTo} /> : <Line count={count} />}
          <div className="flex gap-2">
            <Button variant="secondary" size="icon" aria-label="Previous slide" disabled={index === 0} focusableWhenDisabled onClick={() => step(-1)} className="rounded-full pointer-coarse:size-11">
              <Arrow path="m15 6-6 6 6 6" />
            </Button>
            <Button variant="secondary" size="icon" aria-label="Next slide" disabled={index === count - 1} focusableWhenDisabled onClick={() => step(1)} className="rounded-full pointer-coarse:size-11">
              <Arrow path="m9 6 6 6-6 6" />
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}

interface DotsProps {
  count: number;
  index: number;
  goTo: (index: number) => void;
}

/** The mark moves with the slides, also halfway, so it always shows where a drag is. */
function Dots({ count, index, goTo }: DotsProps) {
  return (
    <div className="relative -ml-1.5 flex">
      {Array.from({ length: count }, (_, position) => (
        <button
          key={position}
          type="button"
          aria-label={`Go to slide ${position + 1}`}
          aria-current={position === index || undefined}
          onClick={() => goTo(position)}
          className="group grid size-6 cursor-pointer place-items-center rounded-full outline-ring focus-visible:outline-2"
        >
          <span className="size-1.5 rounded-full bg-foreground/25 transition-colors group-hover:bg-foreground/50" />
        </button>
      ))}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.25 left-1.5 h-1.5 w-3 rounded-full bg-primary"
        style={{ translate: "calc(var(--progress, 0) * 1.5rem)", scale: "var(--stretch, 1) 1" } as CSSProperties}
      />
    </div>
  );
}

function Line({ count }: { count: number }) {
  return (
    <span aria-hidden="true" className="relative h-0.75 w-28 overflow-hidden rounded-full bg-foreground/15">
      <span className="absolute inset-0 origin-left rounded-full bg-primary" style={{ scale: `calc((var(--progress, 0) + 1) / ${count}) 1` }} />
    </span>
  );
}

function Arrow({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
