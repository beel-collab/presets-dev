"use client";

import { type ReactNode, useRef, useState, useSyncExternalStore } from "react";
import { CompanyMark } from "@/components/presets/company-mark";
import { languageCss, useHeldHeading } from "@/components/presets/docs-site-language";
import { DocsPageView, pageHref } from "@/components/presets/docs-site-page";
import { DocsSearch } from "@/components/presets/docs-site-search";
import type { DocsPage } from "@/components/presets/docs-site-types";
import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/presets/drawer";
import { hashPagesCss, useHashFocus, useHashPage } from "@/components/presets/hash-pages";

const never = () => () => {};
const quietLink = "rounded-sm outline-ring transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4";

export interface DocsSiteProps {
  /** The name of what you explain. */
  product: string;
  /** Your logo, as an svg or an img. It takes the place of the name on top. */
  logo?: ReactNode;
  /** All pages, in the order of the side list and of “Next”. The first one shows when the address has no page in it. */
  pages: DocsPage[];
  /** The address of your app, for the link on top. Without it, there is no link. */
  appHref?: string;
}

/** Documentation for developers. All pages and all samples are in the HTML, so everything can be read without JavaScript. */
export function DocsSite({ product, logo, pages, appHref }: DocsSiteProps) {
  const root = useRef<HTMLDivElement>(null);
  const [isListOpen, setIsListOpen] = useState(false);
  const id = useHashPage();
  const page = pages.find((one) => one.id === id) ?? (pages[0] as DocsPage | undefined);
  // The server cannot see which page the address asks for, so without JavaScript no page is marked in the list.
  const isKnown = useSyncExternalStore(never, () => true, () => false);
  useHashFocus(root);
  useHeldHeading();

  /** Goes to a page after a window over it has closed. */
  function open(href: string) {
    // The window gives the focus back to its button first. Then it goes to the title.
    setTimeout(() => {
      if (location.hash === href) dispatchEvent(new HashChangeEvent("hashchange"));
      location.hash = href;
    }, 0);
  }

  return (
    <div ref={root} id="docs" data-hash-pages className="@container min-h-dvh w-full bg-background text-foreground">
      <style href="hash-pages" precedence="default">
        {hashPagesCss}
      </style>
      <style href="docs-language" precedence="default">
        {languageCss}
      </style>
      <a
        href="#docs-main"
        onClick={(event) => {
          // The address says which page is open, so it must not change here.
          event.preventDefault();
          root.current?.querySelector("main")?.focus();
        }}
        className="sr-only z-50 rounded-md bg-primary text-sm font-medium text-primary-foreground outline-ring focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:px-4 focus:py-2 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-5 px-4 text-sm text-muted-foreground sm:px-6">
          <a href="#docs" className={`${quietLink} mr-auto flex min-w-0 items-center gap-2.5 text-base font-semibold tracking-tight text-foreground`}>
            <CompanyMark name={product} logo={logo} />
            <span className="font-normal text-muted-foreground max-[22rem]:hidden">Docs</span>
          </a>
          <DocsSearch product={product} pages={pages} onOpen={open} />
          {appHref && (
            <a href={appHref} className={`${quietLink} inline-flex min-h-9 items-center text-foreground`}>
              Dashboard
            </a>
          )}
        </div>
        <Drawer side="left" open={isListOpen} onOpenChange={setIsListOpen}>
          <DrawerTrigger className="flex h-11 w-full cursor-pointer items-center gap-2.5 border-t px-4 text-left text-sm outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2 noscript:hidden sm:px-6 @4xl:hidden">
            <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h10" />
            </svg>
            <span className="sr-only">All pages. Open now: </span>
            <span className="text-muted-foreground">{page?.group}</span>
            <span aria-hidden="true" className="text-muted-foreground">
              /
            </span>
            <span className="truncate font-medium">{page?.name}</span>
          </DrawerTrigger>
          <DrawerContent className="sm:w-80">
            <DrawerHeader>
              <DrawerTitle>All pages</DrawerTitle>
            </DrawerHeader>
            <DrawerBody>
              <PageList
                pages={pages}
                current={page}
                onOpen={(href) => {
                  setIsListOpen(false);
                  open(href);
                }}
              />
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      </header>

      <div className="mx-auto grid max-w-7xl gap-x-12 px-4 sm:px-6 @4xl:grid-cols-[13rem_minmax(0,1fr)]">
        {/* On small screens the list is behind the button in the header. Without JavaScript it is always here. */}
        <div className="hidden noscript:block @max-4xl:noscript:pt-8 @4xl:block">
          <div className="@4xl:sticky @4xl:top-16 @4xl:-ml-3 @4xl:max-h-[calc(100dvh-4rem)] @4xl:overflow-y-auto @4xl:py-10 @4xl:pl-0.5">
            <PageList pages={pages} current={isKnown ? page : undefined} />
          </div>
        </div>
        <main id="docs-main" tabIndex={-1} className="min-w-0 pt-8 pb-24 outline-none @4xl:pt-10">
          {pages.map((one) => (
            <DocsPageView key={one.id} page={one} pages={pages} />
          ))}
          {pages.length === 0 && <p className="text-muted-foreground">Nothing is written yet.</p>}
        </main>
      </div>
    </div>
  );
}

function PageList({ pages, current, onOpen }: { pages: DocsPage[]; current?: DocsPage; onOpen?: (href: string) => void }) {
  const groups = [...new Set(pages.map(({ group }) => group))];
  return (
    <nav aria-label="All pages" className="flex flex-col gap-6 text-sm">
      {groups.map((group) => (
        <div key={group}>
          <p className="px-3 font-semibold">{group}</p>
          <ul className="mt-1.5">
            {pages
              .filter((page) => page.group === group)
              .map((page) => (
                <li key={page.id}>
                  <a
                    href={pageHref(page, pages)}
                    aria-current={page === current ? "page" : undefined}
                    onClick={(event) => {
                      if (!onOpen || event.metaKey || event.ctrlKey || event.shiftKey) return;
                      event.preventDefault();
                      onOpen(pageHref(page, pages));
                    }}
                    className="flex min-h-8 items-center rounded-md px-3 text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 aria-[current]:bg-purple-soft aria-[current]:font-medium aria-[current]:text-purple-ink pointer-coarse:min-h-11"
                  >
                    {page.name}
                  </a>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
