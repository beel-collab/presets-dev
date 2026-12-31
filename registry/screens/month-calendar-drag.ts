"use client";

import { type PointerEvent as ReactPointerEvent, type RefObject, useEffect, useRef, useState } from "react";
import { type CalendarEvent, moveEvent, toMinutes } from "@/components/presets/event-dates";

/** How long a finger rests before it lifts something. Before that, it scrolls. */
const holdTime = 320;
/** How long to hold an event over an arrow to go to the next month. */
const turnTime = 550;

type Kind = "new" | "move" | "start" | "end";

interface Press {
  kind: Kind;
  event: CalendarEvent;
  element?: HTMLElement;
  /** What was pressed, inside the element. */
  target?: HTMLElement;
  pointer: number;
  isTouch: boolean;
  x: number;
  y: number;
  timer: number;
  /** The day that was under the pointer. */
  from: string;
}

interface Options {
  root: RefObject<HTMLElement | null>;
  makeNew: (date: string) => CalendarEvent;
  onNew: (event: CalendarEvent) => void;
  onDrop: (before: CalendarEvent, after: CalendarEvent) => void;
  /** Held over an arrow, with 1 or -1. */
  onTurn: (step: number) => void;
}

const daysBetween = (from: string, to: string) => (toMinutes(to) - toMinutes(from)) / 1440;

/** Moves, stretches and makes events over days. A day is every element with data-date. */
export function useMonthDrag({ root, makeNew, onNew, onDrop, onTurn }: Options) {
  const [preview, setPreview] = useState<{ event: CalendarEvent; kind: Kind }>();
  const press = useRef<Press>(undefined);
  const latest = useRef<CalendarEvent>(undefined);
  const copy = useRef<{ element: HTMLElement; id: string; left: number; top: number }>(undefined);
  const turn = useRef<{ step: string; timer: number }>(undefined);
  const skipClick = useRef(false);
  // Once something is lifted, the finger moves it and no longer scrolls the page.
  const [hold] = useState(() => (event: TouchEvent) => latest.current && event.cancelable && event.preventDefault());

  const under = (x: number, y: number, selector: string) => document.elementsFromPoint(x, y).find((element) => element.matches(selector) && root.current?.contains(element)) as HTMLElement | undefined;

  function eventAt({ kind, event, from }: Press, date: string): CalendarEvent {
    if (kind === "move") return moveEvent(event, daysBetween(from, date));
    if (kind === "new") return date < event.start ? { ...event, start: date, end: event.start } : { ...event, end: date };
    if (kind === "start") return { ...event, start: date < event.end ? date : event.end };
    return { ...event, end: date > event.start ? date : event.start };
  }

  function update(x: number, y: number) {
    const now = press.current;
    if (!now || !latest.current) return;
    if (copy.current) copy.current.element.style.transform = `translate(${x - now.x}px, ${y - now.y}px)`;

    const step = under(x, y, "[data-step]")?.dataset.step;
    if (step !== turn.current?.step) {
      clearInterval(turn.current?.timer);
      turn.current = step ? { step, timer: window.setInterval(() => handlers.current?.turn(Number(step)), turnTime) } : undefined;
    }
    const date = under(x, y, "[data-date]")?.dataset.date;
    if (!date) return;
    const next = eventAt(now, date);
    if (next.start === latest.current.start && next.end === latest.current.end) return;
    latest.current = next;
    setPreview({ event: next, kind: now.kind });
  }

  function lift(now: Press) {
    clearTimeout(now.timer);
    latest.current = now.event;
    if (now.isTouch) navigator.vibrate?.(8);
    if (now.kind === "move" && now.element) {
      const own = now.element.getBoundingClientRect();
      // A row of the list gets small and floats above the finger, so it does not hide the days.
      const box = now.element.dataset.on ? { left: now.x - 28, top: now.y - (now.isTouch ? 76 : 20), width: Math.min(own.width, 200), height: own.height } : own;
      const element = now.element.cloneNode(true) as HTMLElement;
      for (const name of ["data-id", "data-glide"]) element.removeAttribute(name);
      element.setAttribute("aria-hidden", "true");
      element.inert = true;
      element.style.cssText = `position:fixed;z-index:60;margin:0;left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px;pointer-events:none;box-shadow:0 12px 28px rgb(0 0 0 / 0.35);will-change:transform`;
      // A line of text has no color of its own.
      if (getComputedStyle(now.element).backgroundColor === "rgba(0, 0, 0, 0)") element.style.background = "var(--popover)";
      root.current?.append(element);
      copy.current = { element, id: now.event.id, left: box.left, top: box.top };
    }
    setPreview({ event: now.event, kind: now.kind });
  }

  function clear() {
    press.current?.target?.removeEventListener("touchmove", hold);
    clearTimeout(press.current?.timer);
    clearInterval(turn.current?.timer);
    turn.current = undefined;
    press.current = undefined;
    latest.current = undefined;
  }

  /** The copy glides to the place where the event is now. */
  function land() {
    const flying = copy.current;
    copy.current = undefined;
    if (!flying) return setPreview(undefined);
    const { element, id } = flying;
    const own = root.current?.querySelector(`[data-id="${CSS.escape(id)}"]`)?.getBoundingClientRect();
    const end = () => {
      element.remove();
      setPreview(undefined);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return end();
    const now = getComputedStyle(element);
    const from = { transform: now.transform, width: now.width, height: now.height };
    // On a full day the event has no place of its own to land on.
    const to = own?.width
      ? { transform: `translate(${own.left - flying.left}px, ${own.top - flying.top}px)`, width: `${own.width}px`, height: `${own.height}px`, boxShadow: "none" }
      : { transform: now.transform, width: now.width, height: now.height, opacity: 0 };
    element.animate([from, to], { duration: 180, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }).finished.then(end, end);
  }

  function onPointerDown(event: ReactPointerEvent<HTMLElement>, events: CalendarEvent[]) {
    if (event.button !== 0 || !event.isPrimary || press.current || copy.current) return;
    skipClick.current = false;
    const target = event.target as HTMLElement;
    const element = target.closest<HTMLElement>("[data-id]") ?? undefined;
    const own = element && events.find(({ id }) => id === element.dataset.id);
    // In the list of a day, the day is the one of the list.
    const from = element?.dataset.on ?? under(event.clientX, event.clientY, "[data-date]")?.dataset.date;
    if (!from || (element ? !own : !target.closest("[data-date]") || target.closest("button"))) return;
    const isTouch = event.pointerType === "touch";
    const grip = isTouch ? undefined : (target.closest<HTMLElement>("[data-grip]")?.dataset.grip as Kind | undefined);
    const now: Press = { kind: own ? (grip ?? "move") : "new", event: own ?? makeNew(from), element, pointer: event.pointerId, isTouch, x: event.clientX, y: event.clientY, timer: 0, from };
    press.current = now;
    // On the pressed element itself, because it still gets the touches after it moved to another place on the page.
    if (isTouch) target.addEventListener("touchmove", hold, { passive: false });
    now.target = target;
    if (isTouch) now.timer = window.setTimeout(() => lift(now), holdTime);
  }

  const handlers = useRef<{ move: (event: PointerEvent) => void; up: (event: PointerEvent) => void; cancel: () => void; turn: (step: number) => void }>(undefined);
  useEffect(() => {
    handlers.current = {
      move(event) {
        const now = press.current;
        if (!now || event.pointerId !== now.pointer) return;
        const { clientX: x, clientY: y } = event;
        if (!latest.current) {
          if (Math.hypot(x - now.x, y - now.y) <= (now.isTouch ? 8 : 4)) return;
          if (now.isTouch) return clear();
          lift(now);
        }
        update(x, y);
      },
      up(event) {
        const now = press.current;
        if (!now || event.pointerId !== now.pointer) return;
        const result = latest.current;
        clear();
        if (!result) return now.kind === "new" && !now.isTouch ? onNew(now.event) : undefined;
        skipClick.current = true;
        if (now.kind === "new") {
          setPreview(undefined);
          onNew(result);
        } else {
          if (result.start !== now.event.start || result.end !== now.event.end) onDrop(now.event, result);
          land();
        }
      },
      cancel() {
        if (!press.current) return;
        const wasLifted = Boolean(latest.current);
        clear();
        skipClick.current = wasLifted;
        copy.current?.element.remove();
        copy.current = undefined;
        if (wasLifted) setPreview(undefined);
      },
      turn: onTurn,
    };
  });

  useEffect(() => {
    const element = root.current;
    const move = (event: PointerEvent) => handlers.current?.move(event);
    const up = (event: PointerEvent) => handlers.current?.up(event);
    const cancel = () => handlers.current?.cancel();
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !latest.current) return;
      event.stopPropagation();
      cancel();
    };
    const menu = (event: Event) => press.current?.isTouch && event.preventDefault();
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", cancel);
    addEventListener("blur", cancel);
    addEventListener("keydown", key, true);
    element?.addEventListener("contextmenu", menu);
    return () => {
      cancel();
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", cancel);
      removeEventListener("blur", cancel);
      removeEventListener("keydown", key, true);
      element?.removeEventListener("contextmenu", menu);
    };
  }, [root]);

  return {
    /** The event on the days where it would land. */
    preview,
    onPointerDown,
    /** The browser also sends a click after a drag. */
    isAfterDrag: () => skipClick.current,
  };
}
