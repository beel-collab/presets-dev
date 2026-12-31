"use client";

import { type RefObject, useLayoutEffect, useRef } from "react";

const timing = { duration: 320, easing: "cubic-bezier(0.16, 1, 0.3, 1)" };

/** Rows glide to their new place, and what opens between them is uncovered. Call the returned function right before something changes. */
export function useGlide(list: RefObject<HTMLElement | null>) {
  const before = useRef<{ tops: Map<string, number>; panel?: string }>(undefined);

  const all = () => [...(list.current?.querySelectorAll<HTMLElement>("[data-row], [data-group]") ?? [])];
  const keyOf = ({ dataset }: HTMLElement) => dataset.row ?? `group ${dataset.group}`;
  const isSeen = (top: number) => top > -innerHeight / 2 && top < innerHeight * 1.5;

  useLayoutEffect(() => {
    const old = before.current;
    before.current = undefined;
    if (!old || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // All reading first, so hundreds of rows cost one layout.
    const now = all().map((element) => ({ element, top: element.getBoundingClientRect().top }));
    for (const { element, top } of now) {
      const from = old.tops.get(keyOf(element));
      if (!isSeen(top) && !isSeen(from ?? top)) continue;
      if (from === undefined) element.animate({ opacity: [0, 1] }, { ...timing, duration: 200 });
      else if (from !== top) element.animate({ transform: [`translateY(${from - top}px)`, "none"] }, timing);
    }
    const panel = list.current?.querySelector<HTMLElement>("[data-answer]");
    const row = panel?.closest<HTMLElement>("[data-row]")?.dataset.row;
    if (!panel || row === old.panel) return;
    // The frame around the row grows with it, so the rows below seem to be pushed down by it.
    const edge = "-1px -1px";
    panel.closest("[data-row]")?.animate({ clipPath: [`inset(${edge} ${panel.offsetHeight}px -1px round 0.5rem)`, `inset(${edge} ${edge} round 0.5rem)`] }, timing);
    panel.animate({ opacity: [0, 1] }, timing);
  });

  return function remember() {
    before.current = {
      tops: new Map(all().map((element) => [keyOf(element), element.getBoundingClientRect().top])),
      panel: list.current?.querySelector("[data-answer]")?.closest<HTMLElement>("[data-row]")?.dataset.row,
    };
  };
}
