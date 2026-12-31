"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { Dialog } from "@base-ui/react/dialog";
import { type KeyboardEvent, type ReactElement, type ReactNode, useEffect, useRef, useState } from "react";
import { matchTitle } from "@/components/presets/command-search";
import { Kbd } from "@/components/presets/kbd";
import { cn } from "@/lib/utils";

export interface CommandItem {
  /** Must be unique in the whole menu. */
  id: string;
  title: string;
  icon?: ReactNode;
  /** A few quiet words after the title. */
  hint?: string;
  /** Other words people may search for. */
  keywords?: string;
  /** Shown on the right, such as "mod+n" or "g i". You have to listen for the keys yourself. */
  shortcut?: string;
  /** Shows a check, for the choice that is on now. */
  checked?: boolean;
  /** Runs after the menu closes. */
  onSelect?: () => void;
  /** Opens a page of its own instead. Its items are also found from the first page. */
  groups?: CommandGroup[];
}

export interface CommandGroup {
  title?: string;
  items: CommandItem[];
  /** Your server already searched these, so they show in the order you give them. */
  searched?: boolean;
}

export interface CommandMenuProps {
  groups: CommandGroup[];
  /** The element that opens it, such as a Button. */
  trigger?: ReactElement;
  /** Opens it with ⌘K on a Mac and Ctrl K elsewhere. */
  hotkey?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  placeholder?: string;
  /** The ids of the last used items, newest first, when you save them yourself. */
  recent?: string[];
  onRecentChange?: (ids: string[]) => void;
  /** Called when people type, to search on your server. */
  onSearchChange?: (search: string) => void;
  /** Set it while your server searches. */
  loading?: boolean;
  className?: string;
}

interface Row extends CommandItem {
  letters: number[];
  score: number;
  /** The names of the pages it is on, seen from here. */
  path: string[];
}
interface Section {
  title?: string;
  items: Row[];
}

const asRow = (item: CommandItem): Row => ({ ...item, letters: [], score: 0, path: [] });

/** Every item that matches, best first. The group with the best match comes first. */
function find(groups: CommandGroup[], search: string): Section[] {
  function match(item: CommandItem, group: string, path: string[]): Row[] {
    const own = matchTitle(search, item.title, [item.keywords, group, ...path].join(" "));
    const inside = item.groups?.flatMap((page) => page.items.flatMap((child) => match(child, "", [...path, item.title]))) ?? [];
    // The page itself goes before what is on it.
    return own ? [{ ...item, ...own, path }, ...inside.map((row) => ({ ...row, score: row.score - 1 }))] : inside;
  }
  const best = (section: Section) => section.items[0]?.score ?? 0;
  const matched = groups
    .filter((group) => !group.searched)
    .map(({ title, items }) => ({ title, items: items.flatMap((item) => match(item, title ?? "", [])).sort((a, b) => b.score - a.score) }))
    .sort((a, b) => best(b) - best(a));
  const searched = groups.filter((group) => group.searched).map(({ title, items }) => ({ title, items: items.map(asRow) }));
  return [...matched, ...searched].filter(({ items }) => items.length > 0);
}

function allRows(groups: CommandGroup[], path: string[] = []): Row[] {
  return groups.flatMap(({ items }) =>
    items.flatMap((item) => [{ ...asRow(item), path }, ...allRows(item.groups ?? [], [...path, item.title])]),
  );
}

export function CommandMenu({
  groups,
  trigger,
  hotkey = true,
  open: openProp,
  onOpenChange,
  placeholder = "Search or run a command",
  recent: recentProp,
  onRecentChange,
  onSearchChange,
  loading = false,
  className,
}: CommandMenuProps) {
  const [innerOpen, setInnerOpen] = useState(false);
  const [innerRecent, setInnerRecent] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  // The ids of the open pages, from the first to the current one.
  const [path, setPath] = useState<string[]>([]);
  const [direction, setDirection] = useState<"in" | "out">();
  const [height, setHeight] = useState<number>();
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const open = openProp ?? innerOpen;
  const recent = recentProp ?? innerRecent;

  let page: CommandItem | undefined;
  for (const id of path) page = allRows(page?.groups ?? groups).find((item) => item.id === id) ?? page;
  const shown = page?.groups ?? groups;
  const query = search.trim();
  let sections: Section[];
  if (query) {
    sections = find(shown, query);
  } else {
    const rows = page ? [] : allRows(groups);
    const last = recent.flatMap((id) => rows.find((row) => row.id === id) ?? []).slice(0, 3);
    const lastIds = last.map(({ id }) => id);
    sections = [
      { title: "Recent", items: last },
      ...shown.map(({ title, items }) => ({ title, items: items.filter((item) => !lastIds.includes(item.id)).map(asRow) })),
    ].filter(({ items }) => items.length > 0);
  }
  const count = sections.reduce((sum, { items }) => sum + items.length, 0);

  function changeOpen(next: boolean) {
    setInnerOpen(next);
    onOpenChange?.(next);
  }

  function changeSearch(next: string) {
    setSearch(next);
    onSearchChange?.(next);
    list.current?.scrollTo(0, 0);
  }

  function goTo(next: string[]) {
    setDirection(next.length > path.length ? "in" : "out");
    setPath(next);
    changeSearch("");
  }

  function select(item: Row) {
    // While the menu fades out it still takes keys, so a second Enter would do the same thing twice.
    if (!open) return;
    if (item.groups) {
      goTo([...path, item.id]);
      return;
    }
    const next = [item.id, ...recent.filter((id) => id !== item.id)].slice(0, 10);
    setInnerRecent(next);
    onRecentChange?.(next);
    changeOpen(false);
    item.onSelect?.();
  }

  useEffect(() => {
    if (!hotkey) return;
    function onKeyDown(event: globalThis.KeyboardEvent) {
      // On a Mac, Ctrl K already deletes the rest of a line.
      const mod = /mac|iphone|ipad/i.test(navigator.platform) ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
      if (!mod || event.shiftKey || event.altKey || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      if (!event.repeat) changeOpen(!open);
    }
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  });

  /** The Back button can go away, so the focus goes to the search. */
  function goBack() {
    goTo(path.slice(0, -1));
    input.current?.focus();
  }

  function onInputKeyDown(event: KeyboardEvent) {
    if (path.length === 0) return;
    if (event.key === "Escape" || (event.key === "Backspace" && search === "")) {
      event.preventDefault();
      event.stopPropagation();
      goTo(path.slice(0, -1));
    }
  }

  function watchHeight(element: HTMLDivElement | null) {
    if (!element) return;
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={changeOpen}
      onOpenChangeComplete={(isOpen) => {
        if (isOpen) return;
        setPath([]);
        setDirection(undefined);
        setHeight(undefined);
        if (search) changeSearch("");
      }}
    >
      {trigger && <Dialog.Trigger render={trigger} />}
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup
          data-slot="command-menu"
          aria-label="Command menu"
          className={cn(
            // Held at the top, so the search stays in place when the list gets shorter.
            "fixed inset-x-3 top-3 z-50 mx-auto max-w-xl origin-top overflow-hidden rounded-2xl border border-transparent bg-popover shadow-(--shadow-popup) text-popover-foreground outline-hidden sm:top-[14vh]",
            "transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none",
            className,
          )}
        >
          <Autocomplete.Root
            inline
            open
            mode="none"
            autoHighlight="always"
            keepHighlight
            items={sections}
            itemToStringValue={(item: Row) => item.title}
            value={search}
            onValueChange={(next, { reason }) => {
              // Choosing an item must not write its name in the search.
              if (reason !== "item-press") changeSearch(next);
            }}
          >
            <div className="relative flex items-center border-b">
              {page ? (
                <button
                  type="button"
                  aria-label="Back"
                  // Keeps the focus in the search.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={goBack}
                  onKeyDown={(event) => {
                    if (event.key !== "Escape") return;
                    event.preventDefault();
                    event.stopPropagation();
                    goBack();
                  }}
                  className="absolute left-2 grid size-8 pointer-coarse:size-9 cursor-pointer place-items-center rounded-(--radius-button) text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2"
                >
                  <Icon path="M19 12H5m6-6-6 6 6 6" />
                </button>
              ) : (
                <span className="pointer-events-none absolute left-4.5 text-muted-foreground">
                  <Icon path="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm2 9-4-4" />
                </span>
              )}
              <Autocomplete.Input
                ref={input}
                aria-label={page ? page.title : placeholder}
                placeholder={page ? page.title : placeholder}
                onKeyDown={onInputKeyDown}
                className="h-13 w-full min-w-0 bg-transparent pr-12 pl-11.5 text-base outline-none placeholder:text-muted-foreground"
              />
              {loading && (
                <svg className="absolute right-4.5 size-4 animate-spin text-muted-foreground motion-reduce:animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M21 12a9 9 0 1 1-6.2-8.6" />
                </svg>
              )}
            </div>
            <Autocomplete.Status className="sr-only">
              {loading ? "Searching" : query && count > 0 ? `${count} ${count === 1 ? "result" : "results"}` : ""}
            </Autocomplete.Status>
            {/* While there is more below, the last row fades out. */}
            <style href="command-menu-list" precedence="default">
              {`@property --command-menu-edge { syntax: "<length>"; inherits: false; initial-value: 0px; }
@keyframes command-menu-edge { from, 90% { --command-menu-edge: 2.5rem } to { --command-menu-edge: 0px } }
[data-slot=command-menu-list] { mask-image: linear-gradient(#000 calc(100% - var(--command-menu-edge)), transparent); animation: command-menu-edge linear both; animation-timeline: scroll(self); }`}
            </style>
            <Autocomplete.List
              ref={list}
              data-slot="command-menu-list"
              aria-label={page?.title ?? "Commands"}
              style={{ height }}
              className="max-h-[min(25.25rem,55dvh)] scroll-py-2 overflow-y-auto overscroll-contain outline-hidden sm:max-h-[min(24rem,55dvh)] transition-[height] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
            >
              <div
                key={path.join("/")}
                ref={watchHeight}
                className={cn(
                  count > 0 && "p-2",
                  "transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                  direction && "starting:opacity-0",
                  direction === "in" && "starting:translate-x-3",
                  direction === "out" && "starting:-translate-x-3",
                )}
              >
                {sections.map((section, index) => (
                  <Autocomplete.Group key={section.title ?? index} items={section.items} className="not-first:mt-2">
                    {section.title && (
                      <Autocomplete.GroupLabel className="px-2.5 pt-1.5 pb-1 text-xs font-medium text-muted-foreground">{section.title}</Autocomplete.GroupLabel>
                    )}
                    {section.items.map((item) => (
                      <CommandRow key={item.id} item={item} marked={query !== ""} onSelect={() => select(item)} />
                    ))}
                  </Autocomplete.Group>
                ))}
                {count === 0 && loading && (
                  <div aria-hidden="true" className="space-y-4 px-4 py-4 *:h-3 *:animate-pulse *:rounded-sm *:bg-muted motion-reduce:*:animate-none">
                    <div className="w-2/5" />
                    <div className="w-3/5" />
                    <div className="w-1/2" />
                  </div>
                )}
              </div>
            </Autocomplete.List>
            <Autocomplete.Empty className="px-4 py-6 text-center text-sm wrap-anywhere text-muted-foreground empty:p-0">
              {loading ? null : query ? `Nothing found for “${query}”` : "Nothing here yet"}
            </Autocomplete.Empty>
          </Autocomplete.Root>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function CommandRow({ item, marked, onSelect }: { item: Row; marked: boolean; onSelect: () => void }) {
  const about = [...item.path, item.hint].filter(Boolean).join(" › ");
  return (
    <Autocomplete.Item
      data-slot="command-item"
      value={item}
      onClick={onSelect}
      // The marks cut the title into letters, so screen readers get it in one piece. It starts with the words people see, for voice control.
      aria-label={[item.title, about, item.checked && "on now"].filter(Boolean).join(" ")}
      className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2.5 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground sm:min-h-9.5 [&_svg]:shrink-0"
    >
      {item.icon && <span className="text-muted-foreground in-data-highlighted:text-foreground [&_svg]:size-4">{item.icon}</span>}
      <span className="flex min-w-0 flex-1 items-baseline gap-2">
        <span className="truncate">{marked ? <Marked text={item.title} letters={item.letters} /> : item.title}</span>{" "}
        {about && <span className="min-w-0 shrink-[2] truncate text-xs text-muted-foreground">{about}</span>}
      </span>
      {item.checked && <Icon path="M20 6 9 17l-5-5" />}
      {item.shortcut && <Kbd keys={item.shortcut} className="text-muted-foreground max-sm:hidden" />}
      {item.groups && <Icon path="m9 6 6 6-6 6" className="text-muted-foreground" />}
    </Autocomplete.Item>
  );
}

/** The letters that match are bright and the others quieter. */
function Marked({ text, letters }: { text: string; letters: number[] }) {
  if (letters.length === 0) return text;
  const found = new Set(letters);
  const parts: { text: string; on: boolean }[] = [];
  for (let index = 0; index < text.length; index++) {
    const on = found.has(index);
    const last = parts.at(-1);
    if (last?.on === on) last.text += text[index];
    else parts.push({ text: text[index], on });
  }
  return (
    <span className="text-muted-foreground">
      {parts.map((part, index) =>
        part.on ? (
          <mark key={index} className="bg-transparent font-semibold text-foreground">
            {part.text}
          </mark>
        ) : (
          part.text
        ),
      )}
    </span>
  );
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg className={cn("size-4", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
