import { addDays } from "@/components/presets/calendar-dates";
import { byStart, type CalendarEvent, isAllDay, lengthOf, toMinutes } from "@/components/presets/event-dates";

const day = 24 * 60;
/** Short events are this high, so their title still fits. Events that would cover each other stand side by side. */
export const shortest = 25;

/** The part of an event on one day. A night has two. */
export interface Part {
  key: string;
  event: CalendarEvent;
  /** Which of the shown days, from 0. */
  day: number;
  /** Minutes from midnight. */
  from: number;
  to: number;
  isFirst: boolean;
  isLast: boolean;
  /** Where it stands from the left, and how wide it is, as parts of the day. */
  left: number;
  width: number;
}

/** Whole days, and everything of a day or longer, go in the row on top. */
export const isInTopRow = (event: CalendarEvent) => isAllDay(event) || lengthOf(event) >= day;

/** Cuts events at midnight, and puts the ones at the same time side by side. */
export function layoutParts(events: CalendarEvent[], days: string[]): Part[] {
  return days.flatMap((date, index) => {
    const midnight = toMinutes(date);
    const parts: Part[] = events
      .filter((event) => event.start < addDays(date, 1) && toMinutes(event.end) > midnight)
      .sort(byStart)
      .map((event) => {
        const [from, to] = [toMinutes(event.start) - midnight, toMinutes(event.end) - midnight];
        return { event, key: `${event.id}/${from < 0 ? "after" : "start"}`, day: index, from: Math.max(from, 0), to: Math.min(to, day), isFirst: from >= 0, isLast: to <= day, left: 0, width: 1 };
      });

    // A group is a chain of events that touch each other in time. Each group shares the width of the day.
    let group: Part[] = [];
    let groupEnd = 0;
    const share = () => {
      const columns: Part[][] = [];
      for (const part of group) {
        const free = columns.find((column) => endOf(column[column.length - 1]) <= part.from);
        if (free) free.push(part);
        else columns.push([part]);
      }
      columns.forEach((column, position) => {
        for (const part of column) {
          // It gets wider until something on its right is in the way.
          let next = position + 1;
          while (next < columns.length && columns[next].every((other) => other.from >= endOf(part) || endOf(other) <= part.from)) next++;
          part.left = position / columns.length;
          part.width = (next - position) / columns.length;
        }
      });
      group = [];
    };
    for (const part of parts) {
      if (part.from >= groupEnd) share();
      group.push(part);
      groupEnd = Math.max(groupEnd, endOf(part));
    }
    share();
    return parts;
  });
}

const endOf = ({ from, to }: Part) => Math.max(to, from + shortest);
