"use client";

import type { Menu } from "@base-ui/react/menu";
import { type KeyboardEvent, type PointerEvent, useContext } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { areaColors, KanbanContext, type Task } from "@/components/presets/kanban-state";
import { cn } from "@/lib/utils";

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** How many days until a date. Below zero, it is late. */
export const daysLeft = (due: string, today: string) => Math.round((Date.parse(due) - Date.parse(today)) / 86_400_000);

function dueText(due: string, isDone: boolean, today: string) {
  const days = daysLeft(due, today);
  if (isDone || days > 1) return day.format(new Date(due));
  if (days >= 0) return days ? "Tomorrow" : "Today";
  return days === -1 ? "1 day late" : `${-days} days late`;
}

/** What is on a card. The card in the air is a second one of these. */
export function CardFace({ task, isDone, isUnsaved }: { task: Task; isDone: boolean; isUnsaved?: boolean }) {
  const { today } = useContext(KanbanContext);
  const { area, owner, due, steps = [], picture } = task;
  const isLate = !isDone && due && daysLeft(due, today) < 0;
  return (
    <>
      {picture && <img src={picture} alt="" draggable={false} className="aspect-[2.1] w-full rounded-md object-cover" />}
      <div className="flex min-h-7 items-center justify-between gap-3">
        <p className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
          <Badge variant={areaColors[area] ?? "secondary"}>{area}</Badge>
          {due && (
            <span className={cn("flex items-center gap-1", isLate && "font-medium text-destructive")}>
              {isDone && <Icon path="M8.5 12.5 11 15l4.5-5.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" className="size-3.5 text-success" />}
              {isLate && <Icon path="M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" className="size-3.5" />}
              {dueText(due, isDone, today)}
            </span>
          )}
          {steps.length > 0 && !isDone && (
            <span className="flex items-center gap-1 tabular-nums">
              <Icon path="m5 12.5 4.5 4.5L19 7.5" className="size-3.5" />
              <span className="sr-only">Steps done: </span>
              {steps.filter(({ done }) => done).length}/{steps.length}
            </span>
          )}
          {isUnsaved && <span className="font-medium text-destructive">Not saved</span>}
        </p>
        {owner && <Avatar name={owner} size="sm" title={owner} />}
      </div>
    </>
  );
}

export const cardLook = "relative flex flex-col gap-3 rounded-lg bg-card p-3 text-sm text-card-foreground shadow-xs dark:bg-muted";
export const titleLook = "line-clamp-3 pr-7 leading-5 font-medium text-pretty wrap-anywhere";

export interface KanbanCardProps {
  task: Task;
  isDone: boolean;
  isUnsaved: boolean;
  /** Its place is there, but the card itself is in the air. */
  isAway: boolean;
  /** Tab stops at one card. The arrow keys go to the others. */
  isTabStop: boolean;
  menu: Menu.Handle<string>;
  onOpen: () => void;
  onFocus: () => void;
  onBlur: () => void;
  onKeyDown: (event: KeyboardEvent) => void;
  onPointerDown: (event: PointerEvent<HTMLElement>) => void;
}

export function KanbanCard({ task, isDone, isUnsaved, isAway, isTabStop, menu, onOpen, onFocus, onBlur, onKeyDown, onPointerDown }: KanbanCardProps) {
  return (
    <li
      data-card={task.id}
      onPointerDown={onPointerDown}
      onContextMenu={(event) => {
        event.preventDefault();
        // On a touch screen, holding a card lifts it.
        if (!("pointerType" in event.nativeEvent) || event.nativeEvent.pointerType !== "touch") menu.open(`menu-${task.id}`);
      }}
      className={cn(
        cardLook,
        "group/card z-1 shrink-0 cursor-pointer outline-ring select-none [-webkit-touch-callout:none] hover:shadow-(--shadow-popup) has-[[data-open]:focus-visible]:outline-2",
        "transition-[translate,box-shadow] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
        isAway && "opacity-0",
      )}
    >
      <button
        type="button"
        data-open
        tabIndex={isTabStop ? 0 : -1}
        aria-describedby="kanban-keys"
        onClick={onOpen}
        onFocus={onFocus}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
        // Firefox would press the button when Space comes up.
        onKeyUp={(event) => event.key === " " && event.preventDefault()}
        className="cursor-[inherit] text-left outline-none after:absolute after:inset-0 after:rounded-lg"
      >
        <span className={cn(titleLook, isDone && "font-normal text-muted-foreground")}>{task.title}</span>
      </button>
      <CardFace task={task} isDone={isDone} isUnsaved={isUnsaved} />
      <DropdownMenuTrigger
        id={`menu-${task.id}`}
        handle={menu}
        payload={task.id}
        data-no-drag
        tabIndex={isTabStop ? 0 : -1}
        aria-label={`Actions for ${task.title}`}
        className="absolute top-1.5 right-1.5 grid size-7 cursor-pointer place-items-center rounded-(--radius-button) text-muted-foreground opacity-0 outline-ring transition-[opacity,color] group-hover/card:opacity-100 hover:bg-accent hover:text-foreground focus-visible:opacity-100 focus-visible:outline-2 data-popup-open:bg-accent data-popup-open:opacity-100 pointer-coarse:top-0 pointer-coarse:right-0 pointer-coarse:size-11 pointer-coarse:opacity-100 motion-reduce:transition-none"
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
          <path d="M5 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm7 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm7 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
        </svg>
      </DropdownMenuTrigger>
    </li>
  );
}

export function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
