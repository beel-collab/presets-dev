"use client";

import { type KeyboardEvent, type ReactNode, type RefObject, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import type { Contact, DayWriter } from "@/components/presets/contacts-state";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

const row = 56;
// Rows drawn above and below the ones in view, so quick scrolling shows no gaps.
const spare = 6;

export interface ContactsListHandle {
  focus: () => void;
  reveal: (index: number) => void;
}

interface ContactsListProps {
  ref: RefObject<ContactsListHandle | null>;
  contacts: Contact[];
  /** The id of the person who is open. */
  selected?: string;
  /** The place of that person in the list, or where they were before they left it. */
  index: number;
  today: string;
  days: DayWriter;
  loading: boolean;
  /** The person is open beside the list, so their row stays marked. */
  isWide: boolean;
  onSelect: (contact: Contact) => void;
  /** Enter, or a tap: go to the person. */
  onOpen: (contact: Contact) => void;
  /** Shown when nobody matches. */
  children: ReactNode;
}

/** A list of any length. Only the rows in view are on the page. */
export function ContactsList({ ref, contacts, selected, index, today, days, loading, isWide, onSelect, onOpen, children }: ContactsListProps) {
  const box = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(0);
  const [rows, setRows] = useState(12);
  const start = Math.max(Math.min(top, contacts.length - rows) - spare, 0);
  const shown = contacts.slice(start, start + rows + spare * 2);
  const optionId = (id: string) => `contact-${id}`;

  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setRows(Math.ceil(element.clientHeight / row) + 1));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function reveal(at: number) {
    const element = box.current;
    if (!element) return;
    const place = at * row;
    if (place < element.scrollTop) element.scrollTop = place;
    else if (place + row > element.scrollTop + element.clientHeight) element.scrollTop = place + row - element.clientHeight;
  }

  useImperativeHandle(ref, () => ({ focus: () => box.current?.focus({ preventScroll: true }), reveal }));

  function onKeyDown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey || !contacts.length) return;
    const page = Math.max(rows - 3, 1);
    // When the person left the list, the one who took their place comes next.
    const isHere = contacts[index]?.id === selected;
    const steps: Record<string, number> = {
      ArrowDown: isHere ? index + 1 : index,
      ArrowUp: index - 1,
      PageDown: index + page,
      PageUp: index - page,
      Home: 0,
      End: contacts.length - 1,
    };
    if (event.key === "Enter" && isHere) onOpen(contacts[index]);
    else if (event.key in steps) {
      const next = Math.min(Math.max(steps[event.key], 0), contacts.length - 1);
      onSelect(contacts[next]);
      reveal(next);
    } else return;
    event.preventDefault();
  }

  return (
    <div
      ref={box}
      role="listbox"
      aria-label="Customers"
      aria-busy={loading || undefined}
      aria-activedescendant={selected && shown.some(({ id }) => id === selected) ? optionId(selected) : undefined}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onScroll={({ currentTarget }) => setTop(Math.floor(currentTarget.scrollTop / row))}
      // The end of the list fades out, so a row that is cut there does not look like a mistake.
      className="group relative min-h-0 flex-1 overflow-y-auto overscroll-contain mask-b-from-[calc(100%-3rem)] pb-8 outline-none"
    >
      {loading
        ? Array.from({ length: 9 }, (_, at) => (
            <div key={at} role="presentation" className="flex h-14 items-center gap-3 px-4">
              <Skeleton className="size-9 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-2/5" />
                <Skeleton className="h-3 w-3/5" />
              </div>
            </div>
          ))
        : contacts.length === 0
          ? children
          : (
            <div role="presentation" className="relative" style={{ height: contacts.length * row }}>
              {shown.map((contact, offset) => {
                const at = start + offset;
                const isSelected = contact.id === selected;
                const isDue = contact.next && contact.next.due <= today;
                const isLate = contact.next && contact.next.due < today;
                return (
                  <div
                    key={contact.id}
                    id={optionId(contact.id)}
                    role="option"
                    aria-selected={isSelected}
                    aria-posinset={at + 1}
                    aria-setsize={contacts.length}
                    onClick={() => {
                      onSelect(contact);
                      onOpen(contact);
                    }}
                    className={cn(
                      "absolute inset-x-2 flex h-14 cursor-pointer items-center gap-3 rounded-lg px-2 select-none hover:bg-accent",
                      isSelected && "outline-ring group-focus-visible:outline-2 group-focus-visible:-outline-offset-2",
                      isSelected && isWide && "bg-secondary hover:bg-secondary",
                    )}
                    style={{ transform: `translateY(${at * row}px)` }}
                  >
                    <Avatar name={contact.name} aria-hidden="true" className="size-9" />
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="flex items-baseline gap-3">
                        <span className="min-w-0 flex-1 truncate font-medium">{contact.name}</span>
                        {contact.next && <span className={cn("shrink-0 text-xs", isLate ? "font-medium text-destructive" : isDue ? "font-medium" : "text-muted-foreground")}>{days.due(contact.next.due)}</span>}
                      </p>
                      <p className="mt-0.5 truncate text-muted-foreground">{contact.company || contact.email || "No company"}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
    </div>
  );
}
