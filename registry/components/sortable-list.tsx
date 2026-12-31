"use client";

import { type ComponentProps, type KeyboardEvent, type PointerEvent, type ReactNode, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface SortableItem {
  id: string;
  /** Screen readers say it, such as "Move Design review". */
  name: string;
}

export interface SortableListProps<Item extends SortableItem> extends Omit<ComponentProps<"ul">, "children"> {
  /** What is in the list, such as "Tasks". Screen readers say it. */
  label: string;
  items: Item[];
  /** Called once, when people put an item down in a new place. */
  onItemsChange: (items: Item[]) => void;
  /** What is in a row, next to the handle. */
  children: (item: Item, index: number) => ReactNode;
}

interface Drag {
  id: string;
  /** The order when the places were measured. */
  ids: string[];
  from: number;
  to: number;
  /** Where each row was, measured from the top of the list. */
  places: { top: number; height: number }[];
  gap: number;
  /** Only for dragging: the pointer and the list when it started. */
  pointer?: { start: number; now: number; listTop: number; frame: number; scroller: Element };
}

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function findScroller(element: Element) {
  for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(parent).overflowY) && parent.scrollHeight > parent.clientHeight) return parent;
  }
  return document.scrollingElement ?? document.documentElement;
}

/** The part of the screen where the list scrolls. */
function viewOf(scroller: Element) {
  if (scroller === document.scrollingElement) return { top: 0, bottom: window.innerHeight };
  const { top, bottom } = scroller.getBoundingClientRect();
  return { top: Math.max(top, 0), bottom: Math.min(bottom, window.innerHeight) };
}

export function SortableList<Item extends SortableItem>({
  label,
  items,
  onItemsChange,
  children,
  className,
  ref,
  ...props
}: SortableListProps<Item>) {
  const list = useRef<HTMLUListElement>(null);
  useImperativeHandle(ref, () => list.current!, []);
  // While something moves, rows are placed directly on the page. Drawing the list again for every move would be slow.
  const drag = useRef<Drag>(undefined);
  const dropped = useRef<{ id: string; top: number }>(undefined);
  const [active, setActive] = useState<{ id: string; by: "pointer" | "keys" }>();
  const [message, setMessage] = useState("");

  const rows = () => [...(list.current?.children ?? [])] as HTMLElement[];

  function lift(id: string, by: "pointer" | "keys") {
    const all = rows();
    const top = list.current?.getBoundingClientRect().top ?? 0;
    const places = all.map((row) => {
      const box = row.getBoundingClientRect();
      return { top: box.top - top, height: box.height };
    });
    const from = items.findIndex((item) => item.id === id);
    const gap = places.length > 1 ? places[1].top - places[0].top - places[0].height : 0;
    drag.current = { id, ids: items.map((item) => item.id), from, to: from, places, gap };
    setActive({ id, by });
    return drag.current;
  }

  /** The other rows make room for the new place. */
  function makeRoom(state: Drag, to: number) {
    if (to === state.to) return;
    state.to = to;
    const step = state.places[state.from].height + state.gap;
    rows().forEach((row, index) => {
      if (index === state.from) return;
      const isBetween = index > state.from ? index <= to : index >= to;
      row.style.translate = isBetween ? `0 ${index > state.from ? -step : step}px` : "";
    });
  }

  /** For the keyboard: puts the row in the air at that place. Returns how far it is from the top of the list. */
  function moveTo(state: Drag, to: number) {
    const { places, from } = state;
    makeRoom(state, to);
    const top = to > from ? places[to].top + places[to].height - places[from].height : places[to].top;
    rows()[from].style.translate = `0 ${top - places[from].top}px`;
    return top;
  }

  /** Somebody else changed the list while a row is in the air. The row stays under the finger, between the rows that are there now. */
  function changed() {
    const state = drag.current;
    if (!state || !list.current) return;
    const { offsetTop } = list.current;
    const old = state.places[state.from];
    const without = state.ids.filter((id) => id !== state.id);
    const from = items.findIndex((item) => item.id === state.id);
    if (state.pointer) cancelAnimationFrame(state.pointer.frame);
    for (const row of rows()) row.style.translate = "";
    if (from < 0) {
      drag.current = undefined;
      setActive(undefined);
      setMessage("It is no longer in the list.");
      return;
    }
    const others = items.filter((item) => item.id !== state.id).map(({ id }) => id);
    const next = without.slice(state.to).find((id) => others.includes(id));
    const to = next === undefined ? others.length : others.indexOf(next);
    // These sizes do not count what is moving.
    state.places = rows().map((row) => ({ top: row.offsetTop - offsetTop, height: row.offsetHeight }));
    state.ids = items.map(({ id }) => id);
    state.from = state.to = from;
    if (state.pointer) {
      state.pointer.start += state.places[from].top - old.top;
      state.pointer.frame = requestAnimationFrame(scrollAtEdges);
      follow();
    } else moveTo(state, to);
  }

  function follow() {
    const state = drag.current;
    if (!state?.pointer || !list.current) return;
    const { start, now, listTop } = state.pointer;
    const { places, from } = state;
    const own = places[from];
    const last = places[places.length - 1];
    const wanted = now - start - (list.current.getBoundingClientRect().top - listTop);
    // Past the ends of the list the row holds back.
    const [least, most] = [-own.top, last.top + last.height - own.top - own.height];
    const inside = Math.min(Math.max(wanted, least), most);
    const offset = inside + (wanted - inside) * 0.12;
    rows()[from].style.translate = `0 ${offset}px`;

    const top = own.top + inside;
    let to = from;
    while (to < places.length - 1 && top + own.height > places[to + 1].top + places[to + 1].height / 2) to++;
    while (to > 0 && top < places[to - 1].top + places[to - 1].height / 2) to--;
    makeRoom(state, to);
  }

  /** Scrolls while the pointer is near the top or bottom. The closer to the edge, the faster. */
  function scrollAtEdges() {
    const pointer = drag.current?.pointer;
    if (!pointer) return;
    const view = viewOf(pointer.scroller);
    const zone = Math.min(64, (view.bottom - view.top) / 4);
    const into = pointer.now > view.bottom - zone ? pointer.now - (view.bottom - zone) : Math.min(pointer.now - (view.top + zone), 0);
    if (into) pointer.scroller.scrollBy({ top: Math.sign(into) * Math.ceil(Math.min(Math.abs(into) / zone, 1) ** 2 * 16), behavior: "instant" });
    follow();
    pointer.frame = requestAnimationFrame(scrollAtEdges);
  }

  function end(isKept: boolean) {
    const state = drag.current;
    if (!state) return;
    if (state.pointer) cancelAnimationFrame(state.pointer.frame);
    drag.current = undefined;
    const { id, from, to } = state;
    const { name } = items[from];
    const row = rows()[from];
    if (isKept && to !== from) {
      dropped.current = { id, top: row.getBoundingClientRect().top };
      const next = items.filter((item) => item.id !== id);
      next.splice(to, 0, items[from]);
      onItemsChange(next);
      setMessage(`${name} is now ${to + 1} of ${items.length}.`);
    } else {
      for (const row of rows()) row.style.translate = "";
      setMessage(`${name} stays at ${from + 1} of ${items.length}.`);
    }
    setActive(undefined);
  }

  // After the new order is on the page: rows are already where they looked to be, and the dropped one glides into its place.
  useBrowserLayoutEffect(() => {
    if (!dropped.current || !list.current) return;
    const { id, top } = dropped.current;
    dropped.current = undefined;
    const all = rows();
    for (const row of all) {
      row.style.transition = "none";
      row.style.translate = "";
    }
    const row = all.find((row) => row.dataset.id === id);
    if (row) row.style.translate = `0 ${top - row.getBoundingClientRect().top}px`;
    // Reading the size makes the browser take the new places before the movement comes back on.
    void list.current.offsetHeight;
    for (const row of all) row.style.transition = "";
    if (row) row.style.translate = "";
  });

  const order = JSON.stringify(items.map(({ id }) => id));
  useBrowserLayoutEffect(() => {
    if (drag.current && JSON.stringify(drag.current.ids) !== order) changed();
  }, [order]);

  useEffect(() => () => cancelAnimationFrame(drag.current?.pointer?.frame ?? 0), []);

  // Safari does not focus a button on a click, so Esc is caught for the whole page while something is dragged.
  useEffect(() => {
    if (active?.by !== "pointer") return;
    function cancel(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") return;
      // A dialog around the list stays open.
      event.stopPropagation();
      end(false);
    }
    window.addEventListener("keydown", cancel, true);
    return () => window.removeEventListener("keydown", cancel, true);
  });

  function startDrag(event: PointerEvent<HTMLButtonElement>, id: string) {
    if (event.button !== 0 || drag.current || !list.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const listTop = list.current.getBoundingClientRect().top;
    const state = lift(id, "pointer");
    state.pointer = { start: event.clientY, now: event.clientY, listTop, frame: 0, scroller: findScroller(list.current) };
    state.pointer.frame = requestAnimationFrame(scrollAtEdges);
  }

  function press(event: KeyboardEvent, { id, name }: SortableItem) {
    const state = drag.current;
    const { key } = event;
    if (!state) {
      if (key !== " " && key !== "Enter") return;
      event.preventDefault();
      const { from } = lift(id, "keys");
      setMessage(`${name}, ${from + 1} of ${items.length}. Move it with the up and down arrow keys. Press Space to put it down or Escape to cancel.`);
      return;
    }
    if (state.pointer) return;
    const last = items.length - 1;
    const to = { ArrowUp: state.to - 1, ArrowDown: state.to + 1, Home: 0, End: last }[key];
    if (key === " " || key === "Enter") end(true);
    else if (key === "Escape") {
      event.stopPropagation();
      end(false);
    } else if (to !== undefined && list.current) {
      const { places, from } = state;
      const target = Math.min(Math.max(to, 0), last);
      const top = moveTo(state, target);
      setMessage(`${target + 1} of ${items.length}`);
      const scroller = findScroller(list.current);
      const view = viewOf(scroller);
      const above = list.current.getBoundingClientRect().top + top - 16 - view.top;
      const below = above + places[from].height + 32 - (view.bottom - view.top);
      if (above < 0 || below > 0) scroller.scrollBy({ top: above < 0 ? above : below });
    } else return;
    event.preventDefault();
  }

  return (
    // Relative, so the hidden messages stay inside a box that scrolls.
    <div className="relative w-full">
      <ul ref={list} data-slot="sortable-list" aria-label={label} className={cn("grid w-full grid-cols-1 gap-1.5 text-sm", className)} {...props}>
        {items.map((item, index) => {
          const isActive = active?.id === item.id;
          return (
            <li
              key={item.id}
              data-id={item.id}
              className={cn(
                "relative flex min-h-11 items-center gap-1 rounded-lg border bg-card pr-4 pl-1.5 text-card-foreground",
                "transition-[translate,scale,box-shadow,border-color,z-index] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                isActive && "z-10 scale-[1.015] border-foreground/30 shadow-xl motion-reduce:scale-100",
                // Under the pointer it follows at once.
                isActive && active.by === "pointer" && "transition-[scale,box-shadow,border-color,z-index]",
              )}
            >
              <button
                type="button"
                aria-label={`Move ${item.name}`}
                aria-pressed={isActive}
                onPointerDown={(event) => startDrag(event, item.id)}
                onPointerMove={(event) => {
                  if (drag.current?.pointer) drag.current.pointer.now = event.clientY;
                }}
                onPointerUp={() => drag.current?.pointer && end(true)}
                onPointerCancel={() => end(false)}
                onKeyDown={(event) => press(event, item)}
                onBlur={() => !drag.current?.pointer && end(true)}
                // Only the handle stops touch scrolling. The rest of the row scrolls the page.
                className="grid size-9 shrink-0 cursor-grab touch-none place-items-center rounded-md text-muted-foreground outline-ring transition-colors select-none hover:text-foreground focus-visible:outline-2 active:cursor-grabbing aria-pressed:text-foreground pointer-coarse:size-11"
              >
                <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
                  {[6, 12, 18].map((y) => (
                    <path key={y} d={`M9 ${y - 1.5}a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm6 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z`} />
                  ))}
                </svg>
              </button>
              <div className="min-w-0 flex-1 py-2">{children(item, index)}</div>
            </li>
          );
        })}
      </ul>
      <p aria-live="assertive" className="sr-only">
        {message}
      </p>
    </div>
  );
}
