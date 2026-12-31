import { useLayoutEffect, useRef } from "react";

/** Scrolls together with the list: a box around it, or the page. */
function scrollerOf(element: HTMLElement) {
  for (let box = element.parentElement; box; box = box.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight) return box;
  }
  return document.scrollingElement ?? document.documentElement;
}

const rowsOf = (list: HTMLElement) => [...list.querySelectorAll<HTMLElement>("[data-events]")];
const rowWith = (list: HTMLElement, id: string) => rowsOf(list).find((row) => row.dataset.events!.split(" ").includes(id));

/**
 * When the filter changes, the row that people pressed stays under their finger and keeps the focus.
 * The rows that are left glide to it, and the others are gone.
 */
export function useStayInPlace(change: unknown) {
  const list = useRef<HTMLDivElement>(null);
  const before = useRef<{ tops: Map<string, number>; pressed?: { id: string; name: string } }>(null);

  /** Call it right before the change. `pressed` is the event and the name in it that people pressed. */
  function remember(pressed?: { id: string; name: string }) {
    if (!list.current) return;
    before.current = { tops: new Map(rowsOf(list.current).map((row) => [row.dataset.events!.split(" ")[0], row.getBoundingClientRect().top])), pressed };
  }

  useLayoutEffect(() => {
    const [box, last] = [list.current, before.current];
    before.current = null;
    if (!box || !last) return;
    const { tops, pressed } = last;
    const row = pressed && rowWith(box, pressed.id);
    const scroller = scrollerOf(box);
    if (row) {
      const old = tops.get(row.dataset.events!.split(" ")[0]) ?? tops.get(pressed.id);
      if (old !== undefined) scroller.scrollTop += row.getBoundingClientRect().top - old;
      if (!row.contains(document.activeElement)) row.querySelector<HTMLElement>(`[data-name=${pressed.name}]`)?.focus({ preventScroll: true });
    } else {
      // The filter bar was used: start at the top of the list again, right below the bar.
      const bar = box.previousElementSibling?.getBoundingClientRect();
      const hidden = bar ? bar.bottom - box.getBoundingClientRect().top : 0;
      if (hidden > 0) scroller.scrollTop -= hidden;
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const one of rowsOf(box)) {
      const { top } = one.getBoundingClientRect();
      if (top > innerHeight || top < -200) continue;
      const old = tops.get(one.dataset.events!.split(" ")[0]);
      if (old === undefined) one.animate({ opacity: [0, 1] }, { duration: 200, easing: "ease-out" });
      else if (Math.abs(old - top) > 1) {
        const from = Math.max(-innerHeight, Math.min(innerHeight, old - top));
        one.animate({ translate: [`0 ${from}px`, "0 0"] }, { duration: 300, easing: "cubic-bezier(0.16,1,0.3,1)" });
      }
    }
  }, [change]);

  /** Moves the focus to the row with this event, for example the first one that was loaded. */
  function focusRow(id: string) {
    const row = list.current && rowWith(list.current, id);
    row?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
  }

  return { list, remember, focusRow };
}
