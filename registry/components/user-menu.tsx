"use client";

import { Menu } from "@base-ui/react/menu";
import type { KeyboardEvent, ReactNode } from "react";
import { AccountMenu } from "@/components/presets/account-menu";
import { Avatar } from "@/components/presets/avatar";
import { type DropdownMenuContentProps, DropdownMenuLink, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { Kbd } from "@/components/presets/kbd";
import type { Theme } from "@/components/presets/theme-switcher";
import { cn } from "@/lib/utils";

export interface UserMenuLink {
  label: string;
  href: string;
  /** A small svg icon before the label. Give one to every link, or to none. */
  icon?: ReactNode;
  /** The keys that open it, such as "mod+,". Your app has to listen for them. */
  keys?: string;
  /** Opens in a new tab and shows a small arrow. */
  external?: boolean;
  /** One short fact at the end of the row, such as "12". */
  note?: string;
}

export interface UserMenuPlan {
  /** Such as "Team plan". */
  name: string;
  /** Where people change it. */
  href: string;
  /** What the link says. */
  action?: string;
  /** How much is used, from 0 to 1. Draws a bar. */
  used?: number;
  /** The same in words, such as "8,240 of 10,000 build minutes". */
  detail?: string;
}

export interface UserMenuProps extends Pick<DropdownMenuContentProps, "side" | "align"> {
  /** The person who is signed in. */
  user: { name: string; email: string; photo?: string };
  /** Pages about this person or their company. */
  links: UserMenuLink[];
  /** The plan of the account and how much of it is used. Stands above the links. */
  plan?: UserMenuPlan;
  /** More rows after the links, such as a DropdownMenuItem. */
  children?: ReactNode;
  /** The chosen theme. Without onThemeChange, there is no choice of light and dark. */
  theme?: Theme;
  onThemeChange?: (theme: Theme) => void;
  /** The words, for another language. */
  themeLabels?: Record<Theme | "title", string>;
  /** Signs the person out. Throw an error when it did not work. The menu stays open until it worked. */
  onSignOut?: () => Promise<unknown>;
  /** Shows only the picture on the button. */
  compact?: boolean;
  /** Is open when the page loads, without taking the focus. */
  defaultOpen?: boolean;
  /** For the button. */
  className?: string;
}

const themes: Record<Theme, string> = {
  light: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  dark: "M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z",
  system: "M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM8 20h8M12 16v4",
};

/** The account menu of an app: who is signed in, links, light or dark, and signing out. */
export function UserMenu({
  user,
  links,
  plan,
  children,
  theme,
  onThemeChange,
  themeLabels = { title: "Theme", light: "Light", dark: "Dark", system: "Same as the device" },
  onSignOut,
  compact = false,
  defaultOpen,
  side = "bottom",
  align = "end",
  className,
}: UserMenuProps) {
  /** The three themes stand next to each other, so the keys to the side move between them too. */
  function moveAside(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const items = [...event.currentTarget.querySelectorAll<HTMLElement>("[role=menuitemradio]")];
    const isForward = (event.key === "ArrowRight") === (getComputedStyle(event.currentTarget).direction === "ltr");
    const next = items[items.indexOf(event.target as HTMLElement) + (isForward ? 1 : -1)];
    event.preventDefault();
    next?.focus();
  }

  return (
    <AccountMenu
      onSignOut={onSignOut}
      defaultOpen={defaultOpen}
      hasIcons={links.some(({ icon }) => icon)}
      side={side}
      align={align}
      className="w-72 [&_[role=menuitem]]:min-h-10 max-w-(--available-width)"
      trigger={
        <DropdownMenuTrigger
          data-slot="user-menu"
          className={cn(
            "flex max-w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-full text-sm font-medium outline-ring transition-colors select-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 data-popup-open:bg-accent",
            compact ? "p-0.5" : "h-10 ps-1.5 pe-3",
            className,
          )}
        >
          <span className="sr-only">Account of</span>
          <Avatar name={user.name} src={user.photo} size={compact ? "default" : "sm"} aria-hidden={compact ? undefined : true} />
          {!compact && (
            <>
              <span className="min-w-0 truncate">{user.name}</span>
              <Icon path="m6 9 6 6 6-6" className="size-4 text-muted-foreground" />
            </>
          )}
        </DropdownMenuTrigger>
      }
    >
      <div className="flex items-center gap-3 px-2.5 pt-2 pb-2.5">
        <Avatar name={user.name} src={user.photo} aria-hidden="true" />
        <div className="min-w-0 text-sm">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
      </div>
      {plan && <Plan {...plan} />}
      <DropdownMenuSeparator />
      {links.map(({ label, href, icon, keys, external, note }) => (
        <DropdownMenuLink key={href} href={href} label={label} {...(external && { target: "_blank", rel: "noreferrer" })}>
          {icon}
          <span className="min-w-0 flex-1 truncate">{label}</span>
          {note && <span className="text-xs text-muted-foreground tabular-nums">{note}</span>}
          {external && <Icon path="M8 7h9v9M17 7 7 17" className="size-3.5" />}
          {keys && <Kbd keys={keys} className="text-muted-foreground max-sm:hidden" />}
        </DropdownMenuLink>
      ))}
      {children}
      {onThemeChange && (
        <>
          <DropdownMenuSeparator />
          <Menu.RadioGroup value={theme} onValueChange={onThemeChange} onKeyDown={moveAside} className="flex items-center py-1 px-2.5 text-base sm:text-sm">
            <Menu.GroupLabel className="flex-1">{themeLabels.title}</Menu.GroupLabel>
            {/* One frame around the three, so they read as one choice. */}
            <div className="flex gap-0.5 rounded-(--radius-button) bg-secondary p-0.5">
              {(Object.keys(themes) as Theme[]).map((one) => (
                <Menu.RadioItem
                  key={one}
                  value={one}
                  label={themeLabels[one]}
                  aria-label={themeLabels[one]}
                  title={themeLabels[one]}
                  closeOnClick={false}
                  className="grid size-8 cursor-pointer place-items-center rounded-(--radius-button) text-muted-foreground outline-ring transition-colors select-none data-checked:bg-background data-checked:text-foreground data-checked:shadow-sm dark:data-checked:bg-input data-highlighted:outline-2 data-highlighted:-outline-offset-2 data-highlighted:not-data-checked:text-foreground"
                >
                  <Icon path={themes[one]} className="size-4" />
                </Menu.RadioItem>
              ))}
            </div>
          </Menu.RadioGroup>
        </>
      )}
    </AccountMenu>
  );
}

function Plan({ name, href, action = "Change", used, detail }: UserMenuPlan) {
  return (
    <DropdownMenuLink href={href} label={name} className="mx-1.5 mb-1.5 block rounded-lg bg-muted px-3 py-2.5">
      <span className="flex items-baseline justify-between gap-3">
        <span className="min-w-0 truncate font-medium">{name}</span>
        <span className="shrink-0 text-xs font-medium underline decoration-foreground/30 underline-offset-4">{action}</span>
      </span>
      {used !== undefined && (
        <span aria-hidden="true" className="mt-2 block h-1.5 overflow-hidden rounded-full bg-foreground/10">
          <span className={cn("block h-full rounded-full", used >= 1 ? "bg-destructive" : "bg-chart-1")} style={{ width: `${Math.min(Math.max(used, 0), 1) * 100}%` }} />
        </span>
      )}
      {detail && <span className="mt-1.5 block text-xs text-muted-foreground tabular-nums">{detail}</span>}
    </DropdownMenuLink>
  );
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
