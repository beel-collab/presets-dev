"use client";

import { type ComponentProps, type ElementType, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLink, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  title: string;
  href: string;
  icon?: ReactNode;
}

export interface BreadcrumbProps extends Omit<ComponentProps<"nav">, "children"> {
  /** From the first page to the one people are on. */
  items: BreadcrumbItem[];
  /** Your link component, such as Link from next/link. */
  link?: ElementType;
}

/** How many pages to fold away, and whether the first one stays in front of the menu. */
interface Fold {
  count: number;
  keepFirst: boolean;
}

function fold(widths: number[], menu: number, available: number): Fold {
  const [first, ...middle] = widths;
  const last = middle.pop() ?? 0;
  // A long last title gives way first, down to half of the room. After that the pages before it fold.
  const needed = Math.min(last, Math.max(available / 2, 128));
  const sum = (list: number[]) => list.reduce((total, width) => total + width, 0);
  if (first + sum(middle) + needed <= available) return { count: 0, keepFirst: true };
  // The pages closest to the current one stay the longest.
  for (let count = 1; count <= middle.length; count++) {
    if (first + menu + sum(middle.slice(count)) + needed <= available) return { count, keepFirst: true };
  }
  return { count: middle.length + 1, keepFirst: false };
}

export function Breadcrumb({ items, link: LinkPart = "a", className, ...props }: BreadcrumbProps) {
  const list = useRef<HTMLOListElement>(null);
  const [measured, setMeasured] = useState<Fold>();
  const { count, keepFirst } = measured ?? { count: 0, keepFirst: true };
  const names = items.map(({ title }) => title).join("\n");

  useLayoutEffect(() => {
    const element = list.current;
    if (!element) return;
    let widths: number[] = [];
    let menu = 0;

    function measure() {
      if (!element) return;
      // Shows every part at its full width for a moment. Nothing is painted in between.
      element.dataset.measuring = "";
      const parts = [...element.children].map((part) => Math.ceil(part.getBoundingClientRect().width));
      delete element.dataset.measuring;
      [menu] = parts.splice(1, 1);
      widths = parts;
    }
    function update() {
      if (!element || widths.length < 2) return;
      const next = fold(widths, menu, element.clientWidth);
      setMeasured((now) => (now?.count === next.count && now?.keepFirst === next.keepFirst ? now : next));
    }

    measure();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    // The titles get another width when the font arrives.
    let stopped = false;
    document.fonts.ready.then(() => {
      if (stopped) return;
      measure();
      update();
    });
    return () => {
      stopped = true;
      observer.disconnect();
    };
  }, [names]);

  const start = keepFirst ? 1 : 0;
  const folded = items.slice(start, start + count);

  function part(item: BreadcrumbItem, index: number) {
    const isLast = index === items.length - 1;
    const isFolded = index >= start && index < start + count;
    const content = (
      <>
        {item.icon}
        <span className="truncate">{item.title}</span>
      </>
    );
    return (
      <li
        key={item.href}
        data-slot="breadcrumb-item"
        className={cn(
          "flex min-w-0 items-center in-data-measuring:flex in-data-measuring:shrink-0",
          // On the server nothing is measured yet, so there the middle gives way first.
          !isLast && (measured ? "shrink-0" : index > 0 ? "shrink-99" : "shrink-2"),
          isFolded && "hidden",
        )}
      >
        {index > 0 && <Separator />}
        {isLast ? (
          <span aria-current="page" title={item.title} className={cn(text, "font-medium text-foreground")}>
            {content}
          </span>
        ) : (
          <LinkPart href={item.href} className={cn(text, "max-w-48 outline-ring transition-colors hover:text-foreground focus-visible:outline-2")}>
            {content}
          </LinkPart>
        )}
      </li>
    );
  }

  return (
    <nav aria-label="Breadcrumb" data-slot="breadcrumb" className={cn("w-full min-w-0 text-sm text-muted-foreground", className)} {...props}>
      <ol ref={list} className="-mx-1.5 flex items-center">
        {items.slice(0, 1).map(part)}
        <li className={cn("flex shrink-0 items-center in-data-measuring:flex", count === 0 && "hidden")}>
          {keepFirst && <Separator />}
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={`Show ${count} more ${count === 1 ? "page" : "pages"}`}
              className="grid h-7 w-7 cursor-pointer place-items-center rounded-sm outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 data-popup-open:bg-accent data-popup-open:text-foreground"
            >
              <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
                <path d="M5 10.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Zm7 0a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Zm7 0a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Z" />
              </svg>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="max-w-72">
              {folded.map((item) => (
                <DropdownMenuLink key={item.href} render={<LinkPart href={item.href} />}>
                  {item.icon}
                  <span className="truncate">{item.title}</span>
                </DropdownMenuLink>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </li>
        {items.slice(1).map((item, index) => part(item, index + 1))}
      </ol>
    </nav>
  );
}

const text = "flex h-7 min-w-0 items-center gap-1.5 rounded-sm px-1.5 [&_svg]:size-4 [&_svg]:shrink-0";

function Separator() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5 shrink-0 opacity-60" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}
