"use client";

import { type ReactElement, type ReactNode, useEffect, useRef, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  type DropdownMenuContentProps,
  DropdownMenuItem,
  DropdownMenuLink,
  DropdownMenuSeparator,
} from "@/components/presets/dropdown-menu";

export interface AccountMenuProps extends Omit<DropdownMenuContentProps, "children"> {
  /** The button that opens the menu. */
  trigger: ReactElement;
  /** What is in the menu, above "Sign out". */
  children?: ReactNode;
  /** Pages about this person, such as their profile and the bills. */
  links?: { label: string; href: string }[];
  /** Signs the person out. Throw an error when it did not work. Without it, there is no "Sign out". */
  onSignOut?: () => Promise<unknown>;
  /** Shows an icon before "Sign out" too, for menus where every row has one. */
  hasIcons?: boolean;
  /** Is open when the page loads. The focus stays where it was, and the page behind it still works. */
  defaultOpen?: boolean;
}

/** The menu of the person who is signed in. It stays open until signing out worked, and says when it did not. */
export function AccountMenu({ trigger, children, links = [], onSignOut, hasIcons = false, defaultOpen = false, ...props }: AccountMenuProps) {
  const [open, setOpen] = useState(defaultOpen);
  /** Nobody has touched it since the page opened it. */
  const [isUntouched, setIsUntouched] = useState(defaultOpen);
  const [state, setState] = useState<"waiting" | "failed">();

  const popup = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isUntouched || !popup.current) return;
    // Nobody asked for it, so it goes away before it covers a bar at the top of the page.
    const watcher = new IntersectionObserver(([{ boundingClientRect, rootBounds }]) => rootBounds && boundingClientRect.top < rootBounds.top && setOpen(false), { rootMargin: "-64px 0px 0px", threshold: 1 });
    watcher.observe(popup.current);
    return () => watcher.disconnect();
  }, [isUntouched]);

  async function signOut() {
    if (!onSignOut || state === "waiting") return;
    setState("waiting");
    try {
      await onSignOut();
      setState(undefined);
      setOpen(false);
    } catch {
      setState("failed");
      // People may have closed it while they waited.
      setOpen(true);
    }
  }

  return (
    <DropdownMenu
      open={open}
      modal={!isUntouched}
      onOpenChange={(next) => {
        setOpen(next);
        setIsUntouched(false);
      }}
    >
      {trigger}
      {/* The menu takes initialFocus, but its types do not say so. */}
      <DropdownMenuContent ref={popup} {...(isUntouched && ({ initialFocus: false } as object))} {...props}>
        {children}
        {children && links.length > 0 && <DropdownMenuSeparator />}
        {links.map(({ label, href }) => (
          <DropdownMenuLink key={href} href={href}>
            {label}
          </DropdownMenuLink>
        ))}
        {onSignOut && (
          <>
            {(children || links.length > 0) && <DropdownMenuSeparator />}
            <DropdownMenuItem closeOnClick={false} onClick={signOut}>
              {hasIcons && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                </svg>
              )}
              {state === "waiting" ? "Signing out" : "Sign out"}
            </DropdownMenuItem>
            {state === "failed" && (
              <p role="alert" className="px-2.5 py-1.5 text-xs text-destructive">
                You are still signed in. Try again.
              </p>
            )}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
