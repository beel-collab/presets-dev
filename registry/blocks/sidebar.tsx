"use client";

import { type ReactNode, useId } from "react";
import { AccountMenu } from "@/components/presets/account-menu";
import { AppShell } from "@/components/presets/app-shell";
import { Avatar } from "@/components/presets/avatar";
import { CompanyMark } from "@/components/presets/company-mark";
import { DropdownMenuTrigger } from "@/components/presets/dropdown-menu";

export interface SidebarLink {
  label: string;
  href: string;
  /** An SVG path on a 24 by 24 grid. */
  icon: string;
  /** Links with the same group stand together under this name. */
  group?: string;
  /** How many things wait there, such as new orders. 0 shows nothing. */
  count?: number;
}

interface NavigationProps {
  current: string;
  links: SidebarLink[];
  bottomLinks?: SidebarLink[];
  user: { name: string; email: string; photo?: string };
  accountLinks?: { label: string; href: string }[];
  onSignOut?: () => Promise<unknown>;
}

interface LinkListProps extends Pick<NavigationProps, "current" | "links"> {
  /** Shown above the links. */
  name?: string;
}

function LinkList({ name, links, current }: LinkListProps) {
  const id = useId();
  return (
    <div>
      {name && (
        <p id={id} className="px-3 pb-1.5 text-xs font-medium @4xl:px-2.5 text-muted-foreground">
          {name}
        </p>
      )}
      <ul aria-labelledby={name ? id : undefined} className="space-y-0.5">
        {links.map(({ label, href, icon, count }) => (
          <li key={href}>
            <a
              href={href}
              aria-current={href === current ? "page" : undefined}
              className="group/link flex h-11 items-center gap-3 rounded-md px-3 text-base text-foreground/80 outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 aria-[current=page]:bg-secondary aria-[current=page]:font-medium aria-[current=page]:text-foreground @4xl:h-8 @4xl:gap-2.5 @4xl:px-2.5 @4xl:text-sm"
            >
              <svg viewBox="0 0 24 24" className="size-5 shrink-0 @4xl:size-4 text-muted-foreground group-aria-[current=page]/link:text-foreground" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={icon} />
              </svg>
              <span className="min-w-0 flex-1 truncate">{label}</span>
              {!!count && <span className="min-w-6 px-1 text-end text-xs font-medium text-muted-foreground tabular-nums">{count > 999 ? "999+" : count}</span>}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The links and account. Used in the sidebar and in the menu on small screens. */
function Navigation({ current, links, bottomLinks = [], user, accountLinks = [], onSignOut }: NavigationProps) {
  const person = (
    <>
      <Avatar name={user.name} src={user.photo} aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{user.name}</span>
        <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
      </span>
    </>
  );
  const groups = [...new Set(links.map(({ group }) => group))];
  return (
    <>
      <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col gap-3">
        <div className="-mx-3 flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-0.5">
          {groups.map((name) => (
            <LinkList key={name ?? ""} name={name} links={links.filter(({ group }) => group === name)} current={current} />
          ))}
          {bottomLinks.length > 0 && (
            <div className="mt-auto">
              <LinkList links={bottomLinks} current={current} />
            </div>
          )}
        </div>
      </nav>
      <div className="-mx-3 border-t px-3 pt-3">
        {accountLinks.length > 0 || onSignOut ? (
          <AccountMenu
            links={accountLinks}
            onSignOut={onSignOut}
            side="top"
            className="w-(--anchor-width)"
            trigger={
              <DropdownMenuTrigger className="flex w-full cursor-pointer items-center gap-3 rounded-md p-2 text-start text-sm outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 data-popup-open:bg-accent">
                {person}
                <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m8 10 4-4 4 4M8 14l4 4 4-4" />
                </svg>
              </DropdownMenuTrigger>
            }
          />
        ) : (
          <div className="flex items-center gap-3 p-2 text-sm">{person}</div>
        )}
      </div>
    </>
  );
}

export interface SidebarLayoutProps {
  /** The href of the link for the open page. */
  current: string;
  /** Your name. Without a logo, it shows in words. */
  company: string;
  /** Your logo, as an svg or an img. */
  logo?: ReactNode;
  links: SidebarLink[];
  /** Links that stay at the bottom, such as Settings and Help. */
  bottomLinks?: SidebarLink[];
  /** The person who is signed in. */
  user: { name: string; email: string; photo?: string };
  /** Pages about this person, in the menu of the account, such as their profile and the bills. */
  accountLinks?: { label: string; href: string }[];
  /** Signs the person out. Throw an error when it did not work. Without it, there is no "Sign out". */
  onSignOut?: () => Promise<unknown>;
  /** The page. */
  children: ReactNode;
  className?: string;
}

/** Everything but the page, for a screen that brings the sidebar along. */
export type SidebarFrame = Omit<SidebarLayoutProps, "children" | "className">;

/** A sidebar with the page next to it. Small screens get a top bar with a menu. */
export function SidebarLayout({ company, logo, children, className, ...navigation }: SidebarLayoutProps) {
  return (
    <AppShell
      brand={
        <p className="flex min-w-0 items-center gap-2.5 text-lg font-semibold tracking-tight">
          <CompanyMark name={company} logo={logo} className="h-7" />
        </p>
      }
      side={<Navigation {...navigation} />}
      className={className}
    >
      {children}
    </AppShell>
  );
}
