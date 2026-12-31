"use client";

import { type RefObject, useEffect, useState, useSyncExternalStore } from "react";

/**
 * Many pages in one, without a router and without JavaScript. All text is in the page, and the address decides what shows:
 * [data-hash-page] is one page with an id, [data-hash-home] shows when no page is chosen.
 */
export const hashPagesCss = `
[data-hash-page] { display: none; }
[data-hash-page]:target, [data-hash-page]:has(:target) { display: block; }
[data-hash-pages]:has([data-hash-page]:target, [data-hash-page] :target) [data-hash-home] { display: none; }
`;

function onHashChange(update: () => void) {
  addEventListener("hashchange", update);
  return () => removeEventListener("hashchange", update);
}

/** What the address points at. An address such as "#100%" is no code for letters, so it stays as it is. */
export function hashId() {
  const hash = location.hash.slice(1);
  try {
    return decodeURIComponent(hash);
  } catch {
    return hash;
  }
}

function findPage() {
  const id = hashId();
  return id ? document.getElementById(id)?.closest<HTMLElement>("[data-hash-page]") : undefined;
}

/** The id of the page that shows. Undefined on the first page and on the server. */
export function useHashPage() {
  return useSyncExternalStore(
    onHashChange,
    () => findPage()?.id,
    () => undefined,
  );
}

/** After a link, the focus goes to the title of the new page, or to the heading it points at. The tab of the browser gets its name. */
export function useHashFocus(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const firstTitle = document.title;
    return onHashChange(() => {
      const page = findPage();
      const title = (page ?? root.current?.querySelector("[data-hash-home]"))?.querySelector<HTMLElement>("h1");
      document.title = [page && title?.textContent, firstTitle].filter(Boolean).join(" | ");
      const id = hashId();
      const part = document.getElementById(id);
      const target = part?.matches("h2, h3") ? part : title;
      target?.focus({ preventScroll: true });
    });
  }, [root]);
}

/** The heading that people read now, out of the headings with an id in this page. */
export function useReadingPlace(root: RefObject<HTMLElement | null>) {
  const [place, setPlace] = useState<string>();
  useEffect(() => {
    let frame = 0;
    function look() {
      frame = 0;
      const headings = [...(root.current?.querySelectorAll<HTMLElement>("h2[id]") ?? [])].filter((heading) => heading.offsetParent);
      const isAtEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4 && scrollY > 0;
      const passed = headings.filter((heading) => heading.getBoundingClientRect().top < 130);
      // The last parts are often too short to reach the top.
      const next = isAtEnd ? (headings.findLast((heading) => `#${heading.id}` === location.hash) ?? headings.at(-1)) : (passed.at(-1) ?? headings[0]);
      setPlace(next?.id);
    }
    const plan = () => {
      frame ||= requestAnimationFrame(look);
    };
    plan();
    addEventListener("scroll", plan, { passive: true });
    addEventListener("resize", plan);
    addEventListener("hashchange", plan);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", plan);
      removeEventListener("resize", plan);
      removeEventListener("hashchange", plan);
    };
  }, [root]);
  return place;
}
