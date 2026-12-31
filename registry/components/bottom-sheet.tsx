"use client";

import { type ComponentProps, createContext, type CSSProperties, type ReactNode, use, useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** A part of the parent's height, such as 0.5. Or "header", so only the header shows. */
export type SheetHeight = number | "header";

interface Sheet {
  bodyId: string;
  /** Only the header shows. */
  closed: boolean;
  tallest: boolean;
  /** How much of the sheet is below the edge, as a CSS length. */
  below: string;
  step: (by: number) => void;
  next: () => void;
  labels: { more: string; less: string };
}

const SheetContext = createContext<Sheet | null>(null);

function useSheet() {
  const sheet = use(SheetContext);
  if (!sheet) throw new Error("Put this inside a BottomSheet.");
  return sheet;
}

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const defaultHeights: SheetHeight[] = ["header", 0.5, 0.92];
const pull = (distance: number) => (distance * 40) / (distance + 80);

/** The nearest part above the finger that has more to scroll. */
function scrollerOf(target: Element, sheet: Element) {
  for (let element: Element | null = target; element && element !== sheet; element = element.parentElement) {
    if (element.scrollHeight > element.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(element).overflowY)) return element;
  }
  return null;
}

export interface BottomSheetProps extends Omit<ComponentProps<"section">, "children"> {
  "aria-label": string;
  /** Where it can rest, lowest first. */
  heights?: SheetHeight[];
  /** Where it rests now, one of `heights`, when you control it. */
  height?: SheetHeight;
  defaultHeight?: SheetHeight;
  /** Called when it comes to rest at another height. */
  onHeightChange?: (height: SheetHeight) => void;
  /** What the handle says to screen readers. */
  labels?: { more: string; less: string };
  children: ReactNode;
}

export function BottomSheet({
  heights = defaultHeights,
  height: controlled,
  defaultHeight = heights[0],
  onHeightChange,
  labels = { more: "Show more", less: "Show less" },
  className,
  children,
  ...props
}: BottomSheetProps) {
  const [inner, setInner] = useState(defaultHeight);
  const height = controlled ?? inner;
  const areaRef = useRef<HTMLDivElement>(null);
  const bodyId = useId();
  const last = heights.length - 1;
  const index = Math.max(heights.indexOf(height), 0);
  const top = heights[last] === "header" ? 1 : (heights[last] as number);
  const below = heights[index] === "header" ? `(${top * 100}cqh - var(--header, 6rem))` : `${(top - (heights[index] as number)) * 100}cqh`;

  function moveTo(next: number) {
    const target = heights[Math.min(Math.max(next, 0), last)];
    if (target === height) return;
    setInner(target);
    onHeightChange?.(target);
  }

  function step(to: number) {
    (areaRef.current?.firstElementChild as HTMLElement).style.removeProperty("--ease");
    moveTo(to);
  }

  /** How far down each height is, in pixels. */
  const measure = useEffectEvent((sheet: HTMLElement) => ({
    index,
    rests: heights.map((one) => (one === "header" ? sheet.offsetHeight - (sheet.firstElementChild as HTMLElement).offsetHeight : (1 - one / top) * sheet.offsetHeight)),
  }));
  const rest = useEffectEvent(moveTo);

  useEffect(() => {
    const sheet = areaRef.current?.firstElementChild as HTMLElement;
    let drag: {
      x: number;
      y: number;
      from: number;
      place: number;
      rests: number[];
      index: number;
      scroller: Element | null;
      scrolled: number;
      scrolls: boolean;
      moves: { y: number; time: number }[];
    } | null = null;
    let pressed: { x: number; y: number; target: Element } | null = null;

    function begin(x: number, y: number, target: Element) {
      const { rests, index } = measure(sheet);
      const scroller = scrollerOf(target, sheet);
      const down = y > pressed!.y;
      if (scroller && (down ? scroller.scrollTop > 0 : index === rests.length - 1)) return false;
      // It may still be on its way, so it starts where people see it.
      const from = new DOMMatrixReadOnly(getComputedStyle(sheet).transform).m42;
      drag = { x, y, from, place: from, rests, index, scroller, scrolled: scroller?.scrollTop ?? 0, scrolls: false, moves: [] };
      sheet.dataset.dragging = "";
      return true;
    }

    function move(y: number, time: number) {
      if (!drag) return;
      const wanted = drag.from + y - drag.y;
      const lowest = drag.rests[0];
      drag.scrolls = wanted < 0 && drag.scroller !== null;
      drag.place = wanted < 0 ? (drag.scrolls ? 0 : -pull(-wanted)) : wanted > lowest ? lowest + pull(wanted - lowest) : wanted;
      // Past the top, the same movement goes on scrolling the content.
      if (drag.scroller) drag.scroller.scrollTop = drag.scrolled + Math.max(-wanted, 0);
      drag.moves = [...drag.moves.filter((one) => time - one.time < 80), { y, time }];
      sheet.style.setProperty("--drag", `${drag.place - drag.rests[drag.index]}px`);
    }

    function end(time: number) {
      pressed = null;
      if (!drag) return;
      const { place, rests, moves, scroller, scrolls } = drag;
      drag = null;
      const first = moves[0];
      const latest = moves[moves.length - 1];
      const speed = latest && time - latest.time < 60 ? (latest.y - first.y) / Math.max(latest.time - first.time, 8) : 0;
      const aim = place + speed * 220;
      const near = rests.reduce((best, one, index) => (Math.abs(one - aim) < Math.abs(rests[best] - aim) ? index : best), 0);
      const distance = rests[near] - place;
      // It leaves the finger at the speed it had.
      const start = distance ? Math.min(Math.max((speed * 300) / distance, 1.5), 4.4) : 1.5;
      sheet.style.setProperty("--ease", `cubic-bezier(0.25,${(start / 4).toFixed(2)},0.3,1)`);
      delete sheet.dataset.dragging;
      sheet.style.removeProperty("--drag");
      if (scrolls) scroller?.scrollBy({ top: -speed * 250, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      rest(near);
    }

    function touchStart(event: TouchEvent) {
      if (event.touches.length > 1) return end(event.timeStamp);
      const { clientX: x, clientY: y } = event.touches[0];
      pressed = { x, y, target: event.target as Element };
    }
    function touchMove(event: TouchEvent) {
      const { clientX: x, clientY: y } = event.touches[0];
      if (pressed && !drag) {
        const { x: fromX, y: fromY, target } = pressed;
        if (x === fromX && y === fromY) return;
        if (!event.cancelable || Math.abs(x - fromX) > Math.abs(y - fromY) || !begin(x, y, target)) pressed = null;
      }
      if (!drag) return;
      event.preventDefault();
      move(y, event.timeStamp);
    }
    const touchEnd = (event: TouchEvent) => end(event.timeStamp);

    // A mouse scrolls with its wheel, so it drags the sheet only by the header.
    function pointerDown(event: PointerEvent) {
      const target = event.target as Element;
      if (event.pointerType === "touch" || event.button !== 0 || !sheet.firstElementChild?.contains(target)) return;
      pressed = { x: event.clientX, y: event.clientY, target };
    }
    function pointerMove(event: PointerEvent) {
      if (event.pointerType === "touch" || !pressed) return;
      if (!drag && Math.abs(event.clientY - pressed.y) > 4 && begin(event.clientX, event.clientY, pressed.target)) sheet.setPointerCapture(event.pointerId);
      move(event.clientY, event.timeStamp);
    }
    function pointerUp(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      if (drag) {
        // The end of a drag is not a click on what is under the mouse.
        const stop = (click: MouseEvent) => {
          click.stopPropagation();
          click.preventDefault();
        };
        addEventListener("click", stop, { capture: true, once: true });
        setTimeout(() => removeEventListener("click", stop, { capture: true }));
      }
      end(event.timeStamp);
    }
    const noNativeDrag = (event: DragEvent) => pressed && event.preventDefault();

    const stopper = new AbortController();
    const options = { signal: stopper.signal };
    sheet.addEventListener("touchstart", touchStart, { ...options, passive: true });
    sheet.addEventListener("touchmove", touchMove, { ...options, passive: false });
    sheet.addEventListener("touchend", touchEnd, options);
    sheet.addEventListener("touchcancel", touchEnd, options);
    sheet.addEventListener("pointerdown", pointerDown, options);
    sheet.addEventListener("dragstart", noNativeDrag, options);
    addEventListener("pointermove", pointerMove, options);
    addEventListener("pointerup", pointerUp, options);
    addEventListener("pointercancel", pointerUp, options);
    return () => stopper.abort();
  }, []);

  return (
    <div ref={areaRef} className="pointer-events-none absolute inset-0 z-10 overflow-clip rounded-[inherit] [container-type:size]">
      <section
        data-slot="bottom-sheet"
        {...props}
        style={{ ...props.style, "--below": below, height: `${top * 100}cqh`, transform: "translateY(calc(var(--below) + var(--drag, 0px)))" } as CSSProperties}
        className={cn(
          "group/sheet pointer-events-auto absolute inset-x-0 bottom-0 mx-auto flex w-full max-w-xl flex-col rounded-t-2xl border-t bg-popover text-popover-foreground shadow-xl",
          "transition-transform duration-(--time) ease-(--ease) [--ease:cubic-bezier(0.32,0.72,0,1)] [--time:300ms] data-dragging:transition-none data-dragging:select-none motion-reduce:transition-none",
          // Fills the gap when people pull it past its tallest height.
          "after:absolute after:inset-x-0 after:top-full after:h-12 after:bg-popover",
          className,
        )}
      >
        <SheetContext value={{ bodyId, closed: heights[index] === "header", tallest: index === last, below, step: (by) => step(index + by), next: () => step(index === last ? 0 : index + 1), labels }}>
          {children}
        </SheetContext>
      </section>
    </div>
  );
}

/** Always on the screen. People drag the sheet by it, or press the handle at its top. */
export function BottomSheetHeader({ className, children, ...props }: ComponentProps<"div">) {
  const { bodyId, closed, tallest, step, next, labels } = useSheet();
  const ownRef = useRef<HTMLDivElement>(null);

  useBrowserLayoutEffect(() => {
    const header = ownRef.current!;
    const area = header.parentElement!;
    const write = () => area.style.setProperty("--header", `${header.offsetHeight}px`);
    write();
    const observer = new ResizeObserver(write);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ownRef}
      className={cn("shrink-0 touch-none select-none", closed && "cursor-pointer pb-[env(safe-area-inset-bottom)]")}
      onClick={(event) => {
        if (closed && !(event.target as Element).closest("a, button, input, [role=button]")) step(1);
      }}
    >
      <button
        type="button"
        aria-label={tallest ? labels.less : labels.more}
        aria-controls={bodyId}
        onClick={next}
        onKeyDown={(event) => {
          if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
          event.preventDefault();
          step(event.key === "ArrowUp" ? 1 : -1);
        }}
        className="group/handle flex h-6 w-full cursor-grab items-center justify-center rounded-t-2xl outline-ring focus-visible:outline-2 focus-visible:-outline-offset-4 active:cursor-grabbing"
      >
        <span className="h-1 w-9 rounded-full bg-muted-foreground/40 transition-colors group-hover/handle:bg-muted-foreground/70" />
      </button>
      <div data-slot="bottom-sheet-header" className={cn("px-4 pb-4", className)} {...props}>
        {children}
      </div>
    </div>
  );
}

/** The part that scrolls. Its end can be reached at every height. */
export function BottomSheetBody({ className, style, ...props }: ComponentProps<"div">) {
  const { bodyId, closed, below } = useSheet();
  return (
    <div
      id={bodyId}
      data-slot="bottom-sheet-body"
      // What is below the edge is empty space at the end of the content.
      style={{ paddingBottom: `calc(${below} + 1.25rem + env(safe-area-inset-bottom))`, scrollPaddingBottom: `calc(${below} + 1.25rem)`, ...style }}
      className={cn(
        "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 transition-[visibility] duration-(--time) group-data-dragging/sheet:visible",
        // Nothing hidden below the edge can take the focus.
        closed && "invisible",
        className,
      )}
      {...props}
    />
  );
}
