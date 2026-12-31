"use client";

import { type PointerEvent as ReactPointerEvent, type RefObject, useEffect, useRef, useState } from "react";
import { addDays } from "@/components/presets/calendar-dates";
import { type CalendarEvent, dayOf, isAllDay, lengthOf, moveEvent, toMinutes, toMoment } from "@/components/presets/event-dates";
import { isInTopRow } from "@/components/presets/week-calendar-layout";

const step = 15;
const round = (minutes: number, by = step) => Math.round(minutes / by) * by;
/** How long a finger rests before it lifts something. Before that, it scrolls. */
const holdTime = 320;

type Kind = "new" | "move" | "start" | "end";

interface Press {
  kind: Kind;
  /** The event as it was, or the empty place where a new one begins. */
  event: CalendarEvent;
  element?: HTMLElement;
  /** What was pressed, inside the element. */
  target?: HTMLElement;
  pointer: number;
  isTouch: boolean;
  x: number;
  y: number;
  timer: number;
  /** Between the start of the event and the pointer, in days and in minutes. */
  grabDays: number;
  grabMinutes: number;
  /** The minute that was under the pointer. */
  fromMinutes: number;
}

interface Options {
  /** What scrolls, with the days and the hours in it. */
  scroller: RefObject<HTMLElement | null>;
  days: string[];
  /** Makes an empty event for a place on the calendar. */
  makeNew: (start: string, end: string) => CalendarEvent;
  /** A click on an empty place, or the end of a drag over it. */
  onNew: (event: CalendarEvent) => void;
  onDrop: (before: CalendarEvent, after: CalendarEvent) => void;
  /** Writes the times on the event that is in the air. */
  writeTimes: (event: CalendarEvent) => string;
}

/** Makes, moves and stretches events with the mouse or a finger. */
export function useWeekDrag({ scroller, days, makeNew, onNew, onDrop, writeTimes }: Options) {
  const [preview, setPreview] = useState<{ event: CalendarEvent; kind: Kind }>();
  const press = useRef<Press>(undefined);
  const latest = useRef<CalendarEvent>(undefined);
  const copy = useRef<{ element: HTMLElement; id: string; part: string; left: number; top: number }>(undefined);
  const pointer = useRef({ x: 0, y: 0 });
  const frame = useRef(0);
  const skipClick = useRef(false);
  // Once something is lifted, the finger moves it and no longer scrolls the page.
  const [hold] = useState(() => (event: TouchEvent) => latest.current && event.cancelable && event.preventDefault());

  const grid = () => scroller.current?.querySelector<HTMLElement>("[data-hours]");

  /** The day and the minute under the pointer. Over the row of whole days there is no minute. */
  function find(x: number, y: number) {
    const box = grid()?.getBoundingClientRect();
    const top = scroller.current?.querySelector("[data-top-row]")?.getBoundingClientRect();
    if (!box || !top) return;
    const day = Math.min(Math.max(Math.floor(((x - box.left) / box.width) * days.length), 0), days.length - 1);
    const minutes = Math.min(Math.max(((y - box.top) / box.height) * 1440, 0), 1440);
    return { day, minutes, isTopRow: y < top.bottom };
  }

  function eventAt({ kind, event, grabDays, grabMinutes, fromMinutes }: Press, x: number, y: number): CalendarEvent {
    const place = find(x, y);
    if (!place) return event;
    const date = days[place.day];
    const allDay = isAllDay(event);

    if (kind === "move") {
      if (place.isTopRow || isInTopRow(event)) {
        // Only a single day can come down from the top row.
        if (place.isTopRow || !allDay || event.start !== event.end) {
          const start = addDays(date, -grabDays);
          if (isInTopRow(event)) return moveEvent(event, (toMinutes(start) - toMinutes(dayOf(event.start))) / 1440);
          return { ...event, start, end: start };
        }
        // Out of the top row, a whole day becomes one hour.
        const start = toMoment(toMinutes(date) + Math.min(round(place.minutes - 30), 1380));
        return { ...event, start, end: toMoment(toMinutes(start) + 60) };
      }
      const start = toMinutes(date) + round(place.minutes - grabMinutes) - grabDays * 1440;
      return { ...event, start: toMoment(start), end: toMoment(start + lengthOf(event)) };
    }

    if (allDay) {
      if (kind === "start") return { ...event, start: date < event.end ? date : event.end };
      if (kind === "end") return { ...event, end: date > event.start ? date : event.start };
      return date < event.start ? { ...event, start: date, end: event.start } : { ...event, end: date };
    }

    const at = toMinutes(date) + place.minutes;
    if (kind === "new") {
      const anchor = toMinutes(event.start);
      // The first quarter of an hour under the pointer stays inside, in both directions.
      if (at < anchor) return { ...event, start: toMoment(Math.floor(at / step) * step), end: toMoment(anchor + step) };
      return { ...event, end: toMoment(Math.max(Math.ceil(at / step) * step, anchor + step)) };
    }
    // The grip was not taken exactly on the edge.
    const edge = round(at - fromMinutes + grabMinutes);
    if (kind === "start") return { ...event, start: toMoment(Math.min(edge, toMinutes(event.end) - step)) };
    return { ...event, end: toMoment(Math.max(edge, toMinutes(event.start) + step)) };
  }

  function update() {
    const now = press.current;
    if (!now || !latest.current) return;
    const { x, y } = pointer.current;
    const next = eventAt(now, x, y);
    if (next.start !== latest.current.start || next.end !== latest.current.end) {
      latest.current = next;
      setPreview({ event: next, kind: now.kind });
      const time = copy.current?.element.querySelector("[data-time]");
      if (time) time.textContent = writeTimes(next);
    }
    if (copy.current) copy.current.element.style.transform = `translate(${x - now.x}px, ${y - now.y}px)`;
  }

  /** Scrolls while the pointer is close to the top or the bottom. */
  function follow() {
    const box = scroller.current?.getBoundingClientRect();
    const top = scroller.current?.querySelector("[data-top-row]")?.getBoundingClientRect().bottom;
    const { y } = pointer.current;
    if (box && top && latest.current && !isInTopRow(latest.current)) {
      const over = y < top + 32 ? y - top - 32 : y > box.bottom - 40 ? y - box.bottom + 40 : 0;
      if (over) {
        scroller.current?.scrollBy(0, Math.max(Math.min(over / 4, 14), -14));
        update();
      }
    }
    frame.current = requestAnimationFrame(follow);
  }

  function lift(now: Press) {
    clearTimeout(now.timer);
    latest.current = now.event;
    if (now.isTouch) navigator.vibrate?.(8);
    if (now.kind === "move" && now.element) {
      const box = now.element.getBoundingClientRect();
      const element = now.element.cloneNode(true) as HTMLElement;
      element.querySelectorAll("[data-grip]").forEach((grip) => grip.remove());
      for (const name of ["data-id", "data-part", "aria-describedby"]) element.removeAttribute(name);
      element.setAttribute("aria-hidden", "true");
      element.inert = true;
      element.style.cssText = `position:fixed;z-index:60;margin:0;left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px;pointer-events:none;box-shadow:0 12px 28px rgb(0 0 0 / 0.35);will-change:transform`;
      // Beside the calendar, so it keeps the colors of the page around it.
      scroller.current?.parentElement?.append(element);
      copy.current = { element, id: now.event.id, part: now.element.dataset.part ?? "", left: box.left, top: box.top };
    }
    setPreview({ event: now.event, kind: now.kind });
    frame.current = requestAnimationFrame(follow);
  }

  function clear() {
    press.current?.target?.removeEventListener("touchmove", hold);
    clearTimeout(press.current?.timer);
    cancelAnimationFrame(frame.current);
    press.current = undefined;
    latest.current = undefined;
  }

  /** The copy glides to the place where the event is now. */
  function land() {
    const flying = copy.current;
    copy.current = undefined;
    if (!flying) return setPreview(undefined);
    const { element, id, part } = flying;
    const find = (name: string, value: string) => scroller.current?.querySelector(`[data-${name}="${CSS.escape(value)}"]`);
    const own = (find("part", part) ?? find("id", id))?.getBoundingClientRect();
    const end = () => {
      element.remove();
      setPreview(undefined);
    };
    if (!own || matchMedia("(prefers-reduced-motion: reduce)").matches) return end();
    const now = getComputedStyle(element);
    const landing = element.animate(
      [
        { transform: now.transform, width: now.width, height: now.height },
        { transform: `translate(${own.left - flying.left}px, ${own.top - flying.top}px)`, width: `${own.width}px`, height: `${own.height}px`, boxShadow: "none" },
      ],
      { duration: 180, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" },
    );
    landing.finished.then(end, end);
  }

  function start(event: ReactPointerEvent<HTMLElement>) {
    if (event.button !== 0 || !event.isPrimary || press.current || copy.current) return;
    skipClick.current = false;
    const target = event.target as HTMLElement;
    const element = target.closest<HTMLElement>("[data-id]") ?? undefined;
    const place = find(event.clientX, event.clientY);
    const date = place && days[place.day];
    if (!date || (!element && !target.closest("[data-hours], [data-all-day]"))) return;
    const isTouch = event.pointerType === "touch";
    const own = element && events.current?.find(({ id }) => id === element.dataset.id);
    if (element && !own) return;

    const quarter = Math.min(Math.floor(place.minutes / step) * step, 1440 - step);
    const empty = place.isTopRow ? makeNew(date, date) : makeNew(toMoment(toMinutes(date) + quarter), toMoment(toMinutes(date) + quarter + step));
    const taken = own ?? empty;
    const grip = target.closest<HTMLElement>("[data-grip]")?.dataset.grip as Kind | undefined;
    const kind: Kind = !own ? "new" : ((!isTouch && grip) || "move");
    const edge = kind === "start" ? toMinutes(taken.start) : toMinutes(taken.end);
    const now: Press = {
      kind,
      event: taken,
      element,
      pointer: event.pointerId,
      isTouch,
      x: event.clientX,
      y: event.clientY,
      timer: 0,
      grabDays: (toMinutes(date) - toMinutes(dayOf(taken.start))) / 1440,
      grabMinutes: kind === "move" ? place.minutes - (toMinutes(taken.start) - toMinutes(dayOf(taken.start))) : edge - toMinutes(date),
      fromMinutes: place.minutes,
    };
    press.current = now;
    pointer.current = { x: event.clientX, y: event.clientY };
    // On the pressed element itself, because it still gets the touches after it moved to another place on the page.
    if (isTouch) target.addEventListener("touchmove", hold, { passive: false });
    now.target = target;
    if (isTouch) now.timer = window.setTimeout(() => lift(now), holdTime);
  }

  const events = useRef<CalendarEvent[]>(undefined);

  const handlers = useRef<{ move: (event: PointerEvent) => void; up: (event: PointerEvent) => void; cancel: () => void }>(undefined);
  useEffect(() => {
    handlers.current = {
      move(event) {
        const now = press.current;
        if (!now || event.pointerId !== now.pointer) return;
        pointer.current = { x: event.clientX, y: event.clientY };
        if (latest.current) return update();
        const isFar = Math.hypot(event.clientX - now.x, event.clientY - now.y) > (now.isTouch ? 8 : 4);
        if (!isFar) return;
        if (now.isTouch) return clear();
        lift(now);
        update();
      },
      up(event) {
        const now = press.current;
        if (!now || event.pointerId !== now.pointer) return;
        const result = latest.current;
        clear();
        if (!result) {
          // A plain click on an empty place makes an hour from the half hour under it. A finger has to rest first.
          if (now.kind !== "new" || now.isTouch) return;
          const { event: empty } = now;
          if (isAllDay(empty)) return onNew(empty);
          const begin = Math.floor(toMinutes(empty.start) / 30) * 30;
          return onNew({ ...empty, start: toMoment(begin), end: toMoment(begin + 60) });
        }
        skipClick.current = true;
        if (now.kind === "new") {
          setPreview(undefined);
          const isShort = !isAllDay(result) && lengthOf(result) <= step;
          onNew(isShort ? { ...result, end: toMoment(toMinutes(result.start) + 60) } : result);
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
    };
  });

  useEffect(() => {
    const element = scroller.current;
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
  }, [scroller]);

  return {
    /** The event at the place where it would land. */
    preview,
    onPointerDown: (event: ReactPointerEvent<HTMLElement>, all: CalendarEvent[]) => {
      events.current = all;
      start(event);
    },
    /** The browser also sends a click after a drag. */
    isAfterDrag: () => skipClick.current,
  };
}

