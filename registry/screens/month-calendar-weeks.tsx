"use client";

import { type KeyboardEvent, type RefObject, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { getWeekday } from "@/components/presets/calendar-dates";
import { useMonthSlide } from "@/components/presets/calendar-slide";
import { type CalendarEvent, dayOf, type EventWriter, isAllDay, lastDayOf } from "@/components/presets/event-dates";
import { useGlide } from "@/components/presets/event-motion";
import { type EventCalendar, eventLooks, EventSwatch } from "@/components/presets/event-parts";
import { growBars, head, isFilled, layoutMonth, line, lowest, type MonthBar, monthOf, shareHeight } from "@/components/presets/month-calendar-layout";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

/** What a line in the month says: the time, if there is one, and the title. */
const writeLine = (event: CalendarEvent, writer: EventWriter) => (isAllDay(event) ? event.title : `${writer.writeTime(event.start)} ${event.title}`);

interface MonthCalendarWeeksProps {
  root: RefObject<HTMLElement | null>;
  weeks: string[][];
  month: string;
  /** The day people are on. */
  date: string;
  today: string;
  events: CalendarEvent[];
  calendars: EventCalendar[];
  writer: EventWriter;
  isWide: boolean;
  loading: boolean;
  /** The one event the Tab key goes to. */
  tabStop?: string;
  /** The event that is being made, moved or changed. */
  active?: CalendarEvent;
  isDragging: boolean;
  onDay: (date: string) => void;
  onDayKey: (event: KeyboardEvent, date: string) => void;
  onOpen: (event: CalendarEvent) => void;
  onFocus: (event: CalendarEvent) => void;
  onBlur: () => void;
  onEventKey: (key: KeyboardEvent, event: CalendarEvent) => void;
  onSwipe: (step: number) => void;
}

/** The weeks of a month, with the events over them. On phones each calendar has one dot on a day, and the day has a list. */
export function MonthCalendarWeeks({ root, weeks, month, date, today, events, calendars, writer, isWide, loading, active, isDragging, onDay, onDayKey, onSwipe, ...rest }: MonthCalendarWeeksProps) {
  const box = useRef<HTMLDivElement>(null);
  const [{ height, letters }, setSpace] = useState({ height: 0, letters: 0 });
  const layout = useCallback(
    (room: number | number[]) => {
      const plan = layoutMonth(events, weeks, room);
      // A filled bar has no dot, so a little more fits.
      const isLong = (event: CalendarEvent) => event.title.length > letters + (isFilled(event) ? 3 : 0);
      return isWide && letters ? { ...plan, bars: growBars(plan.bars, plan.hidden, weeks, room, isLong) } : plan;
    },
    [events, weeks, letters, isWide],
  );
  const next = useMemo(() => {
    if (!isWide || !height || loading) return { heights: weeks.map(() => 1), rooms: weeks.map(() => 3) };
    const { bars } = layout(Infinity);
    return shareHeight(weeks.map((_, week) => Math.max(0, ...bars.filter((bar) => bar.week === week).map(({ lane, rows }) => lane + rows))), height);
  }, [layout, weeks, height, isWide, loading]);
  // The weeks keep their height while an event is in the hand, so the days do not move away from it.
  const [share, setShare] = useState(next);
  if (share !== next && (!isDragging || share.rooms.length !== weeks.length)) setShare(next);
  const { heights, rooms } = share.rooms.length === weeks.length ? share : next;
  const whole = heights.reduce((sum, one) => sum + one, 0);
  /** Where a week starts, in percent. */
  const topOf = (week: number) => (heights.slice(0, week).reduce((sum, one) => sum + one, 0) / whole) * 100;
  const { bars, hidden } = useMemo(() => layout(rooms), [layout, rooms]);
  const lookOf = (event: CalendarEvent) => calendars.find(({ id }) => id === event.calendar)?.look ?? "blue";

  // How much space there is for the weeks, and about how many letters fit in one row.
  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    const measure = () => {
      if (!element.clientHeight) return;
      const height = element.clientHeight;
      const letters = Math.floor((element.clientWidth / 7 - 36) / 6.5);
      setSpace((now) => (now.height === height && now.letters === letters ? now : { height, letters }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [weeks.length, isWide]);

  useGlide(root, bars, month, isDragging ? active?.id : undefined);
  const swipe = useMonthSlide(box, { month: isWide ? undefined : month, count: 1, canGoBack: !isDragging, canGoOn: !isDragging, onSwipe });

  return (
    <div className={cn("flex flex-col overflow-x-clip", isWide ? "mx-4 mb-4 min-h-0 flex-1 overflow-y-clip rounded-xl border border-transparent bg-card shadow-(--shadow-box)" : "shrink-0 touch-pan-y border-b px-2 pb-2")} {...(isWide ? undefined : swipe)}>
      <div aria-hidden="true" className={cn("grid shrink-0 grid-cols-7 text-xs text-muted-foreground", isWide ? "border-b py-2 font-medium" : "pb-1 text-center")}>
        {weeks[0].map((day) => (
          <span key={day} className={cn(isWide && "px-3")}>
            {writer.weekday(day)}
          </span>
        ))}
      </div>
      <div className={cn(isWide && "min-h-0 flex-1 overflow-y-auto")}>
        <div
          ref={box}
          data-slide={isWide || undefined}
          aria-busy={loading || undefined}
          className={cn("relative grid grid-cols-7", isWide ? "min-h-full" : "auto-rows-[3.25rem]")}
          style={isWide ? { gridTemplateRows: heights.map((one) => `minmax(${lowest}px, ${one}fr)`).join(" ") } : undefined}
        >
          {weeks.flatMap((days, week) =>
            days.map((day, column) => {
              const isOutside = monthOf(day) !== month;
              const more = hidden.get(day);
              const isTarget = active && isDragging && dayOf(active.start) <= day && lastDayOf(active) >= day;
              const count = bars.filter((bar) => bar.week === week && bar.from <= column && bar.to >= column).length + (more ?? 0);
              const dots = isWide || loading ? [] : calendars.filter(({ id }) => events.some((event) => event.calendar === id && dayOf(event.start) <= day && lastDayOf(event) >= day));
              return (
                <div
                  key={day}
                  data-date={day}
                  className={cn(
                    "relative min-w-0 transition-colors",
                    isWide && "cursor-cell",
                    isWide && week > 0 && "border-t",
                    isWide && column > 0 && "border-l",
                    isWide && getWeekday(day) % 6 === 0 && "bg-foreground/2.5",
                    isTarget && "bg-accent",
                    !isWide && isTarget && "rounded-md inset-ring inset-ring-foreground",
                  )}
                >
                  <button
                    type="button"
                    data-day={day}
                    tabIndex={day === date ? 0 : -1}
                    aria-current={day === today ? "date" : undefined}
                    aria-pressed={isWide ? undefined : day === date}
                    aria-haspopup={isWide ? "dialog" : undefined}
                    aria-describedby="month-calendar-day-keys"
                    onClick={() => onDay(day)}
                    onKeyDown={(event) => onDayKey(event, day)}
                    className={cn(
                      "group cursor-pointer outline-ring select-none",
                      isWide ? "m-1 grid h-6 min-w-6 place-items-center rounded-full px-1 text-xs transition-colors hover:bg-accent focus-visible:outline-2" : "flex size-full justify-center rounded-md pt-0.5 focus-visible:outline-2",
                      isWide && day === today && "bg-primary font-semibold text-primary-foreground hover:bg-primary/85",
                      isOutside && day !== today && "text-muted-foreground",
                    )}
                  >
                    <span className="sr-only">{`${writer.longDay(day)}, ${count === 1 ? "1 event" : `${count} events`}`}</span>
                    <span
                      aria-hidden="true"
                      className={cn("font-medium tabular-nums", !isWide && "grid size-8 place-items-center rounded-full text-base transition-colors group-aria-pressed:bg-primary group-aria-pressed:text-primary-foreground", !isWide && day === today && day !== date && "inset-ring inset-ring-foreground")}
                    >
                      {writer.dayNumber(day)}
                    </span>
                  </button>
                  {dots.length > 0 && (
                    <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-1.75 flex justify-center gap-1">
                      {dots.slice(0, 4).map(({ id, look }) => (
                        <EventSwatch key={id} look={look} className="size-1.25" />
                      ))}
                    </span>
                  )}
                  {isWide && more && !loading && (
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-hidden="true"
                      onClick={() => onDay(day)}
                      className="absolute inset-x-1 h-5 cursor-pointer truncate rounded-[6px] px-1.5 text-start text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                      style={{ top: head + (rooms[week] - 1) * line }}
                    >
                      {more} more
                    </button>
                  )}
                </div>
              );
            }),
          )}
          {isWide && !loading && (
            <div role="group" aria-label="Events" className="contents">
              {bars.map((bar) => (
                <BarButton key={bar.key} bar={bar} top={topOf(bar.week)} look={lookOf(bar.event)} calendar={calendars.find(({ id }) => id === bar.event.calendar)?.name} letters={letters} writer={writer} isActive={active?.id === bar.event.id} isDragging={isDragging} {...rest} />
              ))}
            </div>
          )}

          {isWide && loading && <LoadingBars weeks={weeks.length} />}
        </div>
      </div>
    </div>
  );
}

interface BarButtonProps extends Pick<MonthCalendarWeeksProps, "writer" | "tabStop" | "isDragging" | "onOpen" | "onFocus" | "onBlur" | "onEventKey"> {
  bar: MonthBar;
  /** Where its week starts, in percent. */
  top: number;
  look: EventCalendar["look"];
  calendar?: string;
  isActive: boolean;
  /** About how many letters fit in one row. */
  letters: number;
}

function BarButton({ bar, top, letters, look, calendar, writer, tabStop, isActive, isDragging, onOpen, onFocus, onBlur, onEventKey }: BarButtonProps) {
  const { event, from, to, lane, rows, startsBefore, endsAfter, isMain } = bar;
  const filled = isFilled(event);
  const canStretch = isAllDay(event);
  // In a narrow day the title is worth more than the time.
  const hasTime = !isAllDay(event) && !startsBefore && (to > from || writeLine(event, writer).length <= letters);
  return (
    <button
      type="button"
      data-id={event.id}
      data-glide={bar.key}
      tabIndex={isMain && tabStop === event.id ? 0 : -1}
      aria-hidden={!isMain || undefined}
      aria-describedby="month-calendar-keys"
      onClick={() => onOpen(event)}
      onFocus={() => onFocus(event)}
      onBlur={onBlur}
      onKeyDown={(key) => onEventKey(key, event)}
      className={cn(
        "absolute flex cursor-pointer items-center gap-1.5 overflow-hidden rounded-[6px] px-2 text-start text-xs/4.5 select-none [-webkit-touch-callout:none]",
        "outline-ring transition-opacity duration-150 focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-1 starting:opacity-0 motion-reduce:transition-none",
        filled ? cn("border-l-3 pl-1.5 font-semibold", eventLooks[look]) : "hover:bg-accent",
        filled && startsBefore && "rounded-l-none border-l-0 pl-2",
        filled && endsAfter && "rounded-r-none",
        isActive && "z-10 ring-2 ring-ring",
        isActive && !filled && "bg-popover",
        isActive && isDragging && "opacity-35 ring-0",
      )}
      style={{
        top: `calc(${top}% + ${head + lane * line}px)`,
        height: rows * line - 2,
        left: `calc(${(from / 7) * 100}% + ${startsBefore ? 0 : 4}px)`,
        width: `calc(${((to - from + 1) / 7) * 100}% - ${(startsBefore ? 0 : 4) + (endsAfter ? 0 : 4)}px)`,
      }}
    >
      <span className="sr-only">{[event.title || "No title yet", writer.writeWhen(event), calendar, event.place].filter(Boolean).join(", ")}</span>
      {!filled && <EventSwatch look={look} className={cn("size-2", rows > 1 && "mt-1.75 self-start")} />}
      <span aria-hidden="true" className={rows > 1 ? "line-clamp-2 wrap-break-word" : "truncate"}>
        {hasTime && <span className="font-normal opacity-80">{writer.writeTime(event.start)} </span>}
        {event.title || "New"}
      </span>
      {canStretch && !startsBefore && <span data-grip="start" className="absolute inset-y-0 left-0 w-1.5 cursor-ew-resize pointer-coarse:hidden" />}
      {canStretch && !endsAfter && <span data-grip="end" className="absolute inset-y-0 right-0 w-1.5 cursor-ew-resize pointer-coarse:hidden" />}
    </button>
  );
}

const shapes = [[0, 1, 3, 0], [0, 4, 1, 0], [1, 0, 1, 0], [1, 2, 4, 0], [1, 3, 2, 1], [2, 1, 5, 0], [2, 2, 1, 1], [3, 0, 2, 0], [3, 4, 2, 0]];

function LoadingBars({ weeks }: { weeks: number }) {
  return shapes.map(([week, from, days, lane]) => (
    <Skeleton
      key={`${week}-${from}-${lane}`}
      className="pointer-events-none absolute h-5 rounded-[6px]"
      style={{ top: `calc(${(week / weeks) * 100}% + ${head + lane * line}px)`, left: `calc(${(from / 7) * 100}% + 4px)`, width: `calc(${(days / 7) * 100}% - 8px)` }}
    />
  ));
}
