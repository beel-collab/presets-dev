"use client";

import { type KeyboardEvent, type RefObject, useMemo, useRef } from "react";
import { getWeekday } from "@/components/presets/calendar-dates";
import { useMonthSlide } from "@/components/presets/calendar-slide";
import { type CalendarEvent, clockChange, dayOf, layoutBars, toMinutes, toMoment } from "@/components/presets/event-dates";
import { Skeleton } from "@/components/presets/skeleton";
import { DayEvent, type EventActions, TimedEvent } from "@/components/presets/week-calendar-event";
import { isInTopRow, layoutParts } from "@/components/presets/week-calendar-layout";
import { useGlide } from "@/components/presets/event-motion";
import { cn } from "@/lib/utils";

const hours = Array.from({ length: 23 }, (_, index) => index + 1);
const clockBand = "bg-[repeating-linear-gradient(-45deg,var(--border)_0_1px,transparent_1px_6px)]";

/** An empty place that the keyboard is on. */
export interface Spot {
  date: string;
  from: number;
  minutes: number;
}

interface WeekCalendarGridProps extends EventActions {
  scroller: RefObject<HTMLDivElement | null>;
  days: string[];
  events: CalendarEvent[];
  loading: boolean;
  isWide: boolean;
  now?: string;
  timeZone: string;
  /** Shown while there is nothing at all. */
  hint?: string;
  spot: Spot;
  onSpotKey: (event: KeyboardEvent) => void;
  onAdd: () => void;
  /** Called with 1 or -1 after a swipe on a phone. */
  onSwipe: (step: number) => void;
  onPointerDown: (event: React.PointerEvent<HTMLElement>, events: CalendarEvent[]) => void;
}

/** The days next to each other, with the hours from top to bottom. */
export function WeekCalendarGrid({ scroller, days, events, loading, isWide, now, timeZone, hint, spot, onSpotKey, onAdd, onSwipe, onPointerDown, ...actions }: WeekCalendarGridProps) {
  const { writer, isDragging } = actions;
  const row = useRef<HTMLDivElement>(null);
  const { parts, bars } = useMemo(
    () => ({ parts: layoutParts(events.filter((event) => !isInTopRow(event)), days), bars: layoutBars(events.filter(isInTopRow), days) }),
    [events, days],
  );
  const lanes = Math.max(0, ...bars.map(({ lane }) => lane + 1));
  const today = now && dayOf(now);
  const minute = now ? toMinutes(now) - toMinutes(dayOf(now)) : 0;
  const todayAt = today ? days.indexOf(today) : -1;
  const met = new Set<string>();

  useGlide(scroller, parts, isWide ? days[0] : "", isDragging ? actions.active : undefined);
  const swipe = useMonthSlide(row, { month: isWide ? undefined : days[0], count: 1, canGoBack: !isDragging, canGoOn: !isDragging, onSwipe });

  return (
    <div
      ref={scroller}
      aria-busy={loading || undefined}
      onPointerDown={(event) => !loading && onPointerDown(event, events)}
      className={cn(
        "relative min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-pt-32 scroll-pb-8 [--bar:1.625rem] [--gutter:3.25rem] [--hour:3.25rem] pointer-coarse:[--bar:2rem] pointer-coarse:[--hour:3.75rem]",
        isWide && "mx-4 mb-4 rounded-xl border border-transparent bg-card shadow-(--shadow-box)",
        isDragging && "cursor-grabbing select-none [&_*]:cursor-[inherit]!",
      )}
    >
      <div data-top-row className="sticky top-0 z-30 border-b bg-background @2xl:bg-card">
        {isWide && (
          <div className="flex pl-(--gutter)" data-slide>
            {days.map((date) => (
              <p key={date} aria-current={date === today ? "date" : undefined} className="flex min-w-0 flex-1 items-center justify-center gap-1.5 pt-1 pb-2 text-sm text-muted-foreground">
                <span className="truncate">{writer.weekday(date)}</span>
                <span className={cn("grid h-6 min-w-6 place-items-center rounded-full px-1 font-medium text-foreground tabular-nums", date === today && "bg-primary text-primary-foreground")}>
                  {writer.dayNumber(date)}
                </span>
              </p>
            ))}
          </div>
        )}
        <div className={cn("flex max-h-34 overflow-y-auto [scrollbar-width:none]", !isWide && !lanes && "hidden")}>
          <span aria-hidden="true" className="w-(--gutter) shrink-0 pt-1 pr-2 text-right text-xs leading-4 text-muted-foreground">
            {lanes > 0 && "All day"}
          </span>
          <div
            data-all-day
            data-slide
            className="relative min-w-0 flex-1 cursor-cell"
            // One free row below, to press for something new.
            style={{ height: `calc(var(--bar) * ${lanes} + ${lanes ? "0.375rem" : "1rem"})` }}
          >
            {!loading && bars.map((bar) => <DayEvent key={bar.event.id} bar={bar} days={days.length} {...actions} />)}
          </div>
        </div>
      </div>

      <div className="flex">
        <div aria-hidden="true" className="relative w-(--gutter) shrink-0 text-right text-xs text-muted-foreground tabular-nums">
          {hours.map((hour) => (
            // The time it is now covers a label that is too close.
            <span key={hour} className={cn("absolute right-2 -translate-y-1/2", todayAt >= 0 && Math.abs(hour * 60 - minute) < 22 && "invisible")} style={{ top: `calc(var(--hour) * ${hour})` }}>
              {writer.hour(hour)}
            </span>
          ))}
          {todayAt >= 0 && now && (
            <span className="absolute right-2 -translate-y-1/2 font-semibold text-destructive" style={{ top: `calc(var(--hour) * ${minute / 60})` }}>
              {writer.clock(now)}
            </span>
          )}
        </div>
        <div
          data-hours
          className={cn("relative h-[calc(var(--hour)*24)] min-w-0 flex-1 cursor-cell overflow-x-clip", !isWide && "touch-pan-y")}
          style={{ backgroundImage: "linear-gradient(var(--border) 1px, transparent 1px)", backgroundSize: "100% var(--hour)" }}
          {...(isWide ? undefined : swipe)}
        >
          <div ref={row} data-slide={isWide || undefined} className="absolute inset-0">
            {days.map((date, index) => {
              const change = clockChange(date, timeZone);
              const isWeekend = getWeekday(date) % 6 === 0;
              return (
                <div key={date} className={cn("absolute inset-y-0 border-l", isWeekend && isWide && "bg-foreground/2.5")} style={{ left: `${(index / days.length) * 100}%`, width: `${100 / days.length}%` }}>
                  {change && (
                    <p
                      className={cn("absolute inset-x-0 flex items-center px-2 text-xs text-muted-foreground", clockBand)}
                      style={{ top: `calc(var(--hour) * ${change.from / 60})`, height: `calc(var(--hour) * ${(change.to - change.from) / 60})` }}
                    >
                      <span className="bg-background px-1">{change.isMissing ? "The clock skips this hour" : "This hour comes twice"}</span>
                    </p>
                  )}
                </div>
              );
            })}
            {todayAt >= 0 && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-0" style={{ top: `calc(var(--hour) * ${minute / 60})` }}>
                <div className="absolute inset-x-0 h-px bg-destructive/40" />
              </div>
            )}
            {/* Today the line runs over the events, so it stays in one piece. */}
            {todayAt >= 0 && (
              <div aria-hidden="true" className="pointer-events-none absolute z-10 h-px bg-destructive" style={{ top: `calc(var(--hour) * ${minute / 60})`, left: `${(todayAt / days.length) * 100}%`, width: `${100 / days.length}%` }}>
                <span className={cn("absolute top-1/2 left-0 size-2.5 -translate-y-1/2 rounded-full bg-destructive ring-2 ring-card", todayAt > 0 && "-translate-x-1/2")} />
              </div>
            )}

            {hint && !loading && (
              <p className="pointer-events-none absolute inset-x-0 top-[calc(var(--hour)*13)] flex -translate-y-1/2 justify-center px-4 text-sm text-muted-foreground">
                <span className="rounded-full bg-muted px-4 py-2 text-center">{hint}</span>
              </p>
            )}
            {loading ? (
              <LoadingParts days={days.length} />
            ) : (
              <div role="group" aria-label="Events">
                {parts.map((part) => {
                  const isMain = !met.has(part.event.id);
                  met.add(part.event.id);
                  return <TimedEvent key={part.key} part={part} isMain={isMain} days={days.length} {...actions} />;
                })}
              </div>
            )}
            {!loading && days.includes(spot.date) && (
              <button
                type="button"
                data-spot
                onClick={onAdd}
                onKeyDown={onSpotKey}
                aria-describedby="week-calendar-spot-keys"
                className="pointer-events-none absolute z-20 rounded-[6px] border border-dashed border-foreground bg-background px-2 py-1 text-left text-xs opacity-0 outline-ring focus-visible:opacity-100 focus-visible:outline-2"
                style={{
                  top: `calc(var(--hour) * ${spot.from / 60})`,
                  height: `calc(var(--hour) * ${spot.minutes / 60})`,
                  left: `${(days.indexOf(spot.date) / days.length) * 100}%`,
                  width: `${100 / days.length}%`,
                }}
              >
                <span className="sr-only">{`Empty place, ${writer.longDay(spot.date)}, `}</span>
                <span className="absolute top-1 left-2">{writer.writeTimes(toMoment(toMinutes(spot.date) + spot.from), toMoment(toMinutes(spot.date) + spot.from + spot.minutes))}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const shapes = [[0, 9, 2], [1, 10, 1.5], [1, 14, 2], [2, 9, 1], [2, 13, 2.5], [3, 10, 2], [4, 9, 3], [4, 15, 1], [5, 11, 2], [6, 10, 1.5]];

function LoadingParts({ days }: { days: number }) {
  return shapes
    .filter(([day]) => days > 1 || day === 1)
    .map(([day, hour, length]) => (
      <Skeleton
        key={`${day}-${hour}`}
        className="absolute rounded-[6px]"
        style={{ top: `calc(var(--hour) * ${hour} + 1px)`, height: `calc(var(--hour) * ${length} - 2px)`, left: `calc(${((days > 1 ? day : 0) / days) * 100}% + 1px)`, width: `calc(${95 / days}% - 2px)` }}
      />
    ));
}
