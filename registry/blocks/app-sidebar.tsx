"use client";

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { type Page, SidebarContent, SidebarIcon, type SidebarUser, type Workspace } from "@/components/presets/app-sidebar-content";
import { Button } from "@/components/presets/button";
import { type CommandGroup, CommandMenu } from "@/components/presets/command-menu";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@/components/presets/drawer";
import { cn } from "@/lib/utils";

/** For somebody who is in no workspace yet. */
const noWorkspace: Workspace = { id: "", name: "No workspace yet", projects: [], favorites: [] };

function goTo(href: string) {
  // Replace with your router, such as router.push(href) in Next.js.
  window.location.href = href;
}

export interface AppSidebarProps {
  /** The href of the page or project that is open. */
  current: string;
  /** The person who is signed in. */
  user: SidebarUser;
  /** Pages about this person, in the menu of the account, such as their profile and the bills. */
  accountLinks?: { label: string; href: string }[];
  /** Signs the person out. Throw an error when it did not work. Without it, there is no "Sign out". */
  onSignOut?: () => Promise<unknown>;
  /** The main pages. */
  pages: Page[];
  /** The workspaces with their projects. */
  workspaces: Workspace[];
  /** Pages about workspaces, under their names, such as one to add a new one. */
  workspaceLinks?: { label: string; href: string }[];
  /** Saves the ids of the favorites in their new order. Throw an error when it did not work. Without it, there are no stars and handles. */
  onSaveFavorites?: (workspace: string, favorites: string[]) => Promise<unknown>;
  /** The page. */
  children: ReactNode;
  /** Starts with only the icons. */
  defaultNarrow?: boolean;
  /** Called when people make it narrow or wide. Save it, such as in a cookie, and pass it as defaultNarrow. */
  onNarrowChange?: (narrow: boolean) => void;
  className?: string;
}

/** Everything but the page, for a screen that brings the sidebar along. */
export type AppSidebarFrame = Omit<AppSidebarProps, "children" | "className">;

/** A sidebar for a whole product, with the page next to it. Small screens get a top bar and a sheet. */
export function AppSidebar({
  current,
  user,
  accountLinks,
  onSignOut,
  pages,
  workspaces: given,
  workspaceLinks,
  onSaveFavorites,
  children,
  defaultNarrow = false,
  onNarrowChange,
  className,
}: AppSidebarProps) {
  // Only the favorites that people changed here, by workspace. The rest comes from the props, so new projects show up.
  const [changed, setChanged] = useState<Record<string, string[]>>({});
  /** The workspaces whose favorites were not saved. */
  const [unsaved, setUnsaved] = useState<string[]>([]);
  const lastSave = useRef<Promise<unknown>>(Promise.resolve());
  const newest = useRef<Record<string, string[]>>({});
  const [workspaceId, setWorkspaceId] = useState(given[0]?.id);
  const [narrow, setNarrow] = useState(defaultNarrow);
  const [isSearching, setIsSearching] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const page = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const pageLeft = useRef<number>(undefined);
  const workspaces = given.map((one) => ({ ...one, favorites: changed[one.id] ?? one.favorites }));
  const workspace = workspaces.find(({ id }) => id === workspaceId) ?? workspaces[0] ?? noWorkspace;

  function changeNarrow() {
    // Stars and handles go away in the narrow sidebar. Focus moves to the project they belong to.
    const active = document.activeElement;
    if (!narrow && active?.matches("li button") && bar.current?.contains(active)) active.closest("li")?.querySelector("a")?.focus();
    pageLeft.current = page.current?.getBoundingClientRect().left;
    setNarrow(!narrow);
    onNarrowChange?.(!narrow);
  }

  // The page takes its new width at once and slides into place. Changing the width in every frame would be slow.
  useLayoutEffect(() => {
    const from = pageLeft.current;
    pageLeft.current = undefined;
    if (from === undefined || !page.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const distance = from - page.current.getBoundingClientRect().left;
    page.current.animate({ transform: [`translateX(${distance}px)`, "none"] }, { duration: 260, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
  }, [narrow]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey || event.key.toLowerCase() !== "b") return;
      // In a text, these keys make letters bold.
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, [contenteditable]")) return;
      event.preventDefault();
      if (!event.repeat) changeNarrow();
    }
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  });

  function changeFavorites(favorites: string[]) {
    const { id } = workspace;
    newest.current[id] = favorites;
    setChanged((all) => ({ ...all, [id]: favorites }));
    setUnsaved((all) => all.filter((one) => one !== id));
    // One after the other, so an older order never arrives last.
    lastSave.current = lastSave.current
      .then(() => onSaveFavorites?.(id, favorites))
      .catch(() => {
        if (newest.current[id] === favorites) setUnsaved((all) => [...all, id]);
      });
  }

  const searchable: CommandGroup[] = [
    {
      title: "Pages",
      items: pages.map(({ label, href, icon }) => ({ id: href, title: label, icon: <SidebarIcon path={icon} />, onSelect: () => goTo(href) })),
    },
    { title: "Projects", items: workspace.projects.map(({ label, href }) => ({ id: href, title: label, onSelect: () => goTo(href) })) },
  ];

  const content = {
    current,
    user,
    accountLinks,
    onSignOut,
    pages,
    workspaces,
    workspaceLinks,
    workspace,
    onWorkspaceChange: setWorkspaceId,
    onFavoritesChange: onSaveFavorites && changeFavorites,
    onSaveAgain: unsaved.includes(workspace.id) ? () => changeFavorites(workspace.favorites) : undefined,
  };

  return (
    <div className={cn("@container w-full", className)}>
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary text-sm font-medium text-primary-foreground outline-ring focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:px-4 focus:py-2 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Skip to content
      </a>
      <div className="flex min-h-dvh flex-col overflow-x-clip @4xl:flex-row">
        {/* This box has its new width at once. The sidebar inside glides to it, over the page. */}
        <div className={cn("relative z-30 hidden shrink-0 @4xl:block", narrow ? "w-14" : "w-60")}>
          <aside
            ref={bar}
            data-narrow={narrow || undefined}
            className="group/bar sticky top-0 flex h-dvh w-60 flex-col overflow-hidden border-r bg-background transition-[width] duration-260 ease-[cubic-bezier(0.16,1,0.3,1)] data-narrow:w-14 motion-reduce:transition-none"
          >
            <SidebarContent {...content} narrow={narrow} onNarrowChange={changeNarrow} onSearch={() => setIsSearching(true)} />
          </aside>
        </div>

        <header className="sticky top-0 z-40 flex h-14 items-center gap-1 border-b bg-background px-2 @4xl:hidden">
          <Drawer side="left" snapPoints={[0.92]} open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <DrawerTrigger render={<Button variant="ghost" size="icon" className="size-10 pointer-coarse:size-11" aria-label="Menu" />}>
              <SidebarIcon path="M4 8h16M4 16h16" />
            </DrawerTrigger>
            <DrawerContent showCloseButton={false} className="sm:w-72">
              <DrawerTitle className="sr-only">Menu</DrawerTitle>
              <SidebarContent {...content} onNavigate={() => setIsSheetOpen(false)} />
            </DrawerContent>
          </Drawer>
          <p className="flex min-w-0 flex-1 items-center font-semibold tracking-tight">
            {workspace.logo && (
              <span aria-hidden="true" className="size-8 shrink-0 *:size-full">
                {workspace.logo}
              </span>
            )}
            <span className={workspace.logo ? "sr-only" : "truncate"}>{workspace.name}</span>
          </p>
          <Button variant="ghost" size="icon" className="size-10 pointer-coarse:size-11" aria-label="Search" onClick={() => setIsSearching(true)}>
            <SidebarIcon path="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm2 9-4-4" />
          </Button>
        </header>

        <div ref={page} className="min-w-0 flex-1">
          <main id="main" tabIndex={-1} className="outline-none [:where(&_*)]:scroll-mt-16">
            {children}
          </main>
        </div>
      </div>
      <CommandMenu groups={searchable} placeholder="Search pages and projects" open={isSearching} onOpenChange={setIsSearching} />
    </div>
  );
}
