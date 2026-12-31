"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { type KeyboardEvent, type MouseEvent, type ReactNode, type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { type DocsHeading, type DocsItem, findItems, type FoundItem, listPages, markParts, splitWords } from "@/components/presets/docs-sidebar-find";
import type { Reading } from "@/components/presets/docs-sidebar-reading";
import { SearchField } from "@/components/presets/search-field";
import { cn } from "@/lib/utils";

const row =
  "group/row relative flex min-h-8 w-full min-w-0 items-center gap-2 rounded-md px-3 py-1.5 text-left outline-ring transition-colors duration-100 hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none pointer-coarse:min-h-11";
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export interface DocsListProps {
  items: DocsItem[];
  current: string;
  headings: DocsHeading[];
  reading: Reading;
  /** Called for a plain click on a page. Without it, the browser follows the link. */
  onNavigate?: (href: string) => void;
  onHeading: (id: string) => void;
  /** The part that scrolls. The open page is brought into view there. */
  view: RefObject<HTMLElement | null>;
  filterRef?: RefObject<HTMLInputElement | null>;
}

/** The filter and all pages. The parts of the open page are right below it, on a line that shows what is on the screen. */
export function DocsList({ items, current, headings, reading, onNavigate, onHeading, view, filterRef }: DocsListProps) {
  const [filter, setFilter] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const words = splitWords(filter);
  const shown = words.length ? findItems(items, words) : items;
  const found = words.length ? listPages(shown).length : 0;
  const path = listPages(items).find(({ href }) => href === current)?.groups.join("/") ?? "";
  /** The groups people opened or closed. The others are open at the first level, and where the open page is. */
  const [isOpen, setIsOpen] = useState<Record<string, boolean>>({});
  const [last, setLast] = useState(current);
  if (last !== current) {
    setLast(current);
    // A new page is never inside of a closed group.
    setIsOpen((old) => Object.fromEntries(Object.entries(old).filter(([key, open]) => open || !`${path}/`.startsWith(`${key}/`))));
  }

  // Shows the open page in the list, without moving the page itself.
  useEffect(() => {
    const area = view.current;
    const active = list.current?.querySelector<HTMLElement>("[aria-current=page]");
    if (!area || !active) return;
    const outer = area.getBoundingClientRect();
    const inner = active.getBoundingClientRect();
    const isAway = inner.top < outer.top + 40 || inner.bottom > outer.bottom - 40;
    if (isAway) area.scrollBy(0, inner.top - outer.top - outer.height / 3);
  }, [current, view]);

  function press(event: KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    const rows = [...(list.current?.querySelectorAll<HTMLElement>("a, button") ?? [])].filter((one) => one.offsetParent);
    const at = rows.indexOf(document.activeElement as HTMLElement);
    if (event.key === "Enter" && at < 0 && words.length) {
      event.preventDefault();
      return rows.find((one) => one.matches("a"))?.click();
    }
    if (!step) return;
    event.preventDefault();
    if (at + step < 0) filterRef?.current?.focus();
    else rows[at + step]?.focus();
  }

  function follow(event: MouseEvent, href: string) {
    // A new tab or window is for the browser.
    if (!onNavigate || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onNavigate(href);
  }

  function draw(all: FoundItem[], level: number, parent: string): ReactNode {
    return (
      <ul className={cn(level === 0 ? "flex flex-col gap-5" : "pt-0.5", level > 1 && "ml-3 border-l pl-1.5")}>
        {all.map((item) => {
          const key = parent ? `${parent}/${item.title}` : item.title;
          if (item.items) {
            const open = words.length > 0 || (isOpen[key] ?? (level === 0 || `${path}/`.startsWith(`${key}/`)));
            return (
              <li key={key}>
                <Collapsible.Root open={open} onOpenChange={(next) => setIsOpen((old) => ({ ...old, [key]: next }))}>
                  <Collapsible.Trigger className={cn(row, "cursor-pointer justify-between", level === 0 ? "font-semibold text-foreground" : "text-muted-foreground")}>
                    <span className="min-w-0">
                      <Marked text={item.title} words={words} />
                    </span>
                    <Icon path="m9 6 6 6-6 6" className="size-3.5 text-muted-foreground transition-transform duration-200 group-data-panel-open/row:rotate-90 motion-reduce:transition-none" />
                  </Collapsible.Trigger>
                  <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
                    {draw(item.items, level + 1, key)}
                  </Collapsible.Panel>
                </Collapsible.Root>
              </li>
            );
          }
          const isCurrent = item.href === current;
          return (
            <li key={item.href}>
              <a
                href={item.href}
                aria-current={isCurrent ? "page" : undefined}
                onClick={(event) => follow(event, item.href!)}
                className={cn(row, "flex-col items-start justify-center gap-0", isCurrent ? "bg-secondary font-medium text-foreground" : "text-muted-foreground")}
              >
                <Marked text={item.title} words={words} />
                {item.because && (
                  <span className="text-xs font-normal opacity-85">
                    <Marked text={item.because} words={words} />
                  </span>
                )}
              </a>
              {isCurrent && headings.length > 0 && !words.length && <Headings key={current} headings={headings} reading={reading} onHeading={onHeading} />}
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div onKeyDown={press}>
      <SearchField ref={filterRef} aria-label="Filter pages" placeholder="Filter pages" value={filter} onValueChange={setFilter} className="mb-5" />
      <p role="status" className="sr-only">
        {words.length > 0 && found > 0 && `${found} ${found === 1 ? "page" : "pages"}`}
      </p>
      <nav aria-label="All pages">
        <div ref={list}>{draw(shown, 0, "")}</div>
        {words.length > 0 && !found && (
          <p role="status" className="px-3 text-pretty text-muted-foreground">
            No page has <span className="font-medium wrap-anywhere text-foreground">{filter.trim()}</span> in it. Try one word less.
          </p>
        )}
      </nav>
    </div>
  );
}

function Headings({ headings, reading, onHeading }: Pick<DocsListProps, "headings" | "reading" | "onHeading">) {
  const list = useRef<HTMLUListElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const { from, to, here } = reading;

  // The colored line is always there in full, and only a part of it shows. That part glides.
  useBrowserLayoutEffect(() => {
    const element = list.current;
    if (!element) return;
    function place() {
      if (!element || !line.current) return;
      const rows = [...element.children] as HTMLElement[];
      // On a new page, the numbers can be the ones of the old page for a moment.
      const [first, last] = [rows[from], rows[to]];
      line.current.style.opacity = first && last ? "1" : "0";
      if (first && last) line.current.style.clipPath = `inset(${first.offsetTop + 5}px 0 ${element.offsetHeight - last.offsetTop - last.offsetHeight + 5}px 0 round 2px)`;
    }
    place();
    const observer = new ResizeObserver(place);
    observer.observe(element);
    return () => observer.disconnect();
  }, [from, to, headings]);

  return (
    <div className="grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:grid-rows-[0fr] starting:opacity-0">
      <div className="min-h-0 overflow-hidden">
        <div role="group" aria-label="On this page" className="relative my-1.5 ml-3">
          <span aria-hidden="true" className="absolute inset-y-0 left-0 w-0.5 rounded-full bg-border" />
          <span ref={line} aria-hidden="true" className="absolute inset-y-0 left-0 w-0.5 bg-primary opacity-0 transition-[clip-path,opacity] duration-250 ease-out motion-reduce:transition-none" />
          <ul ref={list} className="relative">
            {headings.map(({ id, title }, index) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={here === id ? "location" : undefined}
                  onClick={() => onHeading(id)}
                  className={cn(row, "ml-1.5 w-[calc(100%-0.375rem)] text-xs leading-5", index >= from && index <= to ? "text-foreground" : "text-muted-foreground")}
                >
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Marked({ text, words }: { text: string; words: string[] }) {
  if (!words.length) return text;
  return (
    <span>
      {markParts(text, words).map((part, index) =>
        part.isFound ? (
          <mark key={index} className="rounded-[3px] bg-yellow-soft text-yellow-ink">
            {part.text}
          </mark>
        ) : (
          part.text
        ),
      )}
    </span>
  );
}

export function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
