import { type CalendarEvent, dayOf, type EventWriter, getWeek, lastDayOf } from "@/components/presets/event-dates";
import { type EventCalendar, EventSwatch } from "@/components/presets/event-parts";
import { cn } from "@/lib/utils";

interface WeekCalendarStripProps {
  /** The day people look at. */
  date: string;
  today: string;
  events: CalendarEvent[];
  calendars: EventCalendar[];
  weekStartsOn: number;
  writer: EventWriter;
  onShow: (date: string) => void;
}

/** The days of the week in one row, for phones. */
export function WeekCalendarStrip({ date, today, events, calendars, weekStartsOn, writer, onShow }: WeekCalendarStripProps) {
  return (
    <div role="group" aria-label="Days of this week" className="flex shrink-0 border-b px-2 pb-1.5">
      {getWeek(date, weekStartsOn).map((day) => {
        const planned = events.filter((event) => dayOf(event.start) <= day && lastDayOf(event) >= day);
        const count = planned.length;
        return (
          <button
            key={day}
            type="button"
            aria-pressed={day === date}
            aria-current={day === today ? "date" : undefined}
            onClick={() => onShow(day)}
            className="group flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-0.5 rounded-md py-1 text-xs text-muted-foreground outline-ring focus-visible:outline-2"
          >
            <span className="sr-only">{`${writer.longDay(day)}, ${count === 1 ? "1 event" : `${count} events`}`}</span>
            <span aria-hidden="true">{writer.weekday(day)}</span>
            <span aria-hidden="true" className={cn("grid size-8 place-items-center rounded-full text-base font-medium text-foreground tabular-nums transition-colors group-aria-pressed:bg-primary group-aria-pressed:text-primary-foreground", day === today && day !== date && "inset-ring inset-ring-foreground")}>
              {writer.dayNumber(day)}
            </span>
            {/* One dot for each event, up to three. */}
            <span aria-hidden="true" className="flex h-1 gap-0.5">
              {planned.slice(0, 3).map(({ id, calendar }) => (
                <EventSwatch key={id} look={calendars.find((one) => one.id === calendar)?.look ?? "blue"} className="size-1" />
              ))}
            </span>
          </button>
        );
      })}
    </div>
  );
}
