"use client";

import { Dialog } from "@base-ui/react/dialog";
import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { featureLook, FeatureWords, Group, isInside, linkLook, LinkWords, type NavigationItem } from "@/components/presets/navigation-menu";
import { cn } from "@/lib/utils";

export interface NavigationMenuPhoneProps {
  /** The same items as in the wide menu. */
  items: NavigationItem[];
  current?: string;
  /** Your logo, at the top while the menu is open. */
  brand?: ReactNode;
  /** The most important buttons. They stay at the bottom, near the thumb. */
  actions?: ReactNode;
  /** For the button that opens it, such as to hide it on wide screens. */
  className?: string;
}

const pane = "absolute inset-0 overflow-y-auto overscroll-contain px-4 pt-2 pb-6 transition-[translate,opacity] duration-350 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";

/** A button that opens the menu over the whole page. The first step shows the menus, the second one the links in it. */
export function NavigationMenuPhone({ items, current, brand, actions, className }: NavigationMenuPhoneProps) {
  const [open, setOpen] = useState(false);
  const [inside, setInside] = useState(false);
  /** The menu in the second step. It stays there while the step slides away. */
  const [shown, setShown] = useState<NavigationItem>();
  const opener = useRef<HTMLButtonElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const second = useRef<HTMLDivElement>(null);
  const pressed = useRef<HTMLButtonElement>(null);

  function goInside(item: NavigationItem, event: MouseEvent<HTMLButtonElement>) {
    pressed.current = event.currentTarget;
    flushSync(() => {
      setShown(item);
      setInside(true);
    });
    second.current?.scrollTo(0, 0);
    title.current?.focus({ preventScroll: true });
  }

  function goBack() {
    flushSync(() => setInside(false));
    pressed.current?.focus({ preventScroll: true });
  }

  /** The page behind it changes, or scrolls to another part. */
  function closeAfterLink(event: MouseEvent) {
    const newTab = event.metaKey || event.ctrlKey || event.shiftKey;
    if (!newTab && (event.target as Element).closest("a")) setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    // On a turned phone or a wider window the wide menu takes over.
    const close = () => opener.current?.getClientRects().length === 0 && setOpen(false);
    window.addEventListener("resize", close);
    return () => window.removeEventListener("resize", close);
  }, [open]);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next, details) => {
        if (!next && inside && details.reason === "escape-key") {
          details.cancel();
          goBack();
        } else setOpen(next);
      }}
      onOpenChangeComplete={(next) => !next && setInside(false)}
    >
      <Dialog.Trigger ref={opener} data-slot="navigation-menu-phone" render={<Button variant="ghost" size="icon" aria-label="Menu" className={cn("size-11", className)} />}>
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M4 8h16M4 16h16" />
        </svg>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Popup
          data-slot="navigation-menu-phone-panel"
          onClick={closeAfterLink}
          className="fixed inset-0 z-50 flex h-dvh flex-col bg-background text-foreground outline-hidden transition-[opacity,translate] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:-translate-y-2 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:-translate-y-2 data-starting-style:opacity-0 motion-reduce:transition-none"
        >
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <div className="flex h-16 shrink-0 items-center justify-between gap-4 pr-2 pl-4">
            {inside ? (
              <Button variant="ghost" className="-ml-3 h-11 px-3 text-base" onClick={goBack}>
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m14 6-6 6 6 6" />
                </svg>
                Back
              </Button>
            ) : (
              <div className="min-w-0">{brand}</div>
            )}
            <Dialog.Close render={<Button variant="ghost" size="icon" aria-label="Close menu" className="size-11" />}>
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </Dialog.Close>
          </div>
          <nav aria-label="Main" className="relative min-h-0 flex-1 overflow-hidden">
            <div inert={inside} className={cn(pane, inside && "-translate-x-1/4 opacity-0")}>
              <ul className="-mx-2 flex flex-col gap-0.5">
                {items.map((item) => {
                  const here = isInside(item, current);
                  const look = cn("flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 rounded-xl px-3 text-left text-2xl font-semibold tracking-tight outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2", here && "bg-muted");
                  const words = <span className="min-w-0 wrap-anywhere">{item.label}</span>;
                  return (
                    <li key={item.label}>
                      {item.groups || item.feature ? (
                        <button type="button" aria-current={here || undefined} onClick={(event) => goInside(item, event)} className={look}>
                          {words}
                          <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="m9 6 6 6-6 6" />
                          </svg>
                        </button>
                      ) : (
                        <a href={item.href} aria-current={here ? "page" : undefined} className={look}>
                          {words}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
            <div ref={second} inert={!inside} className={cn(pane, !inside && "translate-x-full")}>
              {shown && (
                <>
                  <h2 ref={title} tabIndex={-1} className="px-1 pb-3 text-2xl font-semibold tracking-tight outline-none">
                    {shown.label}
                  </h2>
                  <div className="-mx-1.5 flex flex-col gap-4">
                    {shown.groups?.map((group, index) => (
                      <Group key={index} label={group.label}>
                        {group.links.map((link) => (
                          <li key={link.href}>
                            <a href={link.href} aria-current={link.href === current ? "page" : undefined} className={cn(linkLook, "min-h-11")}>
                              <LinkWords {...link} />
                            </a>
                          </li>
                        ))}
                      </Group>
                    ))}
                    {shown.feature && (
                      <a href={shown.feature.href} aria-current={shown.feature.href === current ? "page" : undefined} className={cn(featureLook, "mx-2.5")}>
                        <FeatureWords {...shown.feature} />
                      </a>
                    )}
                  </div>
                </>
              )}
            </div>
          </nav>
          {actions && <div className="flex shrink-0 gap-2 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] *:h-12 *:flex-1 *:text-base">{actions}</div>}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
