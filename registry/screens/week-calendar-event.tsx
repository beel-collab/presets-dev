import type { CSSProperties, KeyboardEvent } from "react";
import { type Bar, type CalendarEvent, type EventWriter, isAllDay } from "@/components/presets/event-dates";
import { type EventCalendar, eventLooks } from "@/components/presets/event-parts";
import { type Part, shortest } from "@/components/presets/week-calendar-layout";
import { cn } from "@/lib/utils";

export interface EventActions {
  calendars: EventCalendar[];
  writer: EventWriter;
  /** The one event the Tab key goes to. The arrow keys go on from there. */
  tabStop?: string;
  /** The event that is being made, moved or changed. */
  active?: string;
  isDragging: boolean;
  onOpen: (event: CalendarEvent) => void;
  onFocus: (event: CalendarEvent) => void;
  onBlur: () => void;
  onKeyDown: (key: KeyboardEvent, event: CalendarEvent) => void;
}

function shared(event: CalendarEvent, { calendars, writer, tabStop, active, isDragging, onOpen, onFocus, onBlur, onKeyDown }: EventActions, isMain: boolean) {
  const calendar = calendars.find(({ id }) => id === event.calendar);
  const isActive = active === event.id;
  return {
    calendar,
    // Said as one sentence. The short texts people see are hidden from screen readers.
    name: <span className="sr-only">{[event.title || "No title yet", writer.writeWhen(event), calendar?.name, event.place].filter(Boolean).join(", ")}</span>,
    props: {
      type: "button" as const,
      "data-id": event.id,
      // The second half of a night is the same event, so the keyboard and screen readers meet it once.
      tabIndex: isMain && tabStop === event.id ? 0 : -1,
      "aria-hidden": !isMain || undefined,
      "aria-describedby": "week-calendar-keys",
      onClick: () => onOpen(event),
      onFocus: () => onFocus(event),
      onBlur,
      onKeyDown: (key: KeyboardEvent) => onKeyDown(key, event),
    },
    look: cn(
      "absolute cursor-pointer overflow-hidden rounded-[6px] border-l-3 text-left text-xs select-none [-webkit-touch-callout:none]",
      "outline-ring transition-opacity duration-150 focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-1 starting:opacity-0 motion-reduce:transition-none",
      eventLooks[calendar?.look ?? "blue"],
      isActive && "z-10 shadow-lg ring-2 ring-ring",
      isActive && isDragging && "opacity-35 shadow-none ring-0",
    ),
  };
}

// The words stand on the line of the time it is now, so it never crosses them.
const overLine = "relative z-11 bg-inherit";

/** One event between the hours. */
export function TimedEvent({ part, isMain, days, ...actions }: { part: Part; isMain: boolean; days: number } & EventActions) {
  const { event, day, from, to, left, width, isFirst, isLast } = part;
  const { calendar, name, props, look } = shared(event, actions, isMain);
  const minutes = Math.max(to - from, shortest);
  // A little room on the right stays free, to add something at the same time.
  const share = 0.95;
  const isNarrow = days > 1 && width < 0.6;
  const isTiny = days > 1 && width < 0.4;
  // In a narrow box the color says who it is, so the name of the event gets that space.
  const hasMore = minutes >= 75 && !isNarrow && Boolean(event.place || calendar);
  // From two hours on there is room to write the place in full.
  const moreLines = !hasMore ? 0 : minutes >= 120 ? 2 : 1;
  const lines = Math.max(Math.floor((minutes / 60) * 3.25 - 0.625) - (isTiny ? 0 : 1) - moreLines, 1);
  const time = isNarrow ? actions.writer.writeTime(event.start) : actions.writer.writeTimes(event.start, event.end);

  return (
    <button
      {...props}
      data-part={part.key}
      data-glide={part.key}
      className={cn(look, !isFirst && "rounded-t-none", !isLast && "rounded-b-none", minutes < 40 ? "flex items-center px-1.5" : cn("flex flex-col items-start py-1", isTiny ? "px-1" : isNarrow ? "pr-0.5 pl-1.5" : "px-2"))}
      style={{
        top: `calc(var(--hour) * ${from / 60} + 1px)`,
        height: `calc(var(--hour) * ${minutes / 60} - 2px)`,
        left: `calc(${((day + left * share) / days) * 100}% + 1px)`,
        width: `calc(${((width * share) / days) * 100}% - 2px)`,
      }}
    >
      {name}
      {minutes < 40 ? (
        // One line. A time that does not fit beside the title wraps out of sight.
        <span aria-hidden="true" className="flex h-4 min-w-0 flex-1 flex-wrap gap-x-1.5 overflow-hidden">
          <span className="max-w-full truncate font-semibold">{event.title || "New"}</span>
          <span data-time className={cn("max-w-full truncate opacity-80", isTiny && "hidden")}>{time}</span>
        </span>
      ) : (
        <>
          <span aria-hidden="true" className={cn("line-clamp-(--lines) shrink-0 font-semibold wrap-break-word", overLine)} style={{ "--lines": lines } as CSSProperties}>{event.title || "New"}</span>
          <span data-time aria-hidden="true" className={cn("max-w-full shrink-0 truncate opacity-80", overLine, isTiny && "hidden")}>{time}</span>
        </>
      )}
      {hasMore && (
        <span aria-hidden="true" className={cn("shrink-0 text-balance opacity-80", moreLines > 1 ? "line-clamp-2" : "line-clamp-1", overLine)}>{[calendar?.name, event.place].filter(Boolean).join(", ")}</span>
      )}
      {isFirst && <span data-grip="start" className="absolute inset-x-0 top-0 h-1.5 cursor-ns-resize pointer-coarse:hidden" />}
      {isLast && <span data-grip="end" className="absolute inset-x-0 bottom-0 h-1.5 cursor-ns-resize pointer-coarse:hidden" />}
    </button>
  );
}

/** One event in the row of whole days. */
export function DayEvent({ bar, days, ...actions }: { bar: Bar; days: number } & EventActions) {
  const { event, from, to, lane, startsBefore, endsAfter } = bar;
  const { name, props, look } = shared(event, actions, true);
  const canStretch = isAllDay(event);

  return (
    <button
      {...props}
      data-part={`${event.id}/bar`}
      data-glide={`${event.id}/bar`}
      className={cn(look, "flex h-5.5 items-center gap-1.5 px-2 font-semibold pointer-coarse:h-7", startsBefore && "rounded-l-none border-l-0", endsAfter && "rounded-r-none")}
      style={{
        top: `calc(var(--bar) * ${lane})`,
        left: `calc(${(from / days) * 100}% + ${startsBefore ? 0 : 1}px)`,
        width: `calc(${((to - from + 1) / days) * 100}% - ${endsAfter ? 1 : 4}px)`,
      }}
    >
      {name}
      <span aria-hidden="true" className="truncate">
        {event.title || "New"}
      </span>
      {!canStretch && <span aria-hidden="true" className="shrink-0 font-normal opacity-80">{actions.writer.writeTimes(event.start, event.end)}</span>}
      {canStretch && !startsBefore && <span data-grip="start" className="absolute inset-y-0 left-0 w-1.5 cursor-ew-resize pointer-coarse:hidden" />}
      {canStretch && !endsAfter && <span data-grip="end" className="absolute inset-y-0 right-0 w-1.5 cursor-ew-resize pointer-coarse:hidden" />}
    </button>
  );
}
