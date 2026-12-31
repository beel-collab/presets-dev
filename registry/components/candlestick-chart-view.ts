"use client";

import { type PointerEvent, type RefObject, useEffect, useRef, useState } from "react";
import type { View } from "@/components/presets/area-chart-zoom";

interface ViewOptions {
  /** How many candles there are. */
  count: number;
  /** How many of the newest ones are in view at the start. */
  show: number;
  /** The fewest candles that stay in view. */
  smallest: number;
  enabled: boolean;
  plot: RefObject<HTMLElement | null>;
}

/** The part of the time in view, as the places of its first and last candle. People change it with a pinch, the wheel, by dragging or with the keys. */
export function useCandleView({ count, show, smallest, enabled, plot }: ViewOptions) {
  const [chosen, setChosen] = useState<{ view: View; show: number }>();
  const [held, setHeld] = useState(false);
  const last = Math.max(count - 1, 0);
  const least = Math.min(smallest - 1, last);
  const home: View = [Math.max(last - show + 1, 0), last];
  // A new `show` from outside wins over what people chose before.
  const picked = enabled && chosen?.show === show ? chosen.view : home;
  const end = Math.min(picked[1], last);
  const view: View = [Math.max(Math.min(picked[0], end - least), 0), end];

  // Several moves can come before the next drawing. Each one goes on from the one before.
  const live = useRef(view);
  function change([from, to]: View, isHeld: boolean) {
    const size = Math.min(Math.max(to - from, least), last);
    const start = Math.min(Math.max(from, 0), last - size);
    live.current = [start, start + size];
    setChosen({ view: live.current, show });
    setHeld(isHeld);
  }
  /** `at` is the place that stays where it is, from 0 to 1. */
  function zoom(factor: number, at = 1, isHeld = false) {
    const [from, to] = live.current;
    const size = Math.min(Math.max((to - from) * factor, least), last);
    const start = from + (to - from - size) * at;
    change([start, start + size], isHeld);
  }
  const move = (by: number, isHeld = false) => change([live.current[0] + by, live.current[1] + by], isHeld);

  const now = useRef({ zoom, move });
  useEffect(() => {
    live.current = view;
    now.current = { zoom, move };
  });

  // React listens to the wheel without a way to stop the page from moving, so this listens itself.
  useEffect(() => {
    const element = plot.current;
    if (!element || !enabled) return;
    const onWheel = (event: WheelEvent) => {
      const box = element.getBoundingClientRect();
      // A pinch on a trackpad arrives as a wheel with Control. The wheel alone still scrolls the page.
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        now.current.zoom(Math.exp(Math.min(Math.max(event.deltaY, -40), 40) * 0.01), (event.clientX - box.left) / box.width, true);
      } else if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        event.preventDefault();
        now.current.move((event.deltaX / box.width) * (live.current[1] - live.current[0] + 1), true);
      }
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [enabled, plot]);

  function reset() {
    setChosen(undefined);
    setHeld(false);
  }

  const fingers = useRef(new Map<number, number>());
  /** Two fingers zoom and move. A mouse moves with its button down. Returns whether it took the event. */
  function follow(event: PointerEvent<HTMLElement>) {
    const all = fingers.current;
    if (event.type === "pointerdown" && enabled && event.button === 0) {
      all.set(event.pointerId, event.clientX);
      if (event.pointerType === "mouse" && view[1] - view[0] < last) event.currentTarget.setPointerCapture(event.pointerId);
      return all.size > 1;
    }
    const before = all.get(event.pointerId);
    if (before === undefined) return false;
    if (event.type !== "pointermove") {
      all.delete(event.pointerId);
      setHeld(false);
      return true;
    }
    const isMouse = event.pointerType === "mouse";
    if (all.size < 2 && (!isMouse || view[1] - view[0] >= last)) {
      all.set(event.pointerId, event.clientX);
      return false;
    }
    const box = event.currentTarget.getBoundingClientRect();
    const perPixel = (view[1] - view[0] + 1) / box.width;
    const other = [...all].find(([id]) => id !== event.pointerId)?.[1];
    all.set(event.pointerId, event.clientX);
    if (other === undefined) move((before - event.clientX) * perPixel, true);
    else zoom(Math.max(Math.abs(before - other), 24) / Math.max(Math.abs(event.clientX - other), 24), (other - box.left) / box.width, true);
    return true;
  }

  return { view, held: held && chosen?.show === show, last, isMoved: view[0] !== home[0] || view[1] !== home[1], change, zoom, move, follow, reset };
}
