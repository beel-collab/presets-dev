"use client";

import { Combobox } from "@base-ui/react/combobox";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Popover, PopoverContent, type PopoverContentProps, PopoverTrigger } from "@/components/presets/popover";
import { cn } from "@/lib/utils";

export interface WorkspaceOption {
  id: string;
  name: string;
  /** The address of a square logo. Without it, the first letters show. */
  logo?: string;
  /** One short fact, such as "12 people". */
  detail?: string;
  /** What the person is there, such as "Owner". */
  role?: string;
  /** How many new things wait there. Shows as a number in the list, and as a dot on the button for all the others. */
  unread?: number;
  /** A soft color behind the letters, so people find it faster. Only without a logo. */
  color?: keyof typeof colors;
}

const colors = {
  blue: "bg-blue-soft text-blue-ink",
  green: "bg-green-soft text-green-ink",
  yellow: "bg-yellow-soft text-yellow-ink",
  orange: "bg-orange-soft text-orange-ink",
  pink: "bg-pink-soft text-pink-ink",
  purple: "bg-purple-soft text-purple-ink",
  teal: "bg-teal-soft text-teal-ink",
};

export interface WorkspaceSwitcherProps extends Pick<PopoverContentProps, "side" | "align"> {
  workspaces: WorkspaceOption[];
  /** The id of the open one. */
  value?: string;
  defaultValue?: string;
  /** Opens another one. Return a promise when it takes time. Throw an error when it did not work. */
  onValueChange?: (id: string) => unknown;
  /** Starts adding one, for example in a dialog. Without it, the row is not there. */
  onAdd?: () => void;
  addLabel?: string;
  /** What you call them. Used in the search field and for screen readers. */
  noun?: string;
  /** A search field shows from this many on. */
  searchFrom?: number;
  /** Is open when the page loads, without taking the focus. */
  defaultOpen?: boolean;
  /** For the button. It is as wide as its place. */
  className?: string;
}

export function WorkspaceSwitcher({
  workspaces,
  value,
  defaultValue,
  onValueChange,
  onAdd,
  noun = "workspace",
  addLabel = `Add a ${noun}`,
  searchFrom = 8,
  defaultOpen = false,
  side = "bottom",
  align = "start",
  className,
}: WorkspaceSwitcherProps) {
  const [own, setOwn] = useState(defaultValue);
  const [open, setOpen] = useState(defaultOpen);
  /** Nobody has touched it since the page opened it. */
  const [isUntouched, setIsUntouched] = useState(defaultOpen);
  const popup = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const [waiting, setWaiting] = useState<string>();
  const [failed, setFailed] = useState<WorkspaceOption>();
  const turn = useRef(0);
  const current = workspaces.find(({ id }) => id === (value ?? own)) ?? workspaces[0];
  const canSearch = workspaces.length >= searchFrom;

  useEffect(() => {
    if (!isUntouched || !popup.current) return;
    // Nobody asked for it, so it goes away before it covers a bar at the top of the page.
    const watcher = new IntersectionObserver(([{ boundingClientRect, rootBounds }]) => rootBounds && boundingClientRect.top < rootBounds.top && setOpen(false), { rootMargin: "-64px 0px 0px", threshold: 1 });
    watcher.observe(popup.current);
    return () => watcher.disconnect();
  }, [isUntouched]);

  async function change(next: WorkspaceOption) {
    if (next.id === current?.id) return setOpen(false);
    const mine = ++turn.current;
    setFailed(undefined);
    setWaiting(next.id);
    try {
      await onValueChange?.(next.id);
      // People may have picked another one while they waited.
      if (mine !== turn.current) return;
      setOwn(next.id);
      setOpen(false);
    } catch {
      if (mine !== turn.current) return;
      setFailed(next);
      setOpen(true);
    }
    setWaiting(undefined);
  }

  const hasNews = workspaces.some(({ id, unread }) => unread && id !== current?.id);
  const face = (
    <>
      {current && <Mark {...current} />}
      <span className="min-w-0 flex-1">
        <span className="block truncate leading-5 font-semibold">{current?.name ?? `No ${noun} yet`}</span>
        {current && <Facts {...current} />}
      </span>
    </>
  );
  const look = cn("flex h-12 w-full min-w-0 items-center gap-2.5 rounded-lg px-2 text-start text-sm", className);
  // Nothing to switch to and nothing to add, so it is only a name.
  if (workspaces.length < 2 && !onAdd) return <div data-slot="workspace-switcher" className={look}>{face}</div>;

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setSearch("");
        setFailed(undefined);
        setIsUntouched(false);
      }}
    >
      <PopoverTrigger
        data-slot="workspace-switcher"
        aria-busy={waiting !== undefined || undefined}
        className={cn(look, "cursor-pointer outline-ring transition-colors select-none hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 data-popup-open:bg-accent")}
      >
        <span className="sr-only">Current {noun}:</span>
        {face}
        {hasNews && (
          <span className="size-2 shrink-0 rounded-full bg-primary">
            <span className="sr-only">New in another {noun}</span>
          </span>
        )}
        <Icon path="m8 10 4-4 4 4M8 14l4 4 4-4" className="text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent ref={popup} initialFocus={isUntouched ? false : undefined} side={side} align={align} aria-label={`Switch ${noun}`} className="flex w-80 min-w-(--anchor-width) max-sm:w-60 flex-col overflow-hidden rounded-lg p-0">
        <Combobox.Root
          inline
          open
          autoHighlight
          items={workspaces}
          value={current ?? null}
          onValueChange={(next) => next && change(next)}
          inputValue={search}
          onInputValueChange={(text, { reason }) => {
            if (reason === "input-change" || reason === "input-clear") setSearch(text);
          }}
          itemToStringLabel={(option) => option.name}
          filter={canSearch ? undefined : null}
        >
          <div className={canSearch ? "flex h-10 shrink-0 items-center gap-2.5 border-b px-3.5 text-muted-foreground" : "sr-only"}>
            <Icon path="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm2 9-4-4" />
            <Combobox.Input
              aria-label={`Find a ${noun}`}
              placeholder={`Find a ${noun}`}
              // Short lists have no search field, but the arrow keys still need a place to land. It opens no keyboard on phones.
              readOnly={!canSearch}
              inputMode={canSearch ? undefined : "none"}
              className="h-full min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground sm:text-sm"
            />
            {canSearch && !search && <span className="shrink-0 text-xs tabular-nums">{workspaces.length} in all</span>}
          </div>
          {/* The height stays the same while people search, so the box does not jump to the other side of the button. */}
          <div className={cn("flex min-h-0 flex-col", canSearch && "h-80")}>
            {/* While there is more below, the last row fades out. */}
            <style href="workspace-list" precedence="default">
              {`@property --workspace-edge { syntax: "<length>"; inherits: false; initial-value: 0px; }
@keyframes workspace-edge { from, 90% { --workspace-edge: 3rem } to { --workspace-edge: 0px } }
[data-slot=workspace-list] { mask-image: linear-gradient(#000 calc(100% - var(--workspace-edge)), transparent); animation: workspace-edge linear both; animation-timeline: scroll(self block); }`}
            </style>
            <Combobox.Empty className="px-3.5 py-3 text-muted-foreground empty:p-0">No {noun} has this name.</Combobox.Empty>
            <Combobox.List data-slot="workspace-list" className="min-h-0 flex-1 scroll-py-1 overflow-y-auto overscroll-contain p-1 outline-hidden data-empty:p-0">
              {(option: WorkspaceOption) => (
                <Combobox.Item
                  key={option.id}
                  value={option}
                  aria-busy={waiting === option.id || undefined}
                  className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 outline-hidden select-none data-highlighted:bg-accent"
                >
                  <Mark {...option} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm leading-5 font-medium">{option.name}</span>
                    {option.detail && <span className="block truncate text-xs text-muted-foreground">{option.detail}</span>}
                  </span>
                  {option.role && <span className="shrink-0 text-xs text-muted-foreground">{option.role}</span>}
                  {/* This room stays free, so the roles stand in one line. */}
                  <span className="grid h-5 min-w-5 shrink-0 place-items-center">
                    {waiting === option.id ? (
                      <Icon path="M21 12a9 9 0 1 1-6.2-8.6" className="animate-spin text-muted-foreground motion-reduce:animate-pulse" />
                    ) : option.id === current?.id ? (
                      <Icon path="M20 6 9 17l-5-5" />
                    ) : (
                      !!option.unread && (
                        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-secondary px-1.5 text-xs font-medium tabular-nums">
                          <span>
                            {option.unread > 99 ? "99+" : option.unread}
                            <span className="sr-only"> new</span>
                          </span>
                        </span>
                      )
                    )}
                  </span>
                </Combobox.Item>
              )}
            </Combobox.List>
          </div>
        </Combobox.Root>
        {failed && (
          <p role="alert" className="shrink-0 border-t px-3.5 py-2.5 text-xs text-pretty text-destructive">
            {failed.name} did not open. You are still in {current.name}.
          </p>
        )}
        {onAdd && (
          <div className="shrink-0 border-t p-1">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onAdd();
              }}
              className="flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-md px-2 text-start font-medium outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2"
            >
              <span className="grid size-8 shrink-0 place-items-center">
                <Icon path="M12 5v14M5 12h14" />
              </span>
              <span className="truncate">{addLabel}</span>
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

function Facts({ role, detail }: WorkspaceOption) {
  if (!role && !detail) return null;
  return <span className="block truncate text-xs text-muted-foreground">{detail ?? role}</span>;
}

function Mark({ name, logo, color }: WorkspaceOption) {
  return <Avatar name={name} src={logo} aria-hidden="true" className={cn("size-8 rounded-md", !logo && color && colors[color])} />;
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
