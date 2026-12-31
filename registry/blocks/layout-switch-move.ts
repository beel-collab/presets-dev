"use client";

import { type FocusEvent, type RefObject, useLayoutEffect, useRef } from "react";

const ease = "cubic-bezier(0.16, 1, 0.3, 1)";
type Kind = "layout" | "order";
interface Spot {
  id: string;
  /** How far below the upper edge of the view. */
  top: number;
}

/**
 * Moves things from their old place to the new one, and keeps people at the same place in the list.
 * An item has data-item="ID". What should fly has data-part="NAME", in all layouts the same name.
 * What belongs only to one layout, such as the back of a card, has data-enter and fades in.
 */
export function useLayoutMove(view: RefObject<HTMLElement | null>) {
  const before = useRef<{ kind: Kind; places: Map<string, DOMRect>; spot?: Spot }>(null);
  /** The place of the last switch. While nobody scrolls, all layouts share it, so going back ends where it began. */
  const kept = useRef<Spot & { scroll: number }>(null);
  const active = useRef<string>(null);

  const items = () => [...(view.current?.querySelectorAll<HTMLElement>("[data-item]") ?? [])];
  const partsOf = (item: HTMLElement, kind: Kind) => (kind === "order" ? [item] : [...item.querySelectorAll<HTMLElement>("[data-part]")]);
  const keyOf = (item: HTMLElement, part: HTMLElement) => `${item.dataset.item} ${part.dataset.part ?? ""}`;
  const isSeen = (box: DOMRect, frame: DOMRect) => box.width > 0 && box.bottom > frame.top && box.top < frame.bottom && box.right > frame.left && box.left < frame.right;

  function findSpot(frame: DOMRect): Spot | undefined {
    const { scrollTop } = view.current!;
    if (kept.current && Math.abs(kept.current.scroll - scrollTop) < 2) return kept.current;
    const seen = items().map((item) => ({ id: item.dataset.item!, box: item.getBoundingClientRect() })).filter(({ box }) => isSeen(box, frame));
    const used = seen.find(({ id }) => id === active.current);
    if (!used && scrollTop < 8) return;
    const first = seen.filter(({ box }) => box.top >= frame.top).sort((a, b) => a.box.top - b.box.top)[0] ?? seen[0];
    const { id, box } = used ?? first ?? {};
    return id && box ? { id, top: box.top - frame.top } : undefined;
  }

  function scrollTo({ id, top }: Spot) {
    const box = view.current!;
    const item = items().find(({ dataset }) => dataset.item === id);
    if (!item) return;
    const frame = box.getBoundingClientRect();
    const now = item.getBoundingClientRect();
    const head = box.querySelector<HTMLElement>("[data-head]")?.offsetHeight ?? 0;
    const want = Math.max(Math.min(top, frame.height - now.height - 8), head + 4);
    box.scrollBy({ top: now.top - frame.top - want, behavior: "instant" });
    if (now.right > frame.right || now.left < frame.left) box.scrollBy({ left: now.left - frame.left - 16, behavior: "instant" });
    kept.current = { id, top, scroll: box.scrollTop };
  }

  useLayoutEffect(() => {
    const old = before.current;
    before.current = null;
    if (!old || !view.current) return;
    if (old.kind === "layout") {
      if (old.spot) scrollTo(old.spot);
      else view.current.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const frame = view.current.getBoundingClientRect();
    let turn = 0;
    for (const item of items()) {
      if (old.kind === "layout" && !isSeen(item.getBoundingClientRect(), frame) && !old.places.has(`${item.dataset.item} picture`)) continue;
      const delay = old.kind === "layout" ? Math.min(turn++, 16) * 9 : 0;
      for (const part of partsOf(item, old.kind)) {
        const from = old.places.get(keyOf(item, part));
        const to = part.getBoundingClientRect();
        if (!to.width) continue;
        if (!from) part.animate({ opacity: [0, 1] }, { duration: 240, delay: delay + 90, fill: "backwards" });
        else if (part.dataset.part === "picture") {
          const by = `${from.left + from.width / 2 - to.left - to.width / 2}px ${from.top + from.height / 2 - to.top - to.height / 2}px`;
          part.animate({ translate: [by, "0 0"], scale: [from.width / to.width, 1] }, { duration: 460, delay, easing: ease, fill: "backwards" });
        } else if (Math.hypot(from.left - to.left, from.top - to.top) > 1) {
          part.animate({ translate: [`${from.left - to.left}px ${from.top - to.top}px`, "0 0"] }, { duration: old.kind === "layout" ? 460 : 320, delay, easing: ease, fill: "backwards" });
        }
      }
    }
    if (old.kind === "layout") for (const one of view.current.querySelectorAll("[data-enter]")) one.animate({ opacity: [0, 1] }, { duration: 260, delay: 60, fill: "backwards" });
  });

  return {
    /** Call it right before the state changes: "layout" when the layout switches, "order" when items change their place in it. */
    remember(kind: Kind) {
      const frame = view.current!.getBoundingClientRect();
      const places = new Map<string, DOMRect>();
      for (const item of items())
        for (const part of partsOf(item, kind)) {
          const box = part.getBoundingClientRect();
          // What nobody saw does not fly in from far away.
          if (isSeen(box, frame)) places.set(keyOf(item, part), box);
        }
      before.current = { kind, places, spot: kind === "layout" ? findSpot(frame) : undefined };
    },
    /** For onFocus of the view: the item people used last stays in sight. */
    onFocus(event: FocusEvent) {
      const id = (event.target as Element).closest<HTMLElement>("[data-item]")?.dataset.item ?? null;
      if (id !== active.current) kept.current = null;
      active.current = id;
    },
  };
}
