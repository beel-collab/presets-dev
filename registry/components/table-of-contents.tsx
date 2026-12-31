"use client";

import { type ComponentProps, type MouseEvent, type ReactNode, type RefObject, useEffect, useEffectEvent, useRef, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/presets/popover";
import { cn } from "@/lib/utils";

export interface TocItem {
  /** The id of the heading on the page. */
  id: string;
  title: string;
  /** 1 for a main heading, 2 or 3 for one below it. */
  level?: 1 | 2 | 3;
}

/** Reads the h2, h3 and h4 with an id from the page, for texts you do not write by hand. */
export function useHeadings(contentRef: RefObject<HTMLElement | null>) {
  const [items, setItems] = useState<TocItem[]>([]);
  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    function read() {
      const headings = [...content!.querySelectorAll<HTMLElement>("h2[id], h3[id], h4[id]")];
      const next = headings.map(({ id, textContent, tagName }) => ({ id, title: textContent.trim(), level: (Number(tagName[1]) - 1) as TocItem["level"] }));
      setItems((now) => (JSON.stringify(now) === JSON.stringify(next) ? now : next));
    }
    const frame = requestAnimationFrame(read);
    const observer = new MutationObserver(read);
    observer.observe(content, { childList: true, subtree: true, characterData: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [contentRef]);
  return items;
}

const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const pageBox = () => document.scrollingElement ?? document.documentElement;

export interface TableOfContentsProps extends Omit<ComponentProps<"nav">, "title"> {
  items: TocItem[];
  /** The part that scrolls, when it is not the page itself. */
  scrollRef?: RefObject<HTMLElement | null>;
  /** The height of a bar that stays at the top of the page, in pixels. Headings stop below it. */
  offset?: number;
  /** How long the whole text takes. Then people see how many minutes are left. */
  minutes?: number;
  title?: string;
  /** A list for the side of a page, or one line with a menu for a phone. */
  layout?: "list" | "bar";
  labels?: Partial<typeof words>;
}

const words = { left: (minutes: number) => `${minutes} min left`, end: "Read", progress: (percent: number) => `${percent}% read` };

export function TableOfContents({ items, scrollRef, offset = 24, minutes, title = "On this page", layout = "list", labels, className, ...props }: TableOfContentsProps) {
  const text = { ...words, ...labels };
  const [current, setCurrent] = useState(0);
  const [percent, setPercent] = useState(0);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement | null>(null);
  /** The heading people chose. It stays the current one until they scroll themselves. */
  const chosenRef = useRef<number | null>(null);
  /** How far down the line goes: the number of the heading, and the part of its text. */
  const placeRef = useRef(0);

  function drawLine() {
    const list = listRef.current;
    if (!list) return;
    const links = [...list.querySelectorAll<HTMLElement>("a")];
    if (!links.length) return;
    // The line always reaches the end of the current heading.
    const bottom = (index: number) => (index >= links.length ? list.offsetHeight : links[index].offsetTop + links[index].offsetHeight);
    const index = Math.floor(placeRef.current);
    const end = bottom(index) + (bottom(index + 1) - bottom(index)) * (placeRef.current - index);
    list.style.setProperty("--read", `${end / list.offsetHeight}`);
  }

  function update() {
    const box = scrollRef?.current ?? pageBox();
    const top = scrollRef?.current ? box.getBoundingClientRect().top : 0;
    const height = box.clientHeight;
    const all = Math.max(box.scrollHeight - height, 0);
    const rest = Math.max(all - box.scrollTop, 0);
    // The last headings never reach the top. So near the end, the line people read at moves down.
    const line = offset + 8 + (height - offset - 8) * (all ? Math.max(1 - rest / Math.min(height, all), 0) : 0);
    const starts = items.map(({ id }) => {
      const heading = document.getElementById(id);
      return heading ? heading.getBoundingClientRect().top - top : Infinity;
    });
    let index = starts.findLastIndex((start) => start <= line);
    const part = index < 0 ? 0 : (line - starts[index]) / Math.max((starts[index + 1] ?? height + rest) - starts[index], 1);
    if (chosenRef.current !== null) index = chosenRef.current;
    index = Math.max(index, 0);
    placeRef.current = index + (chosenRef.current === null ? Math.min(Math.max(part, 0), 1) : 0);
    drawLine();
    const done = all ? Math.max(box.scrollTop / all, 0) : 1;
    rootRef.current?.style.setProperty("--done", `${Math.min(done, 1)}`);
    setPercent(Math.round(Math.min(done, 1) * 100));
    if (index === current) return;
    setCurrent(index);
    // A long list follows the text.
    const list = listRef.current?.parentElement;
    const link = listRef.current?.querySelectorAll<HTMLElement>("a")[index];
    if (list && link && list.scrollHeight > list.clientHeight) list.scrollTo({ top: link.offsetTop - list.clientHeight / 2, behavior: isStill() ? "auto" : "smooth" });
  }

  const follow = useEffectEvent(update);
  useEffect(() => {
    const box = scrollRef?.current;
    let frame = 0;
    const plan = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        follow();
      });
    };
    const free = () => {
      chosenRef.current = null;
    };
    const area = box ?? window;
    const stopper = new AbortController();
    const options = { signal: stopper.signal, passive: true };
    area.addEventListener("scroll", plan, options);
    for (const own of ["wheel", "touchmove", "keydown", "pointerdown"]) area.addEventListener(own, free, options);
    addEventListener("resize", plan, options);
    // Pictures that load later push the headings down.
    const observer = new ResizeObserver(plan);
    observer.observe(box?.firstElementChild ?? box ?? document.body);
    plan();
    return () => {
      cancelAnimationFrame(frame);
      stopper.abort();
      observer.disconnect();
    };
  }, [scrollRef, items]);

  function go(event: MouseEvent, index: number) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const heading = document.getElementById(items[index].id);
    if (!heading) return;
    event.preventDefault();
    const box = scrollRef?.current ?? pageBox();
    const top = heading.getBoundingClientRect().top - (scrollRef?.current ? box.getBoundingClientRect().top : 0) + box.scrollTop - offset;
    box.scrollTo({ top, behavior: isStill() ? "auto" : "smooth" });
    history.replaceState(history.state, "", `#${items[index].id}`);
    // So Tab goes on from there.
    if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    chosenRef.current = index;
    setOpen(false);
    update();
  }

  const list: ReactNode = (
    <ol
      ref={(element) => {
        listRef.current = element;
        if (element) drawLine();
      }}
      className="relative text-sm"
    >
      <span aria-hidden="true" className="absolute inset-y-0 start-0 w-0.5 rounded-full bg-border" />
      <span
        aria-hidden="true"
        className="absolute inset-y-0 start-0 w-[3px] origin-top rounded-full bg-foreground transition-transform duration-200 ease-out [transform:scaleY(var(--read,0))] motion-reduce:transition-none"
      />
      {items.map(({ id, title, level = 1 }, index) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={index === current ? "location" : undefined}
            onClick={(event) => go(event, index)}
            className={cn(
              "block rounded-md py-1.5 pe-2 leading-5 text-pretty text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 aria-[current]:font-medium aria-[current]:text-foreground motion-reduce:transition-none",
              level === 1 ? "ps-4" : level === 2 ? "ps-8" : "ps-12",
            )}
          >
            {title}
          </a>
        </li>
      ))}
    </ol>
  );

  const rest = minutes && Math.ceil(minutes * (1 - percent / 100));
  const state = percent >= 100 ? text.end : rest ? text.left(rest) : text.progress(percent);
  if (!items.length) return null;

  if (layout === "bar")
    return (
      <nav ref={rootRef} data-slot="table-of-contents" aria-label={title} className={cn("w-full border-b bg-card", className)} {...props}>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger className="flex min-h-11 w-full cursor-pointer items-center gap-3 px-4 text-start text-sm outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2">
            {/* A small part is always dark, so the ring does not look like a box to tick. */}
            <svg viewBox="0 0 24 24" className="size-6 shrink-0 -rotate-90 fill-none [stroke-linecap:round]" aria-hidden="true">
              <circle cx="12" cy="12" r="9" strokeWidth="3" className="stroke-secondary" />
              <circle cx="12" cy="12" r="9" strokeWidth="3" pathLength={100} className="stroke-foreground" style={{ strokeDasharray: "100 200", strokeDashoffset: "calc(100 - max(8, var(--done, 0) * 100))" }} />
            </svg>
            <span className="sr-only">{title}: </span>
            <span className="min-w-0 flex-1 truncate font-medium">{items[Math.min(current, items.length - 1)].title}</span>
            <span className="shrink-0 text-muted-foreground tabular-nums">{state}</span>
            <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m7 10 5 5 5-5" />
            </svg>
          </PopoverTrigger>
          <PopoverContent align="start" aria-label={title} finalFocus={false} className="w-(--anchor-width) max-w-md p-4">
            {list}
          </PopoverContent>
        </Popover>
      </nav>
    );

  return (
    <nav ref={rootRef} data-slot="table-of-contents" aria-label={title} className={cn("flex max-h-full min-h-0 w-full flex-col", className)} {...props}>
      <p className="mb-3 flex shrink-0 items-baseline justify-between gap-4 text-sm">
        <span className="font-semibold">{title}</span>
        <span className="text-muted-foreground tabular-nums">{state}</span>
      </p>
      <div className="relative min-h-0 overflow-y-auto">{list}</div>
    </nav>
  );
}
