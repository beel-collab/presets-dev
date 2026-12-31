"use client";

import { type RefObject, useLayoutEffect, useRef } from "react";

const easing = "cubic-bezier(0.16, 1, 0.3, 1)";
const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

interface Place {
  x: number;
  y: number;
  width: number;
}

/**
 * Glides everything with data-glide to its new place when `parts` changes.
 * While someone drags, the events that make room move this way.
 */
export function useGlide(root: RefObject<HTMLElement | null>, parts: unknown, page: string, held?: string) {
  const before = useRef<{ places: Map<string, Place>; page: string }>(undefined);

  useLayoutEffect(() => {
    const places = new Map<string, Place>();
    const old = before.current;
    before.current = { places, page };
    for (const element of root.current?.querySelectorAll<HTMLElement>("[data-glide]") ?? []) {
      const { offsetLeft: x, offsetTop: y, offsetWidth: width } = element;
      const key = element.dataset.glide ?? "";
      places.set(key, { x, y, width });
      const from = old?.places.get(key);
      // The held one follows the hand, so it is always where it should be.
      if (!from || old?.page !== page || element.dataset.id === held || (from.x === x && from.y === y && from.width === width) || isStill()) continue;
      element.animate(
        [
          // Growing opens to the right. The text keeps its size.
          { transform: `translate(${from.x - x}px, ${from.y - y}px)`, clipPath: `inset(-4px ${Math.max(width - from.width, 0) || -4}px -4px -4px)` },
          { transform: "none", clipPath: "inset(-4px)" },
        ],
        { duration: 220, easing },
      );
    }
  }, [root, parts, page, held]);

  // Another week comes in from its own side.
  const last = useRef(page);
  useLayoutEffect(() => {
    const from = last.current;
    last.current = page;
    if (from === page || isStill()) return;
    const distance = page > from ? 28 : -28;
    for (const element of root.current?.querySelectorAll<HTMLElement>("[data-slide]") ?? [])
      element.animate({ transform: [`translateX(${distance}px)`, "none"], opacity: [0, 1] }, { duration: 240, easing });
  }, [root, page]);
}
