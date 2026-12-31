import { type RefObject, useEffect, useRef, useState } from "react";
import type { DocsHeading } from "@/components/presets/docs-sidebar-find";

export interface Reading {
  /** The first and the last part on the screen, as numbers in the list of headings. -1 for none. */
  from: number;
  to: number;
  /** The part people are at. */
  here?: string;
}

/** Follows which parts of the page are on the screen. `top` is the height of what covers the page at the top. */
export function useReading(page: RefObject<HTMLElement | null>, headings: DocsHeading[], bar: RefObject<HTMLElement | null>, top = 72) {
  const [reading, setReading] = useState<Reading>({ from: -1, to: -1 });
  /** The heading of the last link that was pressed. It counts for as long as it is on the screen. */
  const chosen = useRef<string>(undefined);

  useEffect(() => {
    let frame = 0;
    function look() {
      frame = 0;
      const box = page.current?.getBoundingClientRect();
      if (!box) return;
      const tops = headings.map(({ id }) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity);
      const isSeen = tops.map((start, index) => start < innerHeight - 64 && (tops[index + 1] ?? box.bottom) > top + 48);
      const from = isSeen.indexOf(true);
      const to = isSeen.lastIndexOf(true);
      const wanted = headings.findIndex(({ id }) => id === chosen.current);
      if (wanted < from || wanted > to) chosen.current = undefined;
      // The start of a page is before its first heading.
      const isIntro = from === 0 && tops[0] > innerHeight / 2;
      const here = chosen.current ?? (from < 0 || isIntro ? undefined : headings[from].id);
      setReading((old) => (old.from === from && old.to === to && old.here === here ? old : { from, to, here }));
      const part = Math.min(Math.max((top - box.top) / Math.max(box.height - innerHeight + top, 1), 0), 1);
      bar.current?.style.setProperty("scale", `${part} 1`);
    }
    const later = () => {
      frame ||= requestAnimationFrame(look);
    };
    look();
    // The page can scroll in a box of its own, so this listens to every part that scrolls.
    addEventListener("scroll", later, { capture: true, passive: true });
    addEventListener("resize", later);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", later, { capture: true });
      removeEventListener("resize", later);
    };
  }, [page, headings, bar, top]);

  return {
    reading,
    choose(id: string) {
      chosen.current = id;
      setReading((old) => ({ ...old, here: id }));
    },
  };
}
