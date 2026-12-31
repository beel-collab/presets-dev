"use client";

import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { type DocsHeading, type DocsItem, listPages } from "@/components/presets/docs-sidebar-find";
import { DocsList, Icon } from "@/components/presets/docs-sidebar-list";
import { useReading } from "@/components/presets/docs-sidebar-reading";
import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/presets/drawer";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { cn } from "@/lib/utils";

export type { DocsHeading, DocsItem };

export interface DocsVersion {
  id: string;
  label: string;
}

export interface DocsSidebarProps {
  /** All groups and pages of this version, in reading order. */
  items: DocsItem[];
  /** The address of the open page. */
  current: string;
  /** The headings of the open page. Each id is on a heading in children. */
  headings?: DocsHeading[];
  /** Your router. It gets the address after a plain click. Without it, the browser opens the link. */
  onNavigate?: (href: string) => void;
  /** With two or more, and with onVersionChange, people can switch. */
  versions?: DocsVersion[];
  version?: string;
  onVersionChange?: (id: string) => void;
  /** Your logo and the name, above the list. */
  brand?: ReactNode;
  /** The page. */
  children: ReactNode;
  className?: string;
}

const noHeadings: DocsHeading[] = [];

/** The side of a documentation website, with the page next to it. Small screens get a bar that says where people are. */
export function DocsSidebar({ items, current, headings = noHeadings, onNavigate, versions = [], version, onVersionChange, brand, children, className }: DocsSidebarProps) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const main = useRef<HTMLElement>(null);
  const side = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const filter = useRef<HTMLInputElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const { reading, choose } = useReading(main, headings, progress);
  const pages = listPages(items);
  const at = pages.findIndex(({ href }) => href === current);
  const page = pages[at];
  const here = headings.find(({ id }) => id === reading.here);

  // A new page starts at its beginning, for the eyes and for screen readers.
  const hasMoved = useRef(false);
  /** The sheet closed because people went somewhere, so the focus does not go back to its button. */
  const hasLeft = useRef(false);
  useEffect(() => {
    if (!hasMoved.current) return;
    hasMoved.current = false;
    main.current?.focus({ preventScroll: true });
    main.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [current]);

  const go = onNavigate && ((href: string) => {
    hasMoved.current = href !== current;
    hasLeft.current = true;
    setIsSheetOpen(false);
    onNavigate(href);
  });

  useEffect(() => {
    function press(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey || !filter.current?.offsetParent) return;
      if ((event.target as Element).closest?.("input, textarea, select, [contenteditable]")) return;
      event.preventDefault();
      filter.current.focus();
    }
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  }, []);

  const list = { items, current, headings, reading, onNavigate: go };
  const switcher = versions.length > 1 && onVersionChange && (
    <Select items={versions.map(({ id, label }) => ({ value: id, label }))} value={version ?? versions[0].id} onValueChange={(id) => id && onVersionChange(id)}>
      <SelectTrigger aria-label="Version" className="border-transparent bg-secondary font-medium pointer-coarse:h-11">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {versions.map(({ id, label }) => (
          <SelectItem key={id} value={id}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  return (
    <div data-slot="docs-sidebar" className={cn("@container w-full bg-background text-foreground", className)}>
      <a
        href="#docs-page"
        className="sr-only z-50 rounded-md bg-primary text-sm font-medium text-primary-foreground outline-ring focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:px-4 focus:py-2 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Skip to the page
      </a>
      <div className="mx-auto min-h-dvh max-w-7xl @4xl:grid @4xl:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="hidden text-sm @4xl:block">
          <div ref={side} className="sticky top-0 h-dvh overflow-y-auto overscroll-contain border-r px-4 pt-5 pb-10">
            {brand && <div className="mb-5 px-3">{brand}</div>}
            {switcher && <div className="mb-2.5">{switcher}</div>}
            <DocsList {...list} onHeading={choose} view={side} filterRef={filter} />
          </div>
        </aside>

        <div className="sticky top-0 z-30 bg-background @4xl:hidden">
          <Drawer open={isSheetOpen} onOpenChange={(open) => {
              hasLeft.current = false;
              setIsSheetOpen(open);
            }} side="left" snapPoints={[0.92]}>
            <DrawerTrigger className="flex h-14 w-full cursor-pointer items-center gap-3 px-4 text-left outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2">
              <span className="grid size-9 shrink-0 place-items-center rounded-md bg-secondary text-foreground">
                <Icon path="M4 7h16M4 12h16M4 17h10" />
              </span>
              <span className="sr-only">All pages. You are at: </span>
              {/* First the group and the page. Further down, the page and its part. */}
              <span key={here?.id ?? current} className="min-w-0 flex-1 transition-[opacity,translate] duration-200 motion-reduce:transition-none starting:translate-y-1 starting:opacity-0">
                <span className="block truncate text-xs leading-4 text-muted-foreground">{here ? page?.title : (page?.groups.at(-1) ?? "All pages")}</span>
                <span className="block truncate text-sm leading-5 font-semibold">{here?.title ?? page?.title}</span>
              </span>
            </DrawerTrigger>
            <DrawerContent
              finalFocus={() => {
                if (!hasLeft.current) return true;
                main.current?.focus({ preventScroll: true });
                return false;
              }}
              className="sm:w-88"
            >
              <DrawerHeader>
                <DrawerTitle>All pages</DrawerTitle>
              </DrawerHeader>
              <DrawerBody ref={sheet} className="px-3 text-sm">
                {switcher && <div className="mb-2.5">{switcher}</div>}
                <DocsList
                  {...list}
                  view={sheet}
                  onHeading={(id) => {
                    hasLeft.current = true;
                    setIsSheetOpen(false);
                    choose(id);
                  }}
                />
              </DrawerBody>
            </DrawerContent>
          </Drawer>
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-border">
            <span ref={progress} className="block size-full origin-left scale-x-0 bg-primary" />
          </span>
        </div>

        <main ref={main} id="docs-page" tabIndex={-1} className="min-w-0 scroll-mt-15 px-4 pt-6 pb-16 outline-none @2xl:px-10 @4xl:scroll-mt-0 @4xl:pt-14 @6xl:pl-20 [&_:is(h2,h3)[id]]:scroll-mt-24">
          <div className="max-w-2xl">
            {children}
            {at >= 0 && <NextPages before={pages[at - 1]} after={pages[at + 1]} onNavigate={go} />}
          </div>
        </main>
      </div>
    </div>
  );
}

function NextPages({ before, after, onNavigate }: { before?: DocsItem; after?: DocsItem; onNavigate?: (href: string) => void }) {
  if (!before && !after) return null;
  const link = (item: DocsItem) => ({
    href: item.href,
    onClick(event: MouseEvent) {
      if (!onNavigate || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      onNavigate(item.href!);
    },
  });
  return (
    <nav aria-label="Next and previous page" className="mt-16 flex flex-col gap-2 text-sm">
      {after && (
        <a {...link(after)} className="group flex items-center gap-4 rounded-2xl bg-muted p-4 outline-ring transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 sm:p-5">
          <span className="min-w-0 flex-1">
            <span className="block text-muted-foreground">Next</span>
            <span className="mt-0.5 block text-lg leading-7 font-semibold">{after.title}</span>
            {after.note && <span className="mt-0.5 block text-pretty text-muted-foreground">{after.note}</span>}
          </span>
          <Icon path="M5 12h14m-6-6 6 6-6 6" className="size-5 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" />
        </a>
      )}
      {before && (
        <a {...link(before)} className="group flex min-h-10 items-center gap-2 self-start rounded-md px-3 text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2">
          <Icon path="M19 12H5m6-6-6 6 6 6" className="transition-transform duration-200 group-hover:-translate-x-1 motion-reduce:transition-none" />
          <span>
            <span className="sr-only">Previous page: </span>
            {before.title}
          </span>
        </a>
      )}
    </nav>
  );
}
