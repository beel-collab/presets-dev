"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";
import { AccountMenu } from "@/components/presets/account-menu";
import { Avatar } from "@/components/presets/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLink,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/presets/dropdown-menu";
import { Kbd } from "@/components/presets/kbd";
import { ScrollArea } from "@/components/presets/scroll-area";
import { SortableList } from "@/components/presets/sortable-list";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/presets/tooltip";
import { cn } from "@/lib/utils";

export interface Page {
  label: string;
  href: string;
  /** An SVG path on a 24 by 24 grid. */
  icon: string;
  /** How many new things are there. */
  count?: number;
}
export interface Project {
  id: string;
  label: string;
  href: string;
  /** How much is done, from 0 to 1. */
  done: number;
}
export interface Workspace {
  id: string;
  name: string;
  /** A square logo, such as an svg or img. It stands in for the name. Without it, the first letter and the name show. */
  logo?: ReactNode;
  projects: Project[];
  /** The ids of projects, in the order people gave them. */
  favorites: string[];
}
export interface SidebarUser {
  name: string;
  email: string;
}

export interface SidebarContentProps {
  current: string;
  user: SidebarUser;
  accountLinks?: { label: string; href: string }[];
  onSignOut?: () => Promise<unknown>;
  pages: Page[];
  workspaces: Workspace[];
  workspaceLinks?: { label: string; href: string }[];
  workspace: Workspace;
  onWorkspaceChange: (id: string) => void;
  /** Without it, there are no stars and handles. */
  onFavoritesChange?: (ids: string[]) => void;
  /** Saves the favorites of this workspace again. Only there when they were not saved. */
  onSaveAgain?: () => void;
  narrow?: boolean;
  /** Without it, there is no button to make it narrow. */
  onNarrowChange?: () => void;
  onSearch?: () => void;
  onNavigate?: () => void;
}

// Every icon is in the middle of the first 56 pixels, so nothing moves when the sidebar gets narrow. Every text starts 40 pixels from the edge of its row, also after a larger picture.
const row =
  "relative flex h-11 w-full cursor-pointer items-center overflow-hidden gap-3 rounded-md px-3 text-left text-base text-muted-foreground outline-ring transition-colors select-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 @4xl:h-8 @4xl:text-sm aria-[current=page]:bg-secondary aria-[current=page]:font-medium aria-[current=page]:text-foreground data-popup-open:bg-accent";
const label = "min-w-0 flex-1 truncate transition-opacity duration-150 group-data-narrow/bar:opacity-0 motion-reduce:transition-none";
/** Without their names nobody can tell the projects apart, so the narrow sidebar has the pages only. They keep their place, so nothing moves. */
const wideOnly = "transition-[opacity,visibility] duration-150 group-data-narrow/bar:invisible group-data-narrow/bar:opacity-0 motion-reduce:transition-none";
/** Small buttons at the end of a row. They show up under the mouse, with the keyboard, and always on touch screens. */
const small =
  "opacity-0 transition-[opacity,color] group-hover/row:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100 motion-reduce:transition-none";

const topOf = (element?: Element | null) => element?.getBoundingClientRect().top ?? 0;

export function SidebarContent(props: SidebarContentProps) {
  const { current, user, accountLinks = [], onSignOut, pages, workspaces, workspaceLinks = [], workspace, narrow = false, onWorkspaceChange, onFavoritesChange, onSaveAgain, onNarrowChange, onSearch, onNavigate } = props;
  const root = useRef<HTMLDivElement>(null);
  const change = useRef<{ id: string; rowTop: number; projectsTop: number }>(undefined);
  const favorites = workspace.favorites.flatMap((id) => workspace.projects.find((project) => project.id === id) ?? []);
  // A favorite is only in one of the two lists, so nothing is there twice.
  const others = workspace.projects.filter(({ id }) => !workspace.favorites.includes(id));
  const findRow = (id: string) => root.current?.querySelector(`[data-favorites] li[data-id="${CSS.escape(id)}"], [data-project="${CSS.escape(id)}"]`);

  function toggleFavorite(id: string) {
    change.current = { id, rowTop: topOf(findRow(id)), projectsTop: topOf(root.current?.querySelector("[data-projects]")) };
    onFavoritesChange?.(workspace.favorites.includes(id) ? workspace.favorites.filter((one) => one !== id) : [...workspace.favorites, id]);
  }

  // The project moves from one list to the other, and the projects below make room.
  useLayoutEffect(() => {
    const from = change.current;
    change.current = undefined;
    if (!from) return;
    const moving = findRow(from.id);
    // The pressed star is gone from the old list, so the keyboard goes along.
    moving?.querySelector<HTMLElement>("[data-star]")?.focus({ preventScroll: true });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timing = { duration: 320, easing: "cubic-bezier(0.16, 1, 0.3, 1)" };
    const projects = root.current?.querySelector("[data-projects]");
    const moved = from.projectsTop - topOf(projects);
    if (moved) projects?.animate({ transform: [`translateY(${moved}px)`, "none"] }, timing);
    moving?.animate(
      [
        { transform: `translateY(${from.rowTop - topOf(moving)}px)`, backgroundColor: "var(--secondary)", zIndex: 10 },
        { transform: "none", backgroundColor: "transparent", zIndex: 10 },
      ],
      timing,
    );
  }, [workspace.favorites]);

  const link = { current, narrow, onNavigate };
  const person = (
    <>
      <Avatar name={user.name} size="sm" aria-hidden="true" />
      <span className={label}>
        <span className="block truncate text-sm leading-5 font-medium text-foreground">{user.name}</span>
        <span className="block truncate text-xs">{user.email}</span>
      </span>
    </>
  );
  const canStar = !narrow && !!onFavoritesChange;

  return (
    <TooltipProvider delay={150}>
      <div ref={root} className="flex min-h-0 flex-1 flex-col">
        <div className="shrink-0 space-y-0.5 p-2">
          <DropdownMenu>
            <DropdownMenuTrigger className={cn(row, "gap-2 px-2 text-foreground")}>
              <span className="sr-only">Workspace</span>
              <WorkspaceMark name={workspace.name} logo={workspace.logo} />
              <span className={cn(label, "font-semibold tracking-tight")}>
                <span className={cn(workspace.logo && "sr-only")}>{workspace.name}</span>
              </span>
              <SidebarIcon path="m8 10 4-4 4 4M8 14l4 4 4-4" className="text-muted-foreground group-data-narrow/bar:hidden" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
              {workspaces.map(({ id, name, logo }) => (
                <DropdownMenuItem key={id} aria-current={id === workspace.id || undefined} onClick={() => onWorkspaceChange(id)}>
                  <WorkspaceMark name={name} logo={logo} />
                  <span className="min-w-0 flex-1 truncate">{name}</span>
                  {id === workspace.id && <SidebarIcon path="M20 6 9 17l-5-5" />}
                </DropdownMenuItem>
              ))}
              {workspaceLinks.length > 0 && <DropdownMenuSeparator />}
              {workspaceLinks.map(({ label: name, href }) => (
                <DropdownMenuLink key={href} href={href}>
                  {name}
                </DropdownMenuLink>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          {onSearch && (
            <WithName name="Search" show={narrow}>
              <button type="button" onClick={onSearch} className={row}>
                <SidebarIcon path="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm2 9-4-4" />
                <span className={label}>Search</span>
                <Kbd keys="mod+k" className="group-data-narrow/bar:hidden" />
              </button>
            </WithName>
          )}
        </div>

        <ScrollArea className="flex-1">
          <nav aria-label="Main" className="px-2 pb-4">
            <ul className="space-y-0.5">
              {pages.map(({ label: name, href, icon, count }) => (
                <li key={href}>
                  <NavLink {...link} href={href} name={name} count={count} icon={<SidebarIcon path={icon} />} />
                </li>
              ))}
            </ul>

            {favorites.length > 0 && (
              <section data-favorites className={wideOnly}>
                <Heading>Favorites</Heading>
                <SortableList
                  label="Favorites"
                  items={favorites.map((project) => ({ ...project, name: project.label }))}
                  onItemsChange={(items) => onFavoritesChange?.(items.map(({ id }) => id))}
                  // The list is made of cards. Here its rows look like the links around them, with the handle at the end.
                  className={cn(
                    "grid-cols-[minmax(0,1fr)] gap-0.5 [&>li]:min-h-0 [&>li]:rounded-md [&>li]:border-0 [&>li]:p-0 [&>li>div]:py-0 [&>li:not(:has(>button[aria-pressed=true]))]:bg-transparent [&>li:has(>button[aria-pressed=true])]:bg-secondary",
                    "[&>li>button]:absolute [&>li>button]:right-1 [&>li>button]:z-10 [&>li>button]:h-8 [&>li>button]:w-6 [&>li>button]:rounded-sm",
                    "[&>li>button]:opacity-0 [&>li:hover>button]:opacity-100 [&>li>button:focus-visible]:opacity-100 pointer-coarse:[&>li>button]:w-9 pointer-coarse:[&>li>button]:opacity-100",
                    (narrow || !onFavoritesChange) && "[&>li>button]:hidden",
                  )}
                >
                  {({ id, label: name, href, done }) => (
                    <div className="group/row relative">
                      <NavLink
                        {...link}
                        href={href}
                        name={name}
                        done={done}
                        icon={<Pie done={done} />}
                        className={canStar && "group-hover/row:pr-14 group-focus-within/row:pr-14 pointer-coarse:pr-20"}
                      />
                      {canStar && <Star name={name} isOn onPress={() => toggleFavorite(id)} className="right-7 pointer-coarse:right-10" />}
                    </div>
                  )}
                </SortableList>
              </section>
            )}
            {onSaveAgain && (
              <p role="alert" className={cn(narrow && "sr-only", "px-3 py-1.5 text-sm text-destructive")}>
                Your favorites were not saved.{" "}
                <button type="button" onClick={onSaveAgain} className="cursor-pointer rounded-sm font-medium underline underline-offset-4 outline-ring focus-visible:outline-2">
                  Try again
                </button>
              </p>
            )}

            <section data-projects className={wideOnly} hidden={others.length === 0 && favorites.length > 0}>
              <Heading>Projects</Heading>
              {workspace.projects.length === 0 && <p className={cn(label, "px-3 py-1.5 text-sm text-muted-foreground")}>No projects yet</p>}
              <ul className="space-y-0.5">
                {others.map(({ id, label: name, href, done }) => (
                  <li key={id} data-project={id} className="group/row relative">
                    <NavLink
                      {...link}
                      href={href}
                      name={name}
                      done={done}
                      icon={<Pie done={done} />}
                      className={canStar && "group-hover/row:pr-9 group-focus-within/row:pr-9 pointer-coarse:pr-11"}
                    />
                    {canStar && <Star name={name} isOn={false} onPress={() => toggleFavorite(id)} className="right-1" />}
                  </li>
                ))}
              </ul>
            </section>
          </nav>
        </ScrollArea>

        <div className="shrink-0 space-y-0.5 border-t p-2 max-sm:pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {onNarrowChange && (
            <WithName name="Open sidebar" show={narrow}>
              <button type="button" onClick={onNarrowChange} aria-expanded={!narrow} className={row}>
                <SidebarIcon path="M4 5h16v14H4zM9.5 5v14" />
                <span className={label}>{narrow ? "Open sidebar" : "Only icons"}</span>
                <Kbd keys="mod+b" className="group-data-narrow/bar:hidden" />
              </button>
            </WithName>
          )}
          {accountLinks.length > 0 || onSignOut ? (
            <AccountMenu links={accountLinks} onSignOut={onSignOut} side="top" className="w-56" trigger={<DropdownMenuTrigger className={cn(row, "h-12 gap-1.5 px-1.5 @4xl:h-11")}>{person}</DropdownMenuTrigger>} />
          ) : (
            <div className="flex h-12 items-center gap-1.5 overflow-hidden px-1.5 text-muted-foreground @4xl:h-11">{person}</div>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}

interface NavLinkProps {
  href: string;
  name: string;
  icon: ReactNode;
  count?: number;
  /** How much of a project is done. Shown when people point at it. */
  done?: number;
  current: string;
  narrow: boolean;
  onNavigate?: () => void;
  className?: string | false;
}

function NavLink({ href, name, icon, count = 0, done, current, narrow, onNavigate, className }: NavLinkProps) {
  return (
    <WithName name={name} show={narrow}>
      <a href={href} title={done === undefined || narrow ? undefined : `${Math.round(done * 100)}% done`} onClick={onNavigate} aria-current={href === current ? "page" : undefined} className={cn(row, className)}>
        <span className="relative shrink-0">
          {icon}
          {/* The number has no room in the narrow sidebar, so a dot takes its place. */}
          {count > 0 && <span className="absolute -top-1 -right-1 size-2 scale-0 rounded-full bg-primary ring-2 ring-background transition-[scale] duration-200 group-data-narrow/bar:scale-100 motion-reduce:transition-none" />}
        </span>
        <span className={label}>{name}</span>
        {count > 0 && (
          <span className="min-w-5 rounded-full bg-chosen px-1.5 text-center text-xs leading-5 font-medium text-chosen-ink tabular-nums group-data-narrow/bar:opacity-0">
            {count}
            <span className="sr-only"> new</span>
          </span>
        )}
      </a>
    </WithName>
  );
}

/** Shows the name next to an icon when there is no room for words. */
function WithName({ name, show, children }: { name: string; show: boolean; children: React.ReactElement }) {
  return (
    <Tooltip disabled={!show}>
      <TooltipTrigger render={children} />
      <TooltipContent side="right">{name}</TooltipContent>
    </Tooltip>
  );
}

/** Turns into a short line in the narrow sidebar, and keeps its height. */
function Heading({ children }: { children: string }) {
  return (
    <div className="relative mt-4 flex h-8 items-center px-3">
      <h2 className="truncate text-xs font-medium text-muted-foreground transition-opacity duration-150 group-data-narrow/bar:opacity-0 motion-reduce:transition-none">{children}</h2>
      <span className="absolute left-3 h-px w-4 bg-border opacity-0 transition-opacity duration-150 group-data-narrow/bar:opacity-100 motion-reduce:transition-none" />
    </div>
  );
}

function Star({ name, isOn, onPress, className }: { name: string; isOn: boolean; onPress: () => void; className: string }) {
  return (
    <button
      type="button"
      data-star=""
      aria-label={`${name} in favorites`}
      aria-pressed={isOn}
      onClick={onPress}
      className={cn(
        "absolute inset-y-0 my-auto grid h-8 w-6 cursor-pointer place-items-center rounded-sm text-muted-foreground outline-ring hover:text-foreground focus-visible:outline-2 pointer-coarse:w-9",
        small,
        className,
      )}
    >
      <SidebarIcon
        path="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"
        className={cn("size-3.5 transition-[scale] duration-150 active:scale-75 motion-reduce:transition-none", isOn && "fill-chart-2 text-chart-2")}
      />
    </button>
  );
}

function WorkspaceMark({ name, logo }: { name: string; logo?: ReactNode }) {
  if (logo)
    return (
      <span aria-hidden="true" className="size-6 shrink-0 *:size-full">
        {logo}
      </span>
    );
  return (
    <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-sm bg-purple-soft text-xs font-semibold text-purple-ink">
      {Array.from(name)[0]}
    </span>
  );
}

/** A small circle that fills up with the work that is done. */
function Pie({ done }: { done: number }) {
  return (
    <svg viewBox="0 0 16 16" className={cn("size-4", done < 1 ? "text-primary" : "text-chart-4")} fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="4" pathLength={1} strokeDasharray={done < 1 ? `${done} 1` : undefined} transform="rotate(-90 8 8)" />
    </svg>
  );
}

export function SidebarIcon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
