"use client";

import { type KeyboardEvent, type PointerEvent as ReactPointerEvent, type RefObject, useEffect, useRef, useState } from "react";
import { canWaitFor, earliest, type Plan, push, type Span, type Spans } from "@/components/presets/roadmap-plan";

export type Grip = "move" | "start" | "end" | "link";

/** A bar in the hand. `spans` is where every plan would go. */
export interface Draft {
  id: string;
  grip: Grip;
  by: "pointer" | "keys";
  /** The time it would get, on whole days. */
  span: Span;
  spans: Spans;
  /** Only for a new link: where the pointer is, and the bar under it. */
  link?: { x: number; y: number; to?: string };
}

interface Options {
  /** The box that scrolls sideways. */
  scroller: RefObject<HTMLElement | null>;
  plans: Plan[];
  spans: Spans;
  /** The width of a day in pixels. */
  day: number;
  /** How much of the left side the names cover. */
  names: () => number;
  onLift: (draft: Draft) => void;
  onStep: (draft: Draft) => void;
  onDrop: (id: string, spans: Spans) => void;
  onLink: (from: string, to: string) => void;
  onCancel: (id: string) => void;
}

interface Hold {
  id: string;
  grip: Grip;
  pointer: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  scroll: number;
  isTouch: boolean;
  isMoving: boolean;
  timer: number;
  frame: number;
}

/** Moves, stretches and links bars, with the pointer and with the keys. */
export function useBarDrag({ scroller, plans, spans, day, names, onLift, onStep, onDrop, onLink, onCancel }: Options) {
  const [draft, setDraft] = useState<Draft>();
  const hold = useRef<Hold>(undefined);
  const skipClick = useRef(false);

  /** Where a bar can go. It never starts before the plans it waits for have ended. */
  function fit(id: string, grip: Grip, base: Span, days: number, isLoose = false): Span {
    const least = Math.max(earliest(plans, spans, id), -1e6);
    // Plans that already do not fit can stay there, but they cannot get worse.
    const limit = Math.min(least, base.from);
    if (grip === "end") return { from: base.from, to: Math.max(base.to + days, base.from + 1) };
    if (grip === "start") return { from: Math.min(Math.max(base.from + days, limit), base.to - 1), to: base.to };
    const wanted = base.from + days;
    // Under the finger it holds back a little, so people feel that it is blocked.
    const from = wanted < limit ? (isLoose ? limit - (limit - wanted) * 0.12 : limit) : wanted;
    return { from, to: from + base.to - base.from };
  }

  function follow() {
    const now = hold.current;
    const box = scroller.current;
    if (!now?.isMoving || !box) return;
    const base = spans.get(now.id);
    if (!base) return;
    const view = box.getBoundingClientRect();
    const zone = 56;
    const [left, right] = [view.left + names(), view.right];
    const into = now.x > right - zone ? now.x - right + zone : Math.min(now.x - left - zone, 0);
    // Only after a real move, so a bar at the edge does not run away when people touch it.
    if (into && Math.abs(now.x - now.startX) > 12) box.scrollLeft += Math.sign(into) * Math.ceil(Math.min(Math.abs(into) / zone, 1) ** 2 * 14);

    if (now.grip === "link") {
      const target = document.elementFromPoint(now.x, now.y)?.closest<HTMLElement>("[data-bar-row]")?.dataset.barRow;
      const to = target && canWaitFor(plans, target, now.id) && !plans.find(({ id }) => id === target)?.after.includes(now.id) ? target : undefined;
      setDraft({ id: now.id, grip: "link", by: "pointer", span: base, spans, link: { x: now.x, y: now.y, to } });
    } else {
      const days = (now.x - now.startX + box.scrollLeft - now.scroll) / day;
      const loose = fit(now.id, now.grip, base, days, true);
      const moved = push(plans, spans, now.id, fit(now.id, now.grip, base, days));
      setDraft({ id: now.id, grip: now.grip, by: "pointer", span: fit(now.id, now.grip, base, Math.round(days)), spans: moved.set(now.id, loose) });
    }
  }

  function end(isKept: boolean) {
    const now = hold.current;
    hold.current = undefined;
    if (now) {
      clearTimeout(now.timer);
      cancelAnimationFrame(now.frame);
      if (!now.isMoving) return;
      // The browser may send a click right after this. It must not open the plan.
      skipClick.current = true;
      setTimeout(() => (skipClick.current = false), 80);
    }
    if (!draft) return;
    setDraft(undefined);
    const base = spans.get(draft.id);
    if (draft.grip === "link") {
      if (isKept && draft.link?.to) onLink(draft.id, draft.link.to);
    } else if (isKept && (base?.from !== draft.span.from || base.to !== draft.span.to)) onDrop(draft.id, push(plans, spans, draft.id, draft.span));
    else onCancel(draft.id);
  }

  const handlers = useRef<{ move: (event: PointerEvent) => void; up: (event: PointerEvent) => void; tick: () => void; cancel: () => boolean }>(undefined);
  useEffect(() => {
    handlers.current = {
      move(event) {
        const now = hold.current;
        if (!now || now.pointer !== event.pointerId) return;
        Object.assign(now, { x: event.clientX, y: event.clientY });
        if (now.isMoving || Math.hypot(now.x - now.startX, now.y - now.startY) < (now.isTouch ? 8 : 3)) return;
        // A finger that moves at once wants to scroll.
        if (now.isTouch) end(false);
        else begin();
      },
      up(event) {
        if (hold.current?.pointer === event.pointerId) end(event.type === "pointerup");
      },
      tick() {
        follow();
        if (hold.current) hold.current.frame = requestAnimationFrame(() => handlers.current?.tick());
      },
      cancel() {
        const isBusy = Boolean(hold.current?.isMoving || draft);
        if (hold.current || draft) end(false);
        return isBusy;
      },
    };
  });

  function begin() {
    const now = hold.current;
    if (!now) return;
    now.isMoving = true;
    now.frame = requestAnimationFrame(() => handlers.current?.tick());
  }

  useEffect(() => {
    const move = (event: PointerEvent) => handlers.current?.move(event);
    const up = (event: PointerEvent) => handlers.current?.up(event);
    // While a bar is held, the page must not scroll with the finger.
    const still = (event: TouchEvent) => hold.current?.isMoving && event.preventDefault();
    // Runs before all others, so the Escape that puts a bar back does not also close the open plan.
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape" || !handlers.current?.cancel()) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    addEventListener("touchmove", still, { passive: false });
    addEventListener("keydown", escape, true);
    return () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      removeEventListener("touchmove", still);
      removeEventListener("keydown", escape, true);
      clearTimeout(hold.current?.timer);
      cancelAnimationFrame(hold.current?.frame ?? 0);
    };
  }, []);

  function onPointerDown(event: ReactPointerEvent, id: string, grip: Grip) {
    if (event.button !== 0 || hold.current || !scroller.current) return;
    event.stopPropagation();
    const { clientX: x, clientY: y, pointerId: pointer } = event;
    const isTouch = event.pointerType === "touch";
    hold.current = { id, grip, pointer, x, y, startX: x, startY: y, scroll: scroller.current.scrollLeft, isTouch, isMoving: false, timer: 0, frame: 0 };
    if (isTouch) {
      hold.current.timer = window.setTimeout(() => {
        navigator.vibrate?.(8);
        begin();
      }, 240);
    }
  }

  /** For the bars. Returns true when it used the key. */
  function onKeyDown(event: KeyboardEvent, id: string) {
    const base = spans.get(id);
    if (!base) return false;
    if (draft?.by !== "keys") {
      if (event.key !== " " || hold.current) return false;
      event.preventDefault();
      const next: Draft = { id, grip: "move", by: "keys", span: base, spans };
      setDraft(next);
      onLift(next);
      return true;
    }
    if (event.key === "Tab") return false;
    event.preventDefault();
    if (event.key === " " || event.key === "Enter") end(true);
    else {
      const days = { ArrowLeft: -1, ArrowRight: 1, PageUp: -7, PageDown: 7 }[event.key];
      if (!days) return true;
      const span = fit(id, event.shiftKey ? "end" : "move", draft.span, days);
      const next: Draft = { ...draft, span, spans: push(plans, spans, id, span) };
      setDraft(next);
      onStep(next);
    }
    return true;
  }

  return {
    draft,
    onPointerDown,
    onKeyDown,
    /** Leaving a bar that was lifted with the keyboard puts it down. */
    onBlur: () => draft?.by === "keys" && end(true),
    /** True right after a drag, when the browser sends a click that nobody meant. */
    isAfterDrag: () => skipClick.current,
  };
}
