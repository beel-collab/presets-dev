"use client";

import { type RefObject, useLayoutEffect, useRef } from "react";

const easing = "cubic-bezier(0.16, 1, 0.3, 1)";

/**
 * When the page changes, every face that is on both pages glides to its new place.
 * Call the function it returns right before the change. `way` is where the rest comes from: -1 above, 1 below.
 */
export function useFaceGlide(root: RefObject<HTMLElement | null>, page: string) {
  const before = useRef<{ places: Map<string, DOMRect>; way: number }>(undefined);

  useLayoutEffect(() => {
    const old = before.current;
    before.current = undefined;
    if (!old || !root.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new Set<string>();
    for (const face of root.current.querySelectorAll<HTMLElement>("[data-face]")) {
      const id = face.dataset.face ?? "";
      const from = old.places.get(id);
      const to = face.getBoundingClientRect();
      if (to.bottom < 0 || to.top > innerHeight) continue;
      if (!from || seen.has(id)) {
        face.animate({ opacity: [0, 1] }, { duration: 200, easing });
        continue;
      }
      seen.add(id);
      const x = from.left + from.width / 2 - to.left - to.width / 2;
      const y = from.top + from.height / 2 - to.top - to.height / 2;
      face.animate({ transform: [`translate(${x}px, ${y}px) scale(${from.width / to.width})`, "none"], zIndex: [10, 10] }, { duration: 300, easing });
    }
    for (const part of root.current.querySelectorAll<HTMLElement>("[data-enter]"))
      part.animate({ transform: [`translateY(${old.way * 10}px)`, "none"], opacity: [0, 1] }, { duration: 240, easing });
  }, [root, page]);

  return (way: number, pressed?: HTMLElement | null) => {
    const places = new Map<string, DOMRect>();
    // A person can be on the page twice. The face that was pressed is the one to follow.
    for (const face of [...(root.current?.querySelectorAll<HTMLElement>("[data-face]") ?? []), ...(pressed?.querySelectorAll<HTMLElement>("[data-face]") ?? [])]) {
      const id = face.dataset.face ?? "";
      const place = face.getBoundingClientRect();
      if (pressed?.contains(face) || (!places.has(id) && place.bottom > 0 && place.top < innerHeight)) places.set(id, place);
    }
    before.current = { places, way };
  };
}
