"use client";

import { type PointerEvent, type RefObject, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

/** The space between two months, in pixels. */
export const monthGap = 32;

/** Whether two months fit next to each other. Known before the first paint, so nothing jumps. */
export function useWide(root: RefObject<HTMLElement | null>, enabled: boolean) {
  const [wide, setWide] = useState(false);
  useLayoutEffect(() => {
    if (!enabled || !root.current) return;
    const observer = new ResizeObserver(([entry]) => flushSync(() => setWide(entry.contentRect.width >= 520)));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [root, enabled]);
  return wide && enabled;
}

const getOffset = (element: Element) => new DOMMatrixReadOnly(getComputedStyle(element).transform).m41;
const getStep = (row: HTMLElement, count: number) => (row.offsetWidth + monthGap) / count;
/** 1 when the next month is on the right, -1 in languages that go from right to left. */
const getForward = (row: HTMLElement) => (getComputedStyle(row).direction === "rtl" ? -1 : 1);
const limit = (value: number, size: number) => Math.min(Math.max(value, -size), size);

function place(element: HTMLElement, offset: number) {
  element.style.transform = offset ? `translateX(${offset}px)` : "";
}

/** Moves the row of months from an offset back to its place. A new call takes over from the last one. */
function settle(element: HTMLElement, offset: number, speed = 0) {
  element.getAnimations().forEach((animation) => animation.cancel());
  place(element, 0);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // This curve starts about six times faster than its average, so the row leaves the finger at the finger's speed.
  const duration = speed ? Math.min(Math.max((6 * Math.abs(offset)) / speed, 200), 450) : 350;
  element.animate({ transform: [`translateX(${offset}px)`, "none"] }, { duration, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
}

interface Options {
  month: string | undefined;
  count: number;
  canGoBack: boolean;
  canGoOn: boolean;
  /** Called with 1 or -1 after a swipe. */
  onSwipe: (step: number) => void;
}

/** Slides the row when the month changes, and lets a finger drag it to the next or last month. */
export function useMonthSlide(row: RefObject<HTMLElement | null>, { month, count, canGoBack, canGoOn, onSwipe }: Options) {
  const lastMonth = useRef(month);
  const speed = useRef(0);
  const drag = useRef<{ x: number; base: number; moving: boolean; lastX: number; lastTime: number }>(undefined);

  useLayoutEffect(() => {
    const from = lastMonth.current;
    lastMonth.current = month;
    const element = row.current;
    if (!element || !from || !month || from === month) return;
    const step = getStep(element, count);
    settle(element, limit(getOffset(element) + (month > from ? step : -step) * getForward(element), step), speed.current);
    speed.current = 0;
  }, [row, month, count]);

  function onPointerDown(event: PointerEvent) {
    if (event.pointerType === "mouse" || !event.isPrimary) return;
    drag.current = { x: event.clientX, base: 0, moving: false, lastX: event.clientX, lastTime: event.timeStamp };
  }

  function onPointerMove(event: PointerEvent) {
    const element = row.current;
    const now = drag.current;
    if (!element || !now) return;
    if (!now.moving) {
      if (Math.abs(event.clientX - now.x) < 8) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = { ...now, x: event.clientX, base: getOffset(element), moving: true };
      element.getAnimations().forEach((animation) => animation.cancel());
      return;
    }
    const offset = now.base + event.clientX - now.x;
    const free = offset * getForward(element) < 0 ? canGoOn : canGoBack;
    place(element, limit(free ? offset : offset / 4, getStep(element, count)));
    speed.current = (event.clientX - now.lastX) / Math.max(event.timeStamp - now.lastTime, 1);
    now.lastX = event.clientX;
    now.lastTime = event.timeStamp;
  }

  function onPointerUp() {
    const element = row.current;
    const now = drag.current;
    drag.current = undefined;
    if (!element || !now?.moving) return;
    const offset = getOffset(element);
    const target = offset + speed.current * 150;
    speed.current = Math.abs(speed.current);
    const direction = (target < 0 ? 1 : -1) * getForward(element);
    if (Math.abs(target) > getStep(element, count) / 3 && (direction > 0 ? canGoOn : canGoBack)) onSwipe(direction);
    else {
      settle(element, offset, speed.current);
      speed.current = 0;
    }
  }

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp };
}
