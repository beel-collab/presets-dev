"use client";

import { type ReactNode, useEffect, useEffectEvent, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/presets/button";
import { EmptyState } from "@/components/presets/empty-state";
import { moveWithArrows, NotificationRow } from "@/components/presets/notification-center-row";
import type { NotificationFilter, Notifications } from "@/components/presets/notification-center-state";
import { ScrollArea } from "@/components/presets/scroll-area";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

const pageSize = 30;

function everyMinute(change: () => void) {
  const timer = setInterval(change, 60_000);
  return () => clearInterval(timer);
}

export interface NotificationListProps {
  state: Notifications;
  title: ReactNode;
  loading?: boolean;
  /** Called when loading did not work and people press "Try again". Pass it only then. */
  onRetry?: () => void;
  locale: string;
  className?: string;
}

/** The list with its filter on top, and one line below that says what is unread and brings back the last change. */
export function NotificationList({ state, title, loading, onRetry, locale, className }: NotificationListProps) {
  const { items, shown, unread, filter, held, fresh, last, problem, undoTime, forget } = state;
  const now = useSyncExternalStore(everyMinute, () => Math.floor(Date.now() / 60_000) * 60_000, () => null);
  const [pages, setPages] = useState(1);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const footer = useRef<HTMLDivElement>(null);
  /** What to focus after the next change, when the pressed button is gone. */
  const next = useRef<() => HTMLElement | null | undefined>(null);
  const isReady = !loading && !onRetry;
  const rows = shown.slice(0, pages * pageSize);

  useLayoutEffect(() => {
    next.current?.()?.focus();
    next.current = null;
  });

  const undoIsOver = useEffectEvent(forget);
  useEffect(() => {
    if (!last) return;
    let timer = setTimeout(function check() {
      // It never goes away while people point at it, or stand on it with the keyboard.
      if (footer.current?.matches(":hover, :has(:focus-visible)")) timer = setTimeout(check, 1500);
      else undoIsOver();
    }, undoTime);
    return () => clearTimeout(timer);
  }, [last, undoTime]);

  const rowOf = (id: string, control = "open") => list.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(id)}"] [data-notification=${control}]`);
  const start = () => box.current?.querySelector<HTMLElement>("[role=radio][aria-checked=true]");

  function read(id: string, isRead: boolean) {
    if (filter === "unread" && isRead) {
      // This row leaves, so the keyboard goes on with the row below it, or above it at the end.
      const at = rows.findIndex((row) => row.id === id);
      const neighbor = rows.slice(at + 1).find((row) => !row.read) ?? rows.slice(0, at).findLast((row) => !row.read);
      if (document.activeElement === rowOf(id, "dot")) next.current = () => (neighbor ? rowOf(neighbor.id, "dot") : start());
    }
    state.setRead([id], isRead);
  }

  const number = (value: number) => new Intl.NumberFormat(locale).format(value);
  const lastWords = last && `${last.ids.length === 1 ? "Marked" : `${number(last.ids.length)} marked`} as ${last.read ? "read" : "unread"}`;
  const words = problem || lastWords || (unread.length ? `${number(unread.length)} unread` : "No unread notifications");

  return (
    <div ref={box} data-slot="notification-list" onKeyDown={moveWithArrows} className={cn("flex min-h-0 w-full flex-col", className)}>
      <div className="flex shrink-0 items-center justify-between gap-3 border-b py-2.5 pr-2.5 pl-4">
        {title}
        <SegmentedControl<NotificationFilter>
          aria-label="Show"
          className="h-8 text-xs"
          options={[
            { value: "all", label: "All" },
            { value: "unread", label: "Unread" },
          ]}
          value={filter}
          disabled={!isReady || items.length === 0}
          onValueChange={(value) => {
            setPages(1);
            state.setFilter(value);
          }}
        />
      </div>

      <ScrollArea className="flex-1">
        {loading ? (
          <div role="status">
            <span className="sr-only">Loading notifications</span>
            {[70, 55, 80, 60].map((width) => (
              <div key={width} aria-hidden="true" className="flex gap-3 border-b px-4 py-4">
                <Skeleton className="size-7 shrink-0 rounded-full" />
                <div className="flex flex-1 flex-col gap-2.5 py-1">
                  <Skeleton className="h-3" style={{ width: `${width}%` }} />
                  <Skeleton className="h-3" style={{ width: `${width - 25}%` }} />
                </div>
              </div>
            ))}
          </div>
        ) : onRetry ? (
          <EmptyState
            kind="error"
            title="The notifications did not load"
            description="Check your connection. Nothing is lost."
            action={
              <Button variant="secondary" onClick={onRetry}>
                Try again
              </Button>
            }
          />
        ) : rows.length === 0 ? (
          <div className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
            <EmptyState
              kind={items.length ? "done" : "first"}
              title={items.length ? "You’re all caught up" : "No notifications yet"}
              description={items.length ? "New activity shows up here." : "Mentions, reviews and alerts show up here."}
            />
          </div>
        ) : (
          <>
            <ul ref={list} aria-label="Notifications">
              {rows.map((item, index) => (
                <li key={item.id} data-row={item.id}>
                  <NotificationRow
                    item={item}
                    now={now}
                    locale={locale}
                    index={last && last.ids.length > 1 ? index : 0}
                    isFresh={fresh.includes(item.id)}
                    isLeaving={held[item.id] === "leaves"}
                    canTakeBack={state.canTakeBack(item.id)}
                    onOpen={() => state.setRead([item.id], true, { undo: false, stays: true })}
                    onRead={(isRead) => read(item.id, isRead)}
                    onAct={(action, text) => state.act(item, action, text)}
                    onTakeBack={() => state.takeBack(item.id)}
                  />
                </li>
              ))}
            </ul>
            {shown.length > rows.length && (
              <div className="p-3">
                <Button
                  variant="ghost"
                  className="w-full text-muted-foreground"
                  onClick={() => {
                    const first = shown[rows.length].id;
                    next.current = () => rowOf(first);
                    setPages(pages + 1);
                  }}
                >
                  Show {Math.min(pageSize, shown.length - rows.length)} more
                </Button>
              </div>
            )}
          </>
        )}
      </ScrollArea>

      {isReady && items.length > 0 && (
        <div ref={footer} className="-mt-px flex h-10 shrink-0 items-center justify-between gap-3 border-t pr-2 pl-4 text-sm">
          <p role="status" className={cn("min-w-0 truncate text-muted-foreground tabular-nums", problem && "text-destructive")}>
            {words}
          </p>
          {/* One button in one place: it brings back what it just did. */}
          {(last || unread.length > 0) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (!last) return state.setRead(unread.map(({ id }) => id), true);
                if (last.ids.length === 1) next.current = () => rowOf(last.ids[0], "dot");
                state.undoRead();
              }}
            >
              {last ? "Undo" : "Mark all as read"}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
