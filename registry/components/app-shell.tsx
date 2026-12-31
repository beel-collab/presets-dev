"use client";

import { type MouseEvent, type ReactNode, useState } from "react";
import { Button } from "@/components/presets/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/presets/dialog";
import { cn } from "@/lib/utils";

export interface AppShellProps {
  /** The logo and name. Over the side, and in the bar on small screens. */
  brand: ReactNode;
  /** The links, such as a <nav>. On small screens they move into a menu. */
  side: ReactNode;
  /** What people need on every page, such as search and the account. It stands over the page. */
  top?: ReactNode;
  /** The page. */
  children: ReactNode;
  /** The name of the menu on small screens. */
  menuLabel?: string;
  className?: string;
}

/** The frame of an app: a side, a bar and the page. Small screens get the side in a menu. */
export function AppShell({ brand, side, top, children, menuLabel = "Menu", className }: AppShellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const sideContent = (
    <>
      <div className="px-3 pt-2.5 pb-1.5">{brand}</div>
      {side}
    </>
  );

  /** A link was followed, so the menu goes away. */
  function closeAfterLink(event: MouseEvent) {
    if ((event.target as Element).closest("a[href]")) setIsOpen(false);
  }

  return (
    <div data-slot="app-shell" className={cn("@container w-full", className)}>
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary text-sm font-medium text-primary-foreground outline-ring focus:not-sr-only focus:fixed focus:start-2 focus:top-2 focus:px-4 focus:py-2 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Skip to content
      </a>
      <div className="flex min-h-dvh">
        <aside className="hidden w-60 shrink-0 border-e bg-background @4xl:block">
          <div className="sticky top-0 flex h-dvh flex-col gap-3 p-3">{sideContent}</div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className={cn("sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b bg-background px-4 @4xl:px-6", !top && "@4xl:hidden")}>
            <div className="min-w-0 @4xl:hidden">{brand}</div>
            {top && <div className="flex min-w-0 flex-1 items-center justify-end gap-2 @4xl:justify-between">{top}</div>}
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger render={<Button variant="ghost" size="icon" aria-label={menuLabel} className="-me-2 @4xl:hidden" />}>
                <svg viewBox="0 0 24 24" className="size-6!" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              </DialogTrigger>
              <DialogContent
                onClick={closeAfterLink}
                className="top-0 left-0 h-dvh max-h-none w-72 max-w-[calc(100%-3rem)] translate-x-0 translate-y-0 gap-3 rounded-none border-y-0 border-l-0 bg-background p-3 transition-[translate] duration-200 data-ending-style:-translate-x-full data-ending-style:scale-100 data-ending-style:opacity-100 data-starting-style:-translate-x-full data-starting-style:scale-100 data-starting-style:opacity-100 motion-reduce:transition-none"
              >
                <DialogTitle className="sr-only">{menuLabel}</DialogTitle>
                {sideContent}
              </DialogContent>
            </Dialog>
          </header>
          <main id="main" tabIndex={-1} className="min-w-0 flex-1 outline-none">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
