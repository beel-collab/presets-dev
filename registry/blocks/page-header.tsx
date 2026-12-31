"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/presets/tabs";
import { cn } from "@/lib/utils";

export interface PageTab {
  value: string;
  label: string;
  /** How many things are inside. Leave it out when there is nothing to count. */
  count?: number;
  content: ReactNode;
}

export interface PageHeaderProps {
  title: string;
  /** The page above this one. */
  parent?: { label: string; href: string };
  /** The state of the page, such as a Badge. Stands beside the title. */
  status?: ReactNode;
  description?: ReactNode;
  /** Small facts, such as the place, the date and the people. */
  meta?: ReactNode;
  /** Buttons that stay at the top right, also in the small bar. */
  actions?: ReactNode;
  tabs: PageTab[];
  value?: string;
  /** The first tab when left out. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  locale?: string;
  className?: string;
}

// The title gets smaller with every pixel people scroll, and stops at the size of the small bar.
// Browsers that cannot do this move it to the small size at once, with data-small.
const css = `
@keyframes page-header-title { to { transform: translateY(-50%) scale(var(--small)); } }
[data-page-title] { transform-origin: 0 50%; }
@keyframes page-header-fade { to { opacity: 0; } }
@supports (animation-timeline: scroll()) {
  @media (prefers-reduced-motion: no-preference) {
    [data-page-title] { animation: page-header-title linear both; animation-timeline: scroll(nearest); animation-range: 0px 5.5rem; }
    [data-page-about] { animation: page-header-fade linear both; animation-timeline: scroll(nearest); animation-range: 1rem 6rem; }
  }
}
@supports not (animation-timeline: scroll()) {
  [data-page-title] { transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1); }
  [data-small] [data-page-title] { transform: translateY(-50%) scale(var(--small)); }
}
@media (prefers-reduced-motion: reduce) {
  [data-page-title] { transition: none; }
  [data-small] [data-page-title] { transform: translateY(-50%) scale(var(--small)); }
}
`;

/** The top of a page. While people scroll, the title glides into a small bar that stays with the tabs. */
export function PageHeader({
  title,
  parent,
  status,
  description,
  meta,
  actions,
  tabs,
  value: controlled,
  defaultValue = tabs[0]?.value,
  onValueChange,
  locale = "en-US",
  className,
}: PageHeaderProps) {
  const [inner, setInner] = useState(defaultValue);
  const [small, setSmall] = useState(false);
  const parentLink = useRef<HTMLDivElement>(null);
  const start = useRef<HTMLDivElement>(null);
  const value = controlled ?? inner;
  const numbers = new Intl.NumberFormat(locale);

  // The link above the title scrolls away. From then on the title is in the bar.
  useEffect(() => {
    if (!parentLink.current) return;
    const observer = new IntersectionObserver(([entry]) => setSmall(!entry.isIntersecting && entry.boundingClientRect.width > 0));
    observer.observe(parentLink.current);
    return () => observer.disconnect();
  }, []);

  function change(next: string) {
    setInner(next);
    onValueChange?.(next);
    // The new tab starts at its top, and the bar stays small when it was small.
    const place = start.current;
    if (place && place.getBoundingClientRect().top < parseFloat(getComputedStyle(place).scrollMarginTop)) place.scrollIntoView({ block: "start" });
  }

  return (
    <Tabs
      value={value}
      onValueChange={change}
      data-small={small || undefined}
      className={cn("@container block w-full [--edge:1rem] [--small:0.625] sm:[--edge:2rem] sm:[--small:0.5]", className)}
    >
      <style href="presets-page-header" precedence="default">
        {css}
      </style>
      {/* The bar. The page passes under it, and the buttons never move. */}
      <div className="sticky top-0 z-20 flex h-13 items-center justify-end gap-2 bg-background px-(--edge)">{actions}</div>
      {/* The parts of the header sit in the page itself, so each one can stick on its own. */}
      <header className="contents">
        <div ref={parentLink} className="relative z-20 -mt-13 flex h-13 w-fit max-w-[55%] items-center px-(--edge)">
          {parent && (
            <a
              href={parent.href}
              className="-ml-1 inline-flex min-w-0 items-center gap-1 rounded-sm py-1 pr-1.5 text-sm text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2"
            >
              <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m14 7-5 5 5 5" />
              </svg>
              <span className="truncate">{parent.label}</span>
            </a>
          )}
        </div>
        {/* Title and status are words on one line, not a flex row, because a sticky title cannot leave the box around it. */}
        <h1
          data-page-title
          title={title}
          className="pointer-events-none sticky top-6.5 z-20 ms-(--edge) me-[calc(0.75rem-var(--edge))] inline-block max-w-[calc(100%-2*var(--edge))] align-middle text-2xl leading-tight font-semibold tracking-tight wrap-anywhere sm:text-3xl sm:leading-tight"
        >
          <span className="line-clamp-2">{title}</span>
        </h1>
        {status && (
          <span data-page-about className="ms-(--edge) inline-flex align-middle">
            {status}
          </span>
        )}
        <div data-page-about className="px-(--edge) pt-2 pb-4">
          {description && <div className="max-w-xl text-sm text-pretty text-muted-foreground">{description}</div>}
          {meta && <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">{meta}</div>}
        </div>
      </header>
      <div ref={start} className="scroll-mt-13" />
      <TabsList
        aria-label={title}
        className="sticky top-13 z-20 w-full max-w-none gap-5 self-auto rounded-none border-0 border-b bg-background px-(--edge) py-0 [scrollbar-width:none]"
      >
        {tabs.map(({ value: tab, label, count }) => (
          <TabsTrigger key={tab} value={tab} className="h-10 pointer-coarse:h-11 gap-1.5 rounded-sm px-0 data-active:bg-transparent">
            {label}
            {count !== undefined && <span className="min-w-5 rounded-full bg-secondary px-1.5 text-center text-xs leading-5 font-normal text-muted-foreground tabular-nums">{numbers.format(count)}</span>}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map(({ value: tab, content }) => (
        // A short tab is still as high as the screen, so the bar does not jump open.
        // The scroll margin keeps what has the focus from hiding under the bar.
        <TabsContent key={tab} value={tab} className="min-h-[calc(100dvh-6rem)] px-(--edge) py-5 [:where(&_*)]:scroll-mt-28 focus-visible:-outline-offset-2">
          {content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
