"use client";

import { type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = "cubic-bezier(0.16, 1, 0.3, 1)";

interface DragOptions {
  /** The part that scrolls. */
  view: RefObject<HTMLElement | null>;
  /** What to take along when someone pulls at this item. */
  onLift: (id: string) => string[];
  canMove: (ids: string[], folder: string) => boolean;
  onMove: (ids: string[], folder: string) => void;
  /** Someone holds the files still over a folder, to go into it. */
  onEnter: (folder: string) => void;
}

/**
 * Moves files with the mouse or a pen. Places that take files have data-drop with the id of the folder.
 * A finger scrolls instead, so on a phone people use "Move to".
 */
export function useFileDrag({ view, onLift, canMove, onMove, onEnter }: DragOptions) {
  const [drag, setDrag] = useState<{ ids: string[]; over?: string }>();
  const [press, setPress] = useState<{ id: string; x: number; y: number }>();
  const point = useRef({ x: 0, y: 0 });
  const stack = useRef<HTMLDivElement>(null);
  const wasDrag = useRef(false);

  const place = () => {
    if (stack.current) stack.current.style.translate = `${point.current.x}px ${point.current.y}px`;
  };
  const isDragging = Boolean(drag);
  useLayoutEffect(place, [isDragging]);

  /** The files in the hand shrink into the folder, or go back to where they were. */
  function land(target?: Element | null) {
    const hand = stack.current;
    const to = target?.getBoundingClientRect();
    if (!hand || !to || isStill()) return;
    // A copy, because the real one goes away with the drag.
    const copy = hand.cloneNode(true) as HTMLElement;
    document.body.append(copy);
    copy
      .animate({ translate: [hand.style.translate, `${to.left + to.width / 2}px ${to.top + to.height / 2}px`], scale: [1, 0.25], opacity: [1, 0.9, 0] }, { duration: 260, easing: ease })
      .finished.catch(() => {})
      .finally(() => copy.remove());
  }

  const start = useEffectEvent((id: string) => setDrag({ ids: onLift(id) }));
  const look = useEffectEvent(() => {
    if (!drag) return;
    const folder = document.elementFromPoint(point.current.x, point.current.y)?.closest<HTMLElement>("[data-drop]")?.dataset.drop;
    const over = folder !== undefined && canMove(drag.ids, folder) ? folder : undefined;
    if (over !== drag.over) setDrag({ ...drag, over });
  });
  const drop = useEffectEvent((isCanceled: boolean) => {
    if (!drag) return;
    const { ids, over } = drag;
    const { x, y } = point.current;
    if (!isCanceled && over !== undefined) {
      land(document.elementFromPoint(x, y)?.closest("[data-drop]")?.querySelector("[data-picture]"));
      onMove(ids, over);
    } else land(view.current?.querySelector(`[data-id="${CSS.escape(ids[0])}"] [data-picture]`));
    setDrag(undefined);
  });
  const enter = useEffectEvent(onEnter);

  useEffect(() => {
    if (!press) return;
    let moved = false;
    let frame = 0;

    function scroll() {
      const area = view.current;
      const box = area?.getBoundingClientRect();
      const { x, y } = point.current;
      if (area && box && x > box.left && x < box.right) {
        const speed = y < box.top + 40 ? y - box.top - 40 : y > box.bottom - 40 ? y - box.bottom + 40 : 0;
        if (speed) area.scrollTop += Math.max(-14, Math.min(14, speed / 3));
      }
      look();
      frame = requestAnimationFrame(scroll);
    }
    function move(event: PointerEvent) {
      point.current = { x: event.clientX, y: event.clientY };
      if (!moved) {
        if (Math.hypot(event.clientX - press!.x, event.clientY - press!.y) < 5) return;
        moved = true;
        wasDrag.current = true;
        start(press!.id);
        frame = requestAnimationFrame(scroll);
      }
      place();
    }
    function end(event: Event) {
      if (event.type === "blur" && !moved) return;
      if (moved) {
        look();
        drop(event.type !== "pointerup");
      }
      setPress(undefined);
    }
    function key(event: KeyboardEvent) {
      if (event.key !== "Escape" || !moved) return;
      event.preventDefault();
      event.stopPropagation();
      end(event);
    }

    const controller = new AbortController();
    const { signal } = controller;
    window.addEventListener("pointermove", move, { signal });
    window.addEventListener("pointerup", end, { signal });
    window.addEventListener("pointercancel", end, { signal });
    window.addEventListener("blur", end, { signal });
    window.addEventListener("keydown", key, { capture: true, signal });
    return () => {
      cancelAnimationFrame(frame);
      controller.abort();
    };
  }, [press, view]);

  const over = drag?.over;
  useEffect(() => {
    if (over === undefined) return;
    const timer = setTimeout(enter, 900, over);
    return () => clearTimeout(timer);
  }, [over]);

  return {
    drag,
    /** For the pointerdown on an item. */
    press(event: ReactPointerEvent, id: string) {
      wasDrag.current = false;
      if (event.button || event.pointerType === "touch") return;
      point.current = { x: event.clientX, y: event.clientY };
      setPress({ id, x: event.clientX, y: event.clientY });
    },
    /** The browser sends a click after a drag. It means nothing. */
    wasDrag: () => wasDrag.current,
    stack,
  };
}

/** The files in the hand, next to the pointer. */
export function Hand({ stack, number, children }: { stack: RefObject<HTMLDivElement | null>; number: number; children: ReactNode }) {
  return createPortal(
    <div ref={stack} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-50">
      {/* Below the pointer, so people can see the folder open. */}
      <div className="relative mt-3 ml-2 h-13 w-16 transition-[scale] duration-150 starting:scale-75 motion-reduce:transition-none">
        <div className="absolute inset-0 *:absolute *:inset-0 *:drop-shadow-md [&>:nth-child(2)]:-rotate-6 [&>:nth-child(3)]:rotate-6">{children}</div>
        {number > 1 && <span className="absolute -top-2 -right-2 grid h-6 min-w-6 place-items-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground tabular-nums">{number}</span>}
      </div>
    </div>,
    document.body,
  );
}

interface FrameOptions {
  view: RefObject<HTMLElement | null>;
  /** The items the frame touches, at each step. */
  onChange: (ids: string[]) => void;
}

/** Draws a frame with the mouse on the empty part, and chooses what it touches. */
export function useFrame({ view, onChange }: FrameOptions) {
  const frame = useRef<HTMLDivElement>(null);
  const change = useEffectEvent(onChange);
  const [from, setFrom] = useState<{ x: number; y: number }>();
  const wasFrame = useRef(false);

  useEffect(() => {
    const area = view.current;
    const box = frame.current;
    if (!from || !area || !box) return;
    let last = "";
    function move(event: PointerEvent) {
      const outer = area!.getBoundingClientRect();
      const x = Math.min(Math.max(event.clientX, outer.left), outer.right) - outer.left;
      const y = Math.min(Math.max(event.clientY, outer.top), outer.bottom) - outer.top + area!.scrollTop;
      const [left, top, width, height] = [Math.min(x, from!.x), Math.min(y, from!.y), Math.abs(x - from!.x), Math.abs(y - from!.y)];
      if (width + height < 6 && !wasFrame.current) return;
      wasFrame.current = true;
      Object.assign(box!.style, { display: "block", left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
      const mine = box!.getBoundingClientRect();
      const ids = [...area!.querySelectorAll<HTMLElement>("[data-id]")]
        .filter((item) => {
          const rect = item.getBoundingClientRect();
          return rect.left < mine.right && rect.right > mine.left && rect.top < mine.bottom && rect.bottom > mine.top;
        })
        .map((item) => item.dataset.id!);
      if (ids.join() !== last) change(ids);
      last = ids.join();
    }
    const end = () => setFrom(undefined);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    return () => {
      box.style.display = "none";
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
  }, [from, view]);

  return {
    press(event: ReactPointerEvent) {
      wasFrame.current = false;
      const area = view.current;
      if (event.button || event.pointerType === "touch" || !area) return;
      const box = area.getBoundingClientRect();
      // The scroll bar is not empty space.
      if (event.clientX - box.left > area.clientWidth) return;
      setFrom({ x: event.clientX - box.left, y: event.clientY - box.top + area.scrollTop });
    },
    wasFrame: () => wasFrame.current,
    element: <div ref={frame} aria-hidden="true" className="pointer-events-none absolute z-10 hidden rounded-sm border border-primary bg-primary/15" />,
  };
}

/** Items glide from their old place to the new one. Call remember right before a change. */
export function useGlide(view: RefObject<HTMLElement | null>) {
  const before = useRef<{ places: Map<string, DOMRect>; part: string }>(null);

  const items = (part: string) => [...(view.current?.querySelectorAll<HTMLElement>("[data-id]") ?? [])].slice(0, 80).map((item) => [item, part ? item.querySelector<HTMLElement>(part)! : item] as const);

  useLayoutEffect(() => {
    const old = before.current;
    before.current = null;
    if (!old || isStill()) return;
    for (const [item, element] of items(old.part)) {
      const from = old.places.get(item.dataset.id!);
      const to = element.getBoundingClientRect();
      const timing = { duration: 280, easing: ease };
      if (!from) item.animate({ opacity: [0, 1], scale: [0.96, 1] }, timing);
      else if (Math.hypot(from.left - to.left, from.top - to.top) > 1) {
        const by = `${from.left + from.width / 2 - to.left - to.width / 2}px ${from.top + from.height / 2 - to.top - to.height / 2}px`;
        element.animate({ translate: [by, "0 0"], ...(old.part && { scale: [from.width / to.width, 1] }) }, timing);
      }
    }
  });

  return (part = "") => {
    before.current = { part, places: new Map(items(part).map(([item, element]) => [item.dataset.id!, element.getBoundingClientRect()])) };
  };
}

/** The item an arrow key goes to. In the tiles, up and down stay in the same column. */
export function itemToward(view: HTMLElement, isList: boolean, from: string, key: string) {
  const all = [...view.querySelectorAll<HTMLElement>("[data-id]")];
  const at = all.findIndex(({ dataset }) => dataset.id === from);
  if (key === "Home") return all[0];
  if (key === "End") return all.at(-1);
  const isUpDown = key === "ArrowDown" || key === "ArrowUp";
  const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[key];
  if (!step || at < 0 || (isList && !isUpDown)) return;
  if (isList || !isUpDown) return all[at + step];
  const box = all[at].getBoundingClientRect();
  const boxes = all.map((item) => ({ item, left: item.getBoundingClientRect().left, down: (item.getBoundingClientRect().top - box.top) * step }));
  const nearest = Math.min(...boxes.filter(({ down }) => down > 4).map(({ down }) => down));
  const line = boxes.filter(({ down }) => Math.abs(down - nearest) < 4);
  // The last line can be shorter.
  return (line.find(({ left }) => Math.abs(left - box.left) < 4) ?? line.at(-1))?.item;
}
