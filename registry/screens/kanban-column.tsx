"use client";

import { type ReactNode, useState } from "react";
import { Button } from "@/components/presets/button";
import { cardLook, Icon } from "@/components/presets/kanban-card";
import type { Column } from "@/components/presets/kanban-state";
import { cn } from "@/lib/utils";

export interface KanbanColumnProps {
  column: Column;
  /** All tasks in it, and the ones that match the filter. */
  total: number;
  shown: number;
  loading: boolean;
  isAdding: boolean;
  onAddingChange: (isAdding: boolean) => void;
  onAdd: (title: string) => void;
  children: ReactNode;
}

export function KanbanColumn({ column, total, shown, loading, isAdding, onAddingChange, onAdd, children }: KanbanColumnProps) {
  const { id, name, color, limit } = column;
  const isOver = !loading && limit !== undefined && total > limit;
  // Closing the new card brings the button back, with the focus on it.
  const [hasFocus, setHasFocus] = useState(false);
  function close(byHand: boolean) {
    setHasFocus(byHand);
    onAddingChange(false);
  }
  return (
    <section
      data-column={id}
      aria-labelledby={`column-${id}`}
      className="flex h-full w-full shrink-0 snap-center snap-always flex-col bg-muted px-4 dark:bg-card @2xl:w-[max(15rem,calc((100cqw-6.25rem)/3))] @2xl:snap-align-none @2xl:rounded-xl @2xl:px-3 @5xl:w-0 @5xl:min-w-56 @5xl:flex-1"
    >
      <h2 id={`column-${id}`} className="hidden h-10 shrink-0 items-center gap-2 px-1 text-sm font-semibold @2xl:flex">
        {color && <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", color)} />}
        <span className="truncate">{name}</span>
        {!loading && <Count total={total} shown={shown} limit={limit} />}
      </h2>
      {isOver && (
        <p className="pb-2 text-xs text-muted-foreground @max-2xl:pt-3">
          {total - limit} more than planned. Finish one first.
        </p>
      )}
      <ul data-list={id} className="relative -mx-1 flex min-h-0 flex-col gap-2 overflow-y-auto overscroll-y-contain px-1 py-1 [scrollbar-width:thin] @max-2xl:pt-3">
        <li data-hole aria-hidden="true" className="absolute inset-x-1 rounded-lg bg-secondary opacity-0 dark:bg-background/60" />
        {children}
      </ul>
      {!loading && total > 0 && shown === 0 && <p className="py-2 text-sm text-muted-foreground">Nothing here matches</p>}
      <div data-foot className={cn("shrink-0 pt-1 pb-3", loading && "invisible")}>
        {isAdding ? (
          <NewCard name={name} onAdd={onAdd} onClose={close} />
        ) : (
          <Button variant="ghost" autoFocus={hasFocus} data-add={id} className="h-8 w-full justify-start px-2 text-muted-foreground pointer-coarse:h-11" onClick={() => onAddingChange(true)}>
            <Icon path="M12 5v14M5 12h14" />
            Add task<span className="sr-only"> to {name}</span>
          </Button>
        )}
      </div>
    </section>
  );
}

export function Count({ total, shown, limit }: { total: number; shown: number; limit?: number }) {
  const isOver = limit !== undefined && total > limit;
  return (
    <span className={cn("text-xs font-normal text-muted-foreground tabular-nums", isOver && "rounded-full bg-orange-soft px-2 py-0.5 font-medium text-orange-ink")}>
      {shown < total ? `${shown} of ${total}` : total}
      {limit !== undefined && shown === total && (
        <>
          <span aria-hidden="true"> of max {limit}</span>
          <span className="sr-only">, at most {limit}</span>
        </>
      )}
    </span>
  );
}

function NewCard({ name, onAdd, onClose }: { name: string; onAdd: (title: string) => void; onClose: (byHand: boolean) => void }) {
  const [title, setTitle] = useState("");
  return (
    <form
      className={cn(cardLook, "gap-2 inset-ring inset-ring-ring")}
      onSubmit={(event) => {
        event.preventDefault();
        if (title.trim()) onAdd(title.trim());
        setTitle("");
      }}
      // An empty one closes when people go somewhere else. Words that are typed always stay.
      onBlur={(event) => !title.trim() && !event.currentTarget.contains(event.relatedTarget) && onClose(false)}
    >
      <textarea
        autoFocus
        aria-label={`New task in ${name}`}
        placeholder="What has to be done?"
        rows={2}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose(true);
          if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
          event.preventDefault();
          event.currentTarget.form?.requestSubmit();
        }}
        className="field-sizing-content w-full resize-none bg-transparent text-base leading-5 font-medium outline-none placeholder:font-normal placeholder:text-muted-foreground sm:text-sm"
      />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={() => onClose(true)}>
          Close
        </Button>
        <Button type="submit" size="sm">
          Add
        </Button>
      </div>
    </form>
  );
}
