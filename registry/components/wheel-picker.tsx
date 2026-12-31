"use client";

import { type ComponentProps, type KeyboardEvent, type PointerEvent, useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Holds one or more wheels side by side, with one bar behind what is chosen. */
export function WheelPicker({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div role="group" data-slot="wheel-picker" className={cn("relative isolate flex w-full justify-center text-lg max-[22rem]:text-base sm:gap-1", className)} {...props}>
      <div aria-hidden="true" className="absolute inset-x-0 top-1/2 -z-10 h-10 -translate-y-1/2 rounded-lg bg-secondary" />
      {children}
    </div>
  );
}

export interface WheelOption<Value extends string | number> {
  value: Value;
  /** A short text. What people type is compared with its beginning. */
  label: string;
}

export interface WheelProps<Value extends string | number> extends Omit<ComponentProps<"div">, "onChange" | "children"> {
  /** What people choose with it, such as "Hour". Screen readers say it. */
  label: string;
  options: readonly (Value | WheelOption<Value>)[];
  value: Value;
  /** Called when the wheel stands still on another option. */
  onValueChange: (value: Value) => void;
  /** The form gets the choice under this name. */
  name?: string;
}

// Each option turns away as it leaves the middle. The browser ties this to the real scroll, so it needs no script.
const css = `
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    [data-slot=wheel] > [role=option] { animation: wheel-turn linear both; animation-timeline: view(); }
  }
}
@keyframes wheel-turn {
  from { transform: perspective(20rem) rotateX(-65deg) scale(0.9) }
  50% { transform: perspective(20rem) rotateX(0deg) }
  to { transform: perspective(20rem) rotateX(65deg) scale(0.9) }
}`;

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** One list that scrolls and stops on an option. */
export function Wheel<Value extends string | number>({ label, options, value, onValueChange, name, className, ...props }: WheelProps<Value>) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const items = options.map((option) => (typeof option === "object" ? option : { value: option, label: String(option) }));
  const index = Math.max(
    items.findIndex((item) => item.value === value),
    0,
  );
  // The option in the middle while the wheel moves. The value follows when it stands still.
  const [passing, setPassing] = useState<number>();
  const shown = Math.min(passing ?? index, items.length - 1);
  const typed = useRef({ text: "", at: 0 });
  const drag = useRef<{ y: number; top: number; moved: boolean }>(undefined);
  const wasPlaced = useRef(false);

  const rowHeight = () => (box.current?.lastElementChild as HTMLElement | null)?.offsetHeight || 40;
  const middle = () => Math.min(Math.max(Math.round((box.current?.scrollTop ?? 0) / rowHeight()), 0), items.length - 1);

  function turnTo(next: number, smooth = true) {
    const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.current?.scrollTo({ top: next * rowHeight(), behavior: smooth && !isCalm ? "smooth" : "instant" });
  }

  function choose(next: number) {
    const item = items[Math.min(Math.max(next, 0), items.length - 1)];
    if (item && item.value !== value) onValueChange(item.value);
  }

  // The value came from outside, from a key or with other options: the wheel goes there.
  useBrowserLayoutEffect(() => {
    if (middle() !== index || !wasPlaced.current) turnTo(index, wasPlaced.current);
    wasPlaced.current = true;
  }, [index, items.length]);

  const stop = useEffectEvent(() => {
    if (drag.current) return;
    setPassing(undefined);
    choose(middle());
  });
  const place = useEffectEvent(() => turnTo(index, false));

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    let timer: ReturnType<typeof setTimeout>;
    // Older browsers do not say when scrolling ends.
    const hasEnd = "onscrollend" in window;
    const wait = () => {
      clearTimeout(timer);
      timer = setTimeout(stop, 140);
    };
    element.addEventListener(hasEnd ? "scrollend" : "scroll", hasEnd ? stop : wait);
    // In a closed drawer it has no height yet, and cannot scroll to the value.
    const observer = new ResizeObserver(place);
    observer.observe(element);
    return () => {
      clearTimeout(timer);
      element.removeEventListener(hasEnd ? "scrollend" : "scroll", hasEnd ? stop : wait);
      observer.disconnect();
    };
  }, []);

  function press(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const next = { ArrowUp: index - 1, ArrowDown: index + 1, PageUp: index - 5, PageDown: index + 5, Home: 0, End: items.length - 1 }[event.key];
    if (next !== undefined) {
      event.preventDefault();
      choose(next);
    } else if (event.key.length === 1 && event.key !== " ") {
      const { text, at } = typed.current;
      const isMore = event.timeStamp - at < 900;
      // "1" and then "2" is 12. After a pause, or when nothing fits, it starts over.
      const find = (start: string) => items.findIndex((item) => item.label.toLowerCase().startsWith(start));
      const longer = (isMore ? text : "") + event.key.toLowerCase();
      const start = find(longer) >= 0 ? longer : event.key.toLowerCase();
      typed.current = { text: start, at: event.timeStamp };
      if (find(start) >= 0) choose(find(start));
    }
  }

  /** A finger scrolls by itself. This lets a mouse pull the wheel too. */
  function pull(event: PointerEvent<HTMLDivElement>) {
    const element = event.currentTarget;
    if (event.type === "pointerdown") {
      if (event.pointerType === "mouse" && event.button === 0) drag.current = { y: event.clientY, top: element.scrollTop, moved: false };
      return;
    }
    const state = drag.current;
    if (!state) return;
    if (event.type === "pointermove") {
      if (!state.moved && Math.abs(event.clientY - state.y) < 4) return;
      if (!state.moved) element.setPointerCapture(event.pointerId);
      state.moved = true;
      element.style.scrollSnapType = "none";
      element.scrollTop = state.top + state.y - event.clientY;
      return;
    }
    drag.current = undefined;
    element.style.scrollSnapType = "";
    if (!state.moved) return;
    const next = middle();
    turnTo(next);
    choose(next);
  }

  return (
    <div data-slot="wheel-box" className={cn("relative", className)}>
      <style href="wheel-picker" precedence="default">
        {css}
      </style>
      <div
        ref={box}
        role="listbox"
        tabIndex={0}
        aria-label={label}
        aria-activedescendant={`${id}${index}`}
        data-slot="wheel"
        // In a drawer, pulling the wheel down must not close it.
        data-base-ui-swipe-ignore=""
        onScroll={() => middle() !== shown && setPassing(middle())}
        onKeyDown={press}
        onPointerDown={pull}
        onPointerMove={pull}
        onPointerUp={pull}
        onPointerCancel={pull}
        className={cn(
          // Seven rows of 2.5rem. The space above and below lets the first and the last option reach the middle.
          "peer relative h-70 snap-y snap-mandatory overflow-y-auto overscroll-contain px-2 py-30 sm:px-3 outline-none select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          "[mask-image:linear-gradient(transparent,#000_45%,#000_55%,transparent)]",
        )}
        {...props}
      >
        {items.map((item, position) => (
          <div
            key={item.value}
            id={`${id}${position}`}
            role="option"
            aria-selected={position === index}
            data-middle={position === shown || undefined}
            onClick={() => choose(position)}
            className="flex h-10 cursor-pointer snap-center items-center justify-center whitespace-nowrap text-muted-foreground tabular-nums transition-colors duration-100 data-middle:font-medium data-middle:text-foreground motion-reduce:transition-none"
          >
            {item.label}
          </div>
        ))}
      </div>
      {/* The options fade out at the top and the bottom, and an outline there would too. So it goes around the chosen one. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 h-10 -translate-y-1/2 rounded-lg outline-ring peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-2" />
      {name && <input type="hidden" name={name} value={value} />}
    </div>
  );
}
