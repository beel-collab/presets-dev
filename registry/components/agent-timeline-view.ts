"use client";

import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";

export interface TimeRange {
  from: number;
  to: number;
}

/** Zooming and moving through time. Without a view of its own it always shows everything, also while time goes on. */
export function useTimeView(whole: TimeRange) {
  const track = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState<TimeRange>();
  /** How the view got here: "drag" follows the finger, "glide" is animated, "live" moves along with the clock. */
  const [motion, setMotion] = useState<"drag" | "glide" | "live">("live");
  const pointers = useRef(new Map<number, number>());
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const speed = useRef({ x: 0, time: 0, value: 0 });
  const view = own ?? whole;

  /** Keeps the view inside the whole, and shows everything again when it is as large. */
  function show(next: TimeRange, how: typeof motion) {
    const total = whole.to - whole.from;
    const span = Math.max(next.to - next.from, Math.min(total / 400, 1000), 20);
    const from = Math.min(Math.max(next.from, whole.from), Math.max(whole.to - span, whole.from));
    setMotion(how);
    clearTimeout(settle.current);
    if (how === "glide") settle.current = setTimeout(() => setMotion("live"), 300);
    setOwn(span >= total * 0.995 ? undefined : { from, to: from + span });
  }

  /** `at` is the place that stays where it is, from 0 to 1. */
  function zoom(factor: number, at = 0.5, how: typeof motion = "glide") {
    const span = view.to - view.from;
    const from = view.from + span * at * (1 - 1 / factor);
    show({ from, to: from + span / factor }, how);
  }

  function pan(share: number, how: typeof motion = "glide") {
    const by = (view.to - view.from) * share;
    show({ from: view.from + by, to: view.to + by }, how);
  }

  // React cannot stop the page from scrolling or zooming here, so this one is added by hand.
  const onWheel = useRef<(event: WheelEvent) => void>(undefined);
  useEffect(() => {
    onWheel.current = (event) => {
      const box = track.current!.getBoundingClientRect();
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        zoom(Math.exp(-event.deltaY / 200), (event.clientX - box.left) / box.width, "drag");
      } else if (own && Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        event.preventDefault();
        pan(event.deltaX / box.width, "drag");
      }
    };
  });
  useEffect(() => {
    const element = track.current;
    const listen = (event: WheelEvent) => onWheel.current?.(event);
    element?.addEventListener("wheel", listen, { passive: false });
    return () => element?.removeEventListener("wheel", listen);
  }, []);
  useEffect(() => () => clearTimeout(settle.current), []);

  const handlers = {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      pointers.current.set(event.pointerId, event.clientX);
      speed.current = { x: event.clientX, time: event.timeStamp, value: 0 };
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const before = pointers.current.get(event.pointerId);
      if (before === undefined) return;
      const box = event.currentTarget.getBoundingClientRect();
      const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1];
      pointers.current.set(event.pointerId, event.clientX);
      if (other !== undefined) {
        // Two fingers: what is between them stays between them.
        const [old, now] = [Math.max(Math.abs(before - other), 1), Math.max(Math.abs(event.clientX - other), 1)];
        zoom(now / old, (other - box.left) / box.width, "drag");
      } else if (own) {
        const time = Math.max(event.timeStamp - speed.current.time, 1);
        speed.current = { x: event.clientX, time: event.timeStamp, value: speed.current.value * 0.4 + ((event.clientX - speed.current.x) / time) * 0.6 };
        pan((before - event.clientX) / box.width, "drag");
      }
    },
    onPointerUp(event: PointerEvent<HTMLElement>) {
      if (!pointers.current.delete(event.pointerId) || pointers.current.size > 0 || !own) return;
      const resting = event.timeStamp - speed.current.time > 60;
      // It rolls on for a moment at the speed of the finger.
      if (!resting && Math.abs(speed.current.value) > 0.2) pan((-speed.current.value * 120) / event.currentTarget.getBoundingClientRect().width);
    },
    onPointerCancel(event: PointerEvent<HTMLElement>) {
      pointers.current.delete(event.pointerId);
    },
    onKeyDown(event: KeyboardEvent<HTMLElement>) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "+" || event.key === "=") zoom(1.6);
      else if (event.key === "-") zoom(1 / 1.6);
      else if (event.key === "0") show(whole, "glide");
      else if (event.key === "ArrowLeft" && own) pan(-0.2);
      else if (event.key === "ArrowRight" && own) pan(0.2);
      else return;
      event.preventDefault();
    },
  };

  return { track, view, motion, isWhole: !own, show, zoom, handlers };
}

const steps = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10_000, 15_000, 30_000];
const minutes = [1, 2, 5, 10, 15, 30, 60, 120, 240, 480, 1440].map((minute) => minute * 60_000);

/** Round times for the scale, counted from the start. */
export function getTimeTicks({ from, to }: TimeRange) {
  const step = [...steps, ...minutes].find((size) => size >= (to - from) / 5) ?? (to - from) / 5;
  const ticks: number[] = [];
  for (let time = Math.ceil(from / step) * step; time <= to; time += step) ticks.push(time);
  return ticks;
}
