"use client";

import { type ReactElement, type ReactNode, useEffect, useState } from "react";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { allFolders, type HeldMail, type LabelColor, type MailAccount, type MailFolder, type MailLabel, type MailPlace } from "@/components/presets/mail-sidebar-state";
import { ScrollArea } from "@/components/presets/scroll-area";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/presets/tooltip";
import { cn } from "@/lib/utils";

export type { HeldMail, MailAccount, MailFolder, MailLabel, MailPlace };

export const labelColors: Record<LabelColor, { dot: string; soft: string }> = {
  red: { dot: "text-destructive", soft: "bg-red-soft text-red-ink" },
  orange: { dot: "text-chart-2", soft: "bg-orange-soft text-orange-ink" },
  green: { dot: "text-chart-4", soft: "bg-green-soft text-green-ink" },
  teal: { dot: "text-chart-6", soft: "bg-teal-soft text-teal-ink" },
  blue: { dot: "text-info", soft: "bg-blue-soft text-blue-ink" },
  purple: { dot: "text-chart-3", soft: "bg-purple-soft text-purple-ink" },
  pink: { dot: "text-chart-5", soft: "bg-pink-soft text-pink-ink" },
};
const folderIcon = "M3.5 17.5v-11A1.5 1.5 0 0 1 5 5h4l2.5 2.5H19A1.5 1.5 0 0 1 20.5 9v8.5A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5Z";

export interface MailSidebarProps {
  accounts: MailAccount[];
  /** The id of the chosen account, or "all". */
  account: string;
  onAccountChange: (id: string) => void;
  /** Inbox, drafts, sent and so on. */
  folders: MailFolder[];
  /** The folders people made. They can have folders inside. */
  ownFolders?: MailFolder[];
  labels?: MailLabel[];
  /** The numbers, by "folder:ID", "label:ID", "account:ID" and "account:all". See countMail. */
  counts: Record<string, number>;
  /** The open folder or label. */
  current: MailPlace;
  onCurrentChange: (place: MailPlace) => void;
  /** Messages that someone is carrying right now. See useMailDrag. */
  held?: HeldMail;
  /** Only the icons. While people carry messages, the names come out over the page. */
  narrow?: boolean;
  /** Without it, there is no button to make it narrow. */
  onNarrowChange?: (narrow: boolean) => void;
  className?: string;
}

/** The side of a mail app. Give the box around it a height. */
export function MailSidebar({ accounts, account, onAccountChange, folders, ownFolders = [], labels = [], counts, current, onCurrentChange, held, narrow = false, onNarrowChange, className }: MailSidebarProps) {
  const isThin = narrow && !held;
  const chosen = accounts.find(({ id }) => id === account);
  const [open, setOpen] = useState<string[]>([]);

  const over = held?.over;
  const parent = ownFolders.find(({ id, inside }) => inside && `folder:${id}` === over && !open.includes(id))?.id;
  useEffect(() => {
    // Holding messages over a closed folder opens it.
    if (!parent) return;
    const timer = setTimeout(() => setOpen((old) => [...old, parent]), 650);
    return () => clearTimeout(timer);
  }, [parent]);

  const total = (folder: MailFolder) => allFolders([folder]).reduce((sum, { id }) => sum + (counts[`folder:${id}`] ?? 0), 0);

  function row(place: MailPlace, title: string, icon: ReactNode, options: { count: number; word?: string; isFixed?: boolean; soft?: string; isStrong?: boolean; isInside?: boolean; toggle?: ReactNode }) {
    const { count, word = "unread", isFixed, soft = "bg-chosen text-chosen-ink", isStrong, isInside, toggle } = options;
    const isOver = over === place;
    return (
      <li key={place} className="relative">
        <WithName name={count ? `${title}, ${count} ${word}` : title} show={isThin}>
          <button
            type="button"
            data-mail-place={held && !isFixed ? place : undefined}
            aria-current={place === current ? "page" : undefined}
            onClick={() => onCurrentChange(place)}
            className={cn(
              "relative flex h-8 w-full cursor-pointer items-center gap-3 overflow-hidden rounded-md px-3.5 text-left text-muted-foreground outline-ring transition-[background-color,color,opacity] duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none pointer-coarse:h-11",
              !held && place !== current && "hover:bg-accent hover:text-foreground",
              place === current && "bg-secondary font-medium text-foreground",
              isInside && !isThin && "pl-9",
              held && isFixed && "opacity-40",
              isOver && cn("font-medium ring-2 ring-current/60 ring-inset", soft),
            )}
          >
            <span data-mail-icon="" className="relative shrink-0">
              {icon}
              {count > 0 && word === "unread" && (
                <span className={cn("absolute -top-1 -right-1 size-2 rounded-full bg-primary ring-2 ring-background transition-[scale] duration-200 motion-reduce:transition-none", !isThin && "scale-0")} />
              )}
            </span>
            <span className={cn("min-w-0 flex-1 truncate transition-opacity duration-150 motion-reduce:transition-none", toggle && "pr-7", isThin && "opacity-0")}>{title}</span>
            <span aria-hidden={!count} className={cn("transition-opacity duration-150 motion-reduce:transition-none", (isThin || !count) && "opacity-0")}>
              <span className={cn("inline-block text-xs leading-5 font-medium", isStrong && count > 0 && !isOver && "min-w-5 rounded-full bg-chosen px-1.5 text-center text-chosen-ink")}>
                <AnimatedCounter value={count} />
                <span className="sr-only"> {word}</span>
              </span>
            </span>
          </button>
        </WithName>
        {!isThin && toggle}
      </li>
    );
  }

  function ownRow(folder: MailFolder, isInside = false): ReactNode {
    const { id, title, icon = folderIcon, inside, isFixed } = folder;
    const isOpen = open.includes(id);
    // A closed folder also counts what is in the folders inside of it.
    const count = inside && !isOpen ? total(folder) : (counts[`folder:${id}`] ?? 0);
    return [
      row(`folder:${id}`, title, <MailIcon path={icon} />, {
        count,
        isFixed,
        isInside,
        // Before the number, so all numbers stay on one line.
        toggle: inside && (
          <button
            type="button"
            aria-expanded={isOpen}
            aria-label={`Folders in ${title}`}
            onClick={() => setOpen((old) => (isOpen ? old.filter((one) => one !== id) : [...old, id]))}
            className="absolute inset-y-0 right-9 flex w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-ring hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 pointer-coarse:w-11"
          >
            <MailIcon path="m6 9 6 6 6-6" className={cn("size-4 transition-transform duration-200 motion-reduce:transition-none", isOpen && "rotate-180")} />
          </button>
        ),
      }),
      ...(isOpen && inside ? inside.map((one) => ownRow(one, true)) : []),
    ];
  }

  const marks = [{ id: "all", name: "All", email: "All accounts", color: undefined }, ...accounts];
  return (
    <TooltipProvider delay={150}>
      <div data-slot="mail-sidebar" className={cn("relative h-full shrink-0 text-sm", narrow ? "w-15" : "w-60", className)}>
        {/* The box above has its new width at once. This part glides to it, over the messages. */}
        <div
          className={cn(
            "absolute inset-y-0 left-0 z-20 flex w-60 max-w-none flex-col overflow-hidden border-r bg-card transition-[width,box-shadow] duration-260 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
            isThin && "w-15",
            narrow && held && "shadow-xl",
            !onNarrowChange && "w-full",
          )}
        >
          {accounts.length > 1 && (
            <div className="shrink-0 p-2 pb-0">
              <div role="group" aria-label="Accounts" className={cn("flex gap-0.5", isThin && "flex-col")}>
                {marks.map(({ id, name, email, color }) => {
                  const count = counts[`account:${id}`] ?? 0;
                  return (
                    <WithName key={id} name={`${email}, ${count} unread`} show={isThin}>
                      <button
                        type="button"
                        aria-pressed={id === account}
                        onClick={() => onAccountChange(id)}
                        className={cn(
                          "flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-1.5 rounded-lg px-1 pt-2.5 pb-2 text-xs text-muted-foreground outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2",
                          id === account && "bg-secondary font-medium text-foreground hover:bg-secondary",
                        )}
                      >
                        <span aria-hidden="true" className={cn("relative grid size-8 place-items-center rounded-md text-sm font-semibold", color ? labelColors[color].soft : "border bg-card text-foreground")}>
                          {color ? Array.from(name)[0] : <MailIcon path="M4 6h16v12H4zM4 7l8 6 8-6" />}
                          {count > 0 && (
                            <span className={cn("absolute -top-1.5 -right-2 min-w-5 rounded-full bg-primary px-1 text-center text-xs leading-4.5 font-semibold text-primary-foreground ring-2", id === account ? "ring-secondary" : "ring-card")}>
                              <AnimatedCounter value={count} />
                            </span>
                          )}
                        </span>
                        <span className={cn("max-w-full truncate", isThin && "sr-only")}>
                          {name}
                          <span className="sr-only">, {count} unread</span>
                        </span>
                      </button>
                    </WithName>
                  );
                })}
              </div>
              <p className={cn("truncate px-3.5 pt-2 text-xs text-muted-foreground", isThin && "hidden")}>{chosen?.email ?? "All accounts"}</p>
            </div>
          )}

          <ScrollArea className="flex-1">
            <nav aria-label="Mail" className="px-2 pt-2 pb-4">
              <ul className="space-y-0.5">
                {folders.map(({ id, title, icon = folderIcon, counts: kind, isFixed }) =>
                  row(`folder:${id}`, title, <MailIcon path={icon} />, { count: counts[`folder:${id}`] ?? 0, word: kind === "all" ? "in here" : undefined, isFixed, isStrong: id === "inbox" }),
                )}
              </ul>
              {ownFolders.length > 0 && (
                <>
                  <Heading isThin={isThin}>Folders</Heading>
                  <ul className="space-y-0.5">{ownFolders.map((folder) => ownRow(folder))}</ul>
                </>
              )}
              {labels.length > 0 && (
                <>
                  <Heading isThin={isThin}>Labels</Heading>
                  <ul className="space-y-0.5">
                    {labels.map(({ id, title, color }) =>
                      row(
                        `label:${id}`,
                        title,
                        <MailIcon path="M4 7.5A1.5 1.5 0 0 1 5.5 6h8.3a2 2 0 0 1 1.5.7L20 12l-4.7 5.3a2 2 0 0 1-1.5.7H5.5A1.5 1.5 0 0 1 4 16.5Z" className={cn("fill-current", labelColors[color].dot)} />,
                        { count: counts[`label:${id}`] ?? 0, soft: labelColors[color].soft },
                      ),
                    )}
                  </ul>
                </>
              )}
            </nav>
          </ScrollArea>

          {onNarrowChange && (
            <div className="shrink-0 border-t p-2">
              <WithName name="Show the names" show={isThin}>
                <button
                  type="button"
                  aria-expanded={!narrow}
                  onClick={() => onNarrowChange(!narrow)}
                  className="flex h-8 w-full cursor-pointer items-center gap-3 overflow-hidden rounded-md px-3.5 text-left whitespace-nowrap text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 pointer-coarse:h-11"
                >
                  <MailIcon path="M4 5h16v14H4zM9.5 5v14" />
                  <span className={cn("transition-opacity duration-150 motion-reduce:transition-none", isThin && "opacity-0")}>{narrow ? "Show the names" : "Only icons"}</span>
                </button>
              </WithName>
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}

/** Shows the name next to an icon when there is no room for words. */
function WithName({ name, show, children }: { name: string; show: boolean; children: ReactElement }) {
  return (
    <Tooltip disabled={!show}>
      <TooltipTrigger render={children} />
      <TooltipContent side="right">{name}</TooltipContent>
    </Tooltip>
  );
}

/** Turns into a short line in the narrow sidebar, and keeps its height. */
function Heading({ isThin, children }: { isThin: boolean; children: string }) {
  const change = "transition-opacity duration-150 motion-reduce:transition-none";
  return (
    <div className="relative mt-2 flex h-8 items-center px-3.5">
      <h3 className={cn("truncate text-xs font-medium text-muted-foreground", change, isThin && "opacity-0")}>{children}</h3>
      <span className={cn("absolute left-3.5 h-px w-4 bg-border", change, !isThin && "opacity-0")} />
    </div>
  );
}

export function MailIcon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
