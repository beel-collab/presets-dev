"use client";

import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { buttonVariants } from "@/components/presets/button-variants";
import { cn } from "@/lib/utils";

export interface SiteHeaderLink {
  label: string;
  href: string;
}

export interface SiteHeaderProps {
  /** Your logo, such as an img with the name as alt text. */
  logo?: ReactNode;
  /** Your name in words, when you have no logo. */
  company?: string;
  /** Where the logo goes. From another page that is "/". */
  homeHref?: string;
  /** Three to five. For a part of the home page write "/#prices", so it also works from other pages. */
  links?: SiteHeaderLink[];
  /** The one button. */
  action?: SiteHeaderLink;
  /** The address of the page that is open, to mark its link. */
  current?: string;
  /** "center" has the links in the middle, "start" has them next to the logo. */
  layout?: "center" | "start";
  /** Something small before the button, such as a theme switcher. */
  children?: ReactNode;
  /** Another ground, such as "bg-background" for one you cannot see through, or "on-brand" for your color. */
  className?: string;
}

export function SiteHeader({ logo, company, homeHref = "/", links = [], action, current, layout = "center", children, className }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const menuButton = useRef<HTMLButtonElement>(null);

  function closeOnEscape(event: KeyboardEvent) {
    if (event.key !== "Escape" || !open) return;
    setOpen(false);
    menuButton.current?.focus();
  }

  return (
    <header className={cn("@container sticky top-0 z-40 w-full bg-background/90 px-4 backdrop-blur-md", className)} onKeyDown={closeOnEscape}>
      <div className={cn("mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 @min-[46rem]:grid", layout === "center" ? "@min-[46rem]:grid-cols-[1fr_auto_1fr]" : "@min-[46rem]:grid-cols-[auto_1fr_auto] @min-[46rem]:gap-8")}>
        <a href={homeHref} className="flex items-center gap-2 justify-self-start rounded-sm text-lg font-semibold tracking-tight outline-ring focus-visible:outline-2 focus-visible:outline-offset-4">
          {logo ?? company}
        </a>

        <nav aria-label="Main" className="hidden @min-[46rem]:block">
          <ul className="flex items-center gap-1">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} aria-current={link.href === current ? "page" : undefined} className={cn(buttonVariants({ variant: "ghost" }), "aria-[current=page]:bg-accent")}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 justify-self-end">
          {children}
          {action && (
            <a href={action.href} className={buttonVariants()}>
              {action.label}
            </a>
          )}
          {links.length > 0 && (
            <Button
              ref={menuButton}
              variant="ghost"
              size="icon"
              className="@min-[46rem]:hidden"
              aria-label="Menu"
              aria-expanded={open}
              aria-controls={menuId}
              onClick={() => setOpen(!open)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d={open ? "M18 6 6 18M6 6l12 12" : "M4 8h16M4 16h16"} />
              </svg>
            </Button>
          )}
        </div>
      </div>

      <nav
        id={menuId}
        aria-label="Main"
        hidden={!open}
        className="-mx-4 max-h-[calc(100dvh-4rem)] overflow-y-auto border-y bg-background p-2 @min-[46rem]:hidden"
      >
        <ul>
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                aria-current={link.href === current ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={cn(buttonVariants({ variant: "ghost" }), "aria-[current=page]:bg-accent h-11 w-full justify-start px-2 text-base focus-visible:-outline-offset-2")}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
