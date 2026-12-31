"use client";

import { Popover } from "@base-ui/react/popover";
import { type KeyboardEvent, type ReactNode, useEffect, useEffectEvent, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

export interface TourStep {
  /** A CSS selector for the part of the page, such as "[data-tour=search]". */
  target: string;
  title: string;
  text: ReactNode;
  /** Where the card stands. It moves to another side when there is no room. */
  side?: "top" | "bottom" | "left" | "right";
}

export interface ProductTourProps {
  steps: TourStep[];
  open: boolean;
  /** Called with false when people leave or finish the tour. */
  onOpenChange: (open: boolean) => void;
  /** The step to begin with, counted from 0. Without it, a tour that is opened again goes on where people left it. */
  defaultStep?: number;
  /** Called on every step. Save it when people should go on tomorrow. */
  onStepChange?: (step: number) => void;
  /** Called after the last step, not when people leave early. */
  onFinish?: () => void;
  /** Makes the rest of the page darker. It can still be used. */
  dim?: boolean;
  labels?: Partial<typeof words>;
  /** For the card. */
  className?: string;
}

const words = { next: "Next", back: "Back", done: "Done", close: "Leave the tour", progress: (now: number, all: number) => `${now} of ${all}` };

const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function find({ target }: TourStep) {
  const element = document.querySelector(target);
  return element && element.getClientRects().length > 0 ? element : null;
}

/** People can see its middle, and there is some room for the card. */
function inSight(element: Element) {
  const { left, top, width, height } = element.getBoundingClientRect();
  if (top < 56 || (top + height > innerHeight - 56 && top > innerHeight * 0.4)) return false;
  const there = document.elementFromPoint(left + width / 2, Math.min(top + height / 2, innerHeight - 1));
  return element.contains(there);
}

export function ProductTour({ steps, open, onOpenChange, defaultStep = 0, onStepChange, onFinish, dim = true, labels, className }: ProductTourProps) {
  const text = { ...words, ...labels };
  const [index, setIndex] = useState(defaultStep);
  const [spot, setSpot] = useState<{ index: number; target: Element; now: number; all: number } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const shown = open && spot ? steps[spot.index] : undefined;

  function goTo(next: number) {
    setIndex(next);
    onStepChange?.(next);
  }

  /** The nearest step in this direction whose part is on the page now. */
  const nearest = (from: number, by: 1 | -1) => {
    for (let at = from + by; at >= 0 && at < steps.length; at += by) if (find(steps[at])) return at;
    return -1;
  };

  function finish() {
    setIndex(0);
    setSpot(null);
    onOpenChange(false);
    onFinish?.();
  }

  function move(by: 1 | -1) {
    const next = nearest(index, by);
    if (next >= 0) goTo(next);
    else if (by === 1) finish();
  }

  const show = useEffectEvent(() => {
    const target = steps[index] && find(steps[index]);
    if (!target) return false;
    const here = steps.flatMap((step, at) => (find(step) ? [at] : []));
    setSpot({ index, target, now: here.indexOf(index) + 1, all: here.length });
    if (!inSight(target)) target.scrollIntoView({ block: "center", inline: "nearest", behavior: isStill() ? "auto" : "smooth" });
    if (spot && spot.target !== target && !isStill()) cardRef.current?.animate({ opacity: [0, 0, 1], transform: ["translateY(6px)", "translateY(6px)", "none"] }, { duration: 320, easing: "ease-out" });
    return true;
  });
  const skip = useEffectEvent(() => {
    // Forward first, so a missing part never holds up the tour.
    const next = nearest(index, 1);
    const before = nearest(index, -1);
    if (next >= 0) goTo(next);
    else if (before >= 0 && !spot) goTo(before);
    else finish();
  });

  useEffect(() => {
    if (!open) return;
    let timer = 0;
    // A part can come a moment later, for example after its data. Then the tour goes on without it.
    function look(tries: number) {
      timer = 0;
      if (show()) return;
      if (tries) timer = window.setTimeout(look, 100, tries - 1);
      else skip();
    }
    timer = window.setTimeout(look, 0, 5);
    return () => clearTimeout(timer);
  }, [open, index]);

  const target = shown && spot?.target;
  const lost = useEffectEvent(() => {
    if (!show()) skip();
  });
  useEffect(() => {
    if (!target) return;
    const observer = new MutationObserver(() => {
      if (!target.isConnected || !target.getClientRects().length) lost();
    });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "class", "style"] });
    return () => observer.disconnect();
  }, [target]);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const back = (event.key === "ArrowLeft") === (getComputedStyle(event.currentTarget).direction !== "rtl");
    // The last step only ends with a press, so nobody falls out of the tour.
    if (back || nearest(index, 1) >= 0) move(back ? -1 : 1);
  }

  return (
    <Popover.Root
      open={Boolean(shown)}
      onOpenChange={(next, { reason, cancel }) => {
        // The page stays in use, so a press on it does not end the tour.
        if (reason !== "escape-key" && reason !== "close-press") return cancel();
        if (!next) onOpenChange(false);
      }}
    >
      <Popover.Portal>
        {target && <Spot target={target} dim={dim} />}
        <Popover.Positioner anchor={target} side={shown?.side ?? "bottom"} sideOffset={20} collisionPadding={12} className="z-50">
          <Popover.Popup
            ref={cardRef}
            initialFocus={nextRef}
            onKeyDown={onKeyDown}
            data-slot="product-tour"
            className={cn(
              "w-80 max-w-[calc(100vw-1.5rem)] origin-(--transform-origin) rounded-2xl border border-transparent bg-popover shadow-(--shadow-popup) p-4 text-sm text-popover-foreground outline-hidden",
              "transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none",
              className,
            )}
          >
            <Popover.Arrow className="group/arrow data-[side=bottom]:-top-[7px] data-[side=left]:-right-[7px] data-[side=right]:-left-[7px] data-[side=top]:-bottom-[7px]">
              {/* The two sides that point outward have the same line as the popup. */}
              <span className="block size-3.5 rotate-45 rounded-[3px] border-[color-mix(in_oklab,var(--border)_85%,var(--foreground))] bg-popover group-data-[side=bottom]/arrow:border-l group-data-[side=bottom]/arrow:border-t group-data-[side=left]/arrow:border-r group-data-[side=left]/arrow:border-t group-data-[side=right]/arrow:border-l group-data-[side=right]/arrow:border-b group-data-[side=top]/arrow:border-r group-data-[side=top]/arrow:border-b" />
            </Popover.Arrow>
            <div aria-live="polite" className="relative">
              <Popover.Title className="pe-7 text-base leading-6 font-semibold">{shown?.title}</Popover.Title>
              <Popover.Description render={<div />} className="mt-1 leading-5.5 text-pretty text-muted-foreground">
                {shown?.text}
              </Popover.Description>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <span className="me-auto text-muted-foreground tabular-nums">{spot && text.progress(spot.now, spot.all)}</span>
              {spot && spot.now > 1 && (
                <Button variant="ghost" size="sm" onClick={() => move(-1)}>
                  {text.back}
                </Button>
              )}
              <Button ref={nextRef} size="sm" onClick={() => move(1)}>
                {spot && spot.now === spot.all ? text.done : text.next}
              </Button>
            </div>
            <Popover.Close render={<Button variant="ghost" size="icon" aria-label={text.close} className="absolute end-2.5 top-2.5 size-8 rounded-full text-muted-foreground" />}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </Popover.Close>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** The light around the part. It glides from one part to the next, and stays on it while the page scrolls. */
function Spot({ target, dim }: { target: Element; dim: boolean }) {
  const ownRef = useRef<HTMLDivElement>(null);
  const lastRef = useRef<number[] | null>(null);

  useEffect(() => {
    const own = ownRef.current!;
    const from = lastRef.current;
    const began = performance.now();
    const gap = 6;
    let frame = 0;

    // Inside a list that scrolls, the light stops at the edge of the list.
    let edge = target.parentElement;
    while (edge && edge !== document.body && !/auto|scroll/.test(getComputedStyle(edge).overflowY)) edge = edge.parentElement;
    if (edge === document.body) edge = null;

    function draw() {
      const { left, right, top: start, bottom: end } = target.getBoundingClientRect();
      const box = edge?.getBoundingClientRect();
      const top = Math.max(start, box?.top ?? start);
      const bottom = Math.max(Math.min(end, box?.bottom ?? end), top);
      const there = [left - gap, top - gap, right - left + gap * 2, bottom - top + gap * 2, (parseFloat(getComputedStyle(target).borderTopLeftRadius) || 4) + gap];
      const time = from && !isStill() ? Math.min((performance.now() - began) / 320, 1) : 1;
      const part = 1 - (1 - time) ** 3;
      const now = there.map((end, at) => (from ? from[at] + (end - from[at]) * part : end));
      lastRef.current = now;
      const [x, y, w, h, round] = now;
      Object.assign(own.style, { transform: `translate(${x}px, ${y}px)`, width: `${w}px`, height: `${h}px`, borderRadius: `${round}px` });
      frame = time < 1 ? requestAnimationFrame(draw) : 0;
    }
    function follow() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    draw();
    const observer = new ResizeObserver(follow);
    observer.observe(target);
    observer.observe(document.body);
    addEventListener("scroll", follow, { capture: true, passive: true });
    addEventListener("resize", follow);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener("scroll", follow, { capture: true });
      removeEventListener("resize", follow);
    };
  }, [target]);

  return (
    <div
      ref={ownRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed top-0 left-0 z-40 outline-2 outline-primary transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0",
        dim && "shadow-[0_0_0_200vmax_rgb(0_0_0/0.4)]",
      )}
    />
  );
}
