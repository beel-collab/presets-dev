"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import type { PointerEvent, ReactNode } from "react";
import { Button } from "@/components/presets/button";
import { type CalendarEvent, dayOf, type EventWriter, isAllDay, lastDayOf } from "@/components/presets/event-dates";
import { type EventCalendar, EventIcon, EventSwatch } from "@/components/presets/event-parts";
import { eventsOn } from "@/components/presets/month-calendar-layout";
import { cn } from "@/lib/utils";

interface DayListProps {
  date: string;
  /** The events of this day, in order. */
  events: CalendarEvent[];
  calendars: EventCalendar[];
  writer: EventWriter;
  /** An event that is in the air. It leaves a faint row, so the list stays still. */
  away?: string;
  onOpen: (event: CalendarEvent) => void;
}

/** When an event is on one of its days, such as "All day", "Day 2 of 4" or "7 – 10 PM". */
function writePart(event: CalendarEvent, date: string, writer: EventWriter) {
  const days = Math.round((Date.parse(lastDayOf(event)) - Date.parse(dayOf(event.start))) / 86_400_000) + 1;
  if (isAllDay(event)) return days === 1 ? "All day" : `Day ${Math.round((Date.parse(date) - Date.parse(event.start)) / 86_400_000) + 1} of ${days}`;
  if (days === 1) return writer.writeTimes(event.start, event.end);
  if (dayOf(event.start) === date) return `From ${writer.writeTime(event.start)}`;
  return dayOf(event.end) === date ? `Until ${writer.writeTime(event.end)}` : "All day";
}

/** The events of one day under each other. */
export function DayList({ date, events, calendars, writer, away, onOpen }: DayListProps) {
  return (
    <ul>
      {events.map((event) => {
        const calendar = calendars.find(({ id }) => id === event.calendar);
        return (
          <li key={event.id}>
            <button
              type="button"
              data-id={event.id}
              data-on={date}
              onClick={() => onOpen(event)}
              className={cn(
                "flex w-full cursor-pointer items-start gap-3 rounded-md px-2 py-2 text-left text-sm outline-ring transition-colors select-none [-webkit-touch-callout:none] hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 pointer-coarse:py-2.5",
                away === event.id && "opacity-35",
              )}
            >
              <EventSwatch look={calendar?.look ?? "blue"} className="mt-1.25" />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 font-medium wrap-anywhere">{event.title || "New"}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{[writePart(event, date, writer), event.place].filter(Boolean).join(", ")}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

interface NextDaysProps extends Omit<DayListProps, "date"> {
  today: string;
  /** Opens a day with more events than there is space for. */
  onDay: (date: string) => void;
}

/** The first days from today with something new, under the month on tall screens. */
export function NextDays({ today, onDay, ...list }: NextDaysProps) {
  const { events, writer } = list;
  const days = [...new Set(events.map(({ start }) => dayOf(start)))].filter((day) => day > today).sort();
  const plans = [today, ...days.slice(0, 3)].map((date) => ({ date, all: eventsOn(events, date).filter(({ start }) => date === today || dayOf(start) === date) }));
  return (
    <section aria-labelledby="month-calendar-next" className="mx-4 mb-4 shrink-0 rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-2">
      <h2 id="month-calendar-next" className="px-2 pt-2 pb-3 text-base font-semibold">
        Coming up
      </h2>
      <div className="grid min-h-60 grid-cols-4 divide-x">
        {plans.map(({ date, all }) => (
          <div key={date} className="min-w-0 px-2 first:ps-0 last:pe-0">
            <h3 className="px-2 pb-1 text-sm text-muted-foreground">{date === today ? "Today" : writer.shortDay(date)}</h3>
            {all.length ? <DayList {...list} date={date} events={all.slice(0, all.length > 4 ? 3 : 4)} /> : <Nothing>Nothing planned</Nothing>}
            {all.length > 4 && (
              <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => onDay(date)}>
                {all.length - 3} more
              </Button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

interface DayCardProps extends DayListProps {
  isOpen: boolean;
  /** Something from this day is in the air. The card steps aside, so people see the month. */
  isAside: boolean;
  /** The day in the month. The card opens over it. */
  anchor: () => Element | null;
  noun: string;
  onAdd: () => void;
  onClose: () => void;
  onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  focusAfter: () => HTMLElement | boolean;
}

/** One day, opened in its own place. It grows out of the day in the month. */
export function DayCard({ isOpen, isAside, anchor, noun, onAdd, onClose, onPointerDown, focusAfter, ...list }: DayCardProps) {
  const { date, events, writer } = list;
  return (
    <BasePopover.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <BasePopover.Portal>
        <BasePopover.Positioner anchor={anchor} side="bottom" align="center" sideOffset={({ anchor: { height } }) => -height} collisionPadding={8} className="z-50">
          <BasePopover.Popup
            finalFocus={focusAfter}
            onPointerDown={onPointerDown}
            className={cn(
              "flex max-h-[min(26rem,var(--available-height))] w-[max(var(--anchor-width),17rem)] flex-col rounded-xl border border-transparent bg-popover shadow-(--shadow-popup) text-popover-foreground outline-ring focus-visible:outline-2",
              "[clip-path:inset(-3rem)] transition-[clip-path,opacity] duration-240 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:opacity-0 data-ending-style:duration-100 motion-reduce:transition-none",
              "data-starting-style:[clip-path:inset(0_12%_calc(100%-var(--anchor-height))_12%_round_0.5rem)] data-[side=top]:data-starting-style:[clip-path:inset(calc(100%-var(--anchor-height))_12%_0_12%_round_0.5rem)]",
              isAside && "pointer-events-none opacity-0",
            )}
          >
            <div className="flex items-center justify-between gap-2 py-1.5 pr-1.5 pl-4">
              <BasePopover.Title className="text-sm font-medium">{writer.longDay(date)}</BasePopover.Title>
              <Button variant="ghost" size="icon" className="size-8 text-muted-foreground" aria-label={`New ${noun} on this day`} title={`New ${noun}`} onClick={onAdd}>
                <EventIcon path="M12 5v14M5 12h14" />
              </Button>
            </div>
            <div className="min-h-0 overflow-y-auto overscroll-contain px-2 pb-2">
              {events.length ? <DayList {...list} /> : <Nothing>Nothing planned</Nothing>}
            </div>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}

export function Nothing({ children }: { children: ReactNode }) {
  return <p className="px-2 pt-1 pb-3 text-sm text-muted-foreground">{children}</p>;
}
