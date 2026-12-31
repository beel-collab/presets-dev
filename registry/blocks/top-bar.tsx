"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";
import { AccountMenu } from "@/components/presets/account-menu";
import { Avatar } from "@/components/presets/avatar";
import { CompanyMark } from "@/components/presets/company-mark";
import { type CommandGroup, CommandMenu } from "@/components/presets/command-menu";
import { DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { Kbd } from "@/components/presets/kbd";
import { cn } from "@/lib/utils";

export interface TopBarPage {
  label: string;
  href: string;
  /** An SVG path on a 24 by 24 grid. Phones show it over the label. */
  icon: string;
}

function goTo(href: string) {
  // Replace with your router, such as router.push(href) in Next.js.
  window.location.href = href;
}

export interface TopBarProps {
  /** The href of the page that is open. */
  current: string;
  /** Your name. Without a logo, it shows in words. */
  company: string;
  /** Your logo, as an svg or an img. */
  logo?: ReactNode;
  /** Two to five pages fit, with short names. */
  pages: TopBarPage[];
  /** The person who is signed in. */
  user: { name: string; email: string };
  /** Pages about this person, in the menu of the account, such as their profile and the bills. */
  accountLinks?: { label: string; href: string }[];
  /** Signs the person out. Throw an error when it did not work. Without it, there is no "Sign out". */
  onSignOut?: () => Promise<unknown>;
  /** What people can search for, next to the pages. */
  search?: CommandGroup[];
  /** One button that people need on every page. */
  action?: ReactNode;
  /** The page. */
  children: ReactNode;
  className?: string;
}

/** Everything but the page, for a screen that brings the bar along. */
export type TopBarFrame = Omit<TopBarProps, "children" | "className" | "action">;

/** A bar on top with the page under it. On phones, the links move to the bottom, close to the thumb. */
export function TopBar({
  current,
  company,
  logo,
  pages,
  user,
  accountLinks,
  onSignOut,
  search = [],
  action,
  children,
  className,
}: TopBarProps) {
  const searchable: CommandGroup[] = [
    { title: "Pages", items: pages.map(({ label, href, icon }) => ({ id: href, title: label, icon: <Icon path={icon} />, onSelect: () => goTo(href) })) },
    ...search,
  ];

  return (
    <div className={cn("@container w-full", className)}>
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary text-sm font-medium text-primary-foreground outline-ring focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:px-4 focus:py-2 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Skip to content
      </a>
      <div className="flex min-h-dvh flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-6 border-b bg-background px-4 @2xl:px-5">
          <a
            href={pages[0]?.href ?? "/"}
            className="flex min-w-0 items-center gap-2.5 rounded-sm font-semibold tracking-tight outline-ring focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            <CompanyMark name={company} logo={logo} />
          </a>
          <Links pages={pages} current={current} className="hidden h-full @2xl:block" />
          <div className="ml-auto flex shrink-0 items-center gap-2 @2xl:gap-3">
            <CommandMenu
              groups={searchable}
              placeholder="Search"
              trigger={
                <button
                  type="button"
                  className="flex h-8 pointer-coarse:h-9 w-8 cursor-pointer items-center justify-center gap-2 rounded-(--radius-button) text-sm text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 @4xl:w-52 @4xl:justify-start @4xl:border @4xl:border-input @4xl:px-3"
                >
                  <Icon path="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm2 9-4-4" />
                  <span className="sr-only @4xl:not-sr-only">Search</span>
                  <Kbd keys="mod+k" className="ml-auto hidden @4xl:inline-flex" />
                </button>
              }
            />
            {action}
            <AccountMenu
              links={accountLinks}
              onSignOut={onSignOut}
              align="end"
              className="w-56"
              trigger={
                <DropdownMenuTrigger className="-mr-1 grid size-8 pointer-coarse:size-9 shrink-0 cursor-pointer place-items-center rounded-full outline-ring transition-colors hover:bg-accent focus-visible:outline-2 data-popup-open:bg-accent">
                  <span className="sr-only">Account of</span>
                  <Avatar name={user.name} size="sm" />
                </DropdownMenuTrigger>
              }
            >
              <div className="px-2 py-1.5 text-sm">
                <p className="truncate font-medium">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              </div>
            </AccountMenu>
          </div>
        </header>

        {/* The scroll margin keeps what has the focus from hiding under the bars. */}
        <main id="main" tabIndex={-1} className="min-w-0 flex-1 outline-none [:where(&_*)]:scroll-my-16">
          {children}
        </main>

        <Links
          pages={pages}
          current={current}
          tabs
          className="sticky bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)] @2xl:hidden"
        />
      </div>
    </div>
  );
}

/** The links. The line at the open page glides there from the page before. */
function Links({ pages, current, tabs = false, className }: { pages: TopBarPage[]; current: string; tabs?: boolean; className?: string }) {
  const nav = useRef<HTMLElement>(null);
  const before = useRef(current);

  useLayoutEffect(() => {
    const find = (href: string) => nav.current?.querySelector(`[data-page="${CSS.escape(href)}"]`)?.getBoundingClientRect();
    const [from, to] = [find(before.current), find(current)];
    before.current = current;
    // The links for the other screen size are hidden, so they have no width.
    if (!from?.width || !to?.width || from.left === to.left || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const distance = from.left + from.width / 2 - to.left - to.width / 2;
    nav.current?.querySelector("[data-line]")?.animate(
      { transform: [`translateX(${distance}px) scaleX(${tabs ? 1 : from.width / to.width})`, "none"] },
      { duration: 280, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
    );
  }, [current, tabs]);

  return (
    <nav ref={nav} aria-label="Main" className={className}>
      <ul className={cn("flex h-full", tabs && "h-14")}>
        {pages.map(({ label, href, icon }) => {
          const isCurrent = href === current;
          return (
            <li key={href} className={cn("h-full", tabs && "min-w-0 flex-1")}>
              <a
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "relative flex h-full items-center px-3 font-medium text-muted-foreground outline-ring transition-colors select-none hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-4 aria-[current=page]:text-foreground",
                  tabs ? "flex-col justify-center gap-1 px-1 text-xs" : "text-sm",
                )}
              >
                {tabs && <Icon path={icon} className="size-5" />}
                <span data-page={href} className="max-w-full truncate">
                  {label}
                </span>
                {isCurrent && (
                  <span
                    data-line
                    className={cn("absolute h-0.5 bg-primary", tabs ? "inset-x-0 -top-px mx-auto w-10" : "inset-x-3 -bottom-px")}
                  />
                )}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
