import { addDays, addMonths, getWeekday } from "@/components/presets/calendar-dates";
import { type Bar, type CalendarEvent, dayOf, isAllDay, lastDayOf, layoutBars } from "@/components/presets/event-dates";

export const monthOf = (date: string) => `${date.slice(0, 7)}-01`;

/** The weeks that a month touches: four, five or six. */
export function getMonthWeeks(month: string, weekStartsOn: number) {
  const first = addDays(month, -((getWeekday(month) - weekStartsOn + 7) % 7));
  const next = addMonths(month, 1);
  const weeks: string[][] = [];
  for (let start = first; start < next; start = addDays(start, 7)) weeks.push(Array.from({ length: 7 }, (_, day) => addDays(start, day)));
  return weeks;
}

/** One event in one week. An event over two weeks has two. */
export interface MonthBar extends Bar {
  key: string;
  /** How many rows it takes. Two when its whole text needs them and the day has space. */
  rows: number;
  week: number;
  /** The first one in view. The keyboard and screen readers meet the event there. */
  isMain: boolean;
}

/** An event with a filled bar. The others are a line of text, because they take only a part of one day. */
export const isFilled = (event: CalendarEvent) => isAllDay(event) || lastDayOf(event) > dayOf(event.start);

/** One number of rows for all weeks, or one for each. */
type Room = number | number[];
const roomOf = (room: Room, week: number) => (typeof room === "number" ? room : room[week]);

/** Places the events of a month in at most `room` rows a day. Days with more get a number instead of the last row. */
export function layoutMonth(events: CalendarEvent[], weeks: string[][], given: Room) {
  const pieces = new Map<string, number>();
  const hidden = new Map<string, number>();
  const bars = weeks.flatMap((days, week) => {
    const room = roomOf(given, week);
    const all = layoutBars(events, days);
    const isFull = days.map((_, day) => all.some(({ from, to, lane }) => lane >= room && from <= day && to >= day));
    return all.flatMap((bar): MonthBar[] => {
      const { id } = bar.event;
      const touched = days.slice(bar.from, bar.to + 1);
      if (bar.lane >= room || (bar.lane === room - 1 && touched.some((_, at) => isFull[bar.from + at]))) {
        for (const date of touched) hidden.set(date, (hidden.get(date) ?? 0) + 1);
        return [];
      }
      const piece = pieces.get(id) ?? 0;
      pieces.set(id, piece + 1);
      return [{ ...bar, week, rows: 1, key: `${id}/${piece}`, isMain: piece === 0 }];
    });
  });
  return { bars, hidden };
}

/** Gives the events of one day a second row where their text needs it, and moves the ones under them down. */
export function growBars(bars: MonthBar[], hidden: Map<string, number>, weeks: string[][], given: Room, isLong: (event: CalendarEvent) => boolean) {
  const grown = new Map<MonthBar, MonthBar>();
  weeks.forEach((days, week) => {
    const room = roomOf(given, week);
    days.forEach((date, column) => {
      if (hidden.has(date)) return;
      const onDay = bars.filter((bar) => bar.week === week && bar.from <= column && bar.to >= column).sort((a, b) => a.lane - b.lane);
      const isOwn = (bar: MonthBar) => bar.from === bar.to && !bar.startsBefore && !bar.endsAfter;
      const fixed = new Set(onDay.filter((bar) => !isOwn(bar)).map(({ lane }) => lane));
      const own = onDay.filter(isOwn);
      const long = own.filter(({ event }) => isLong(event));
      // The last ones give up their second row first.
      for (; long.length; long.pop()) {
        const taken = new Set(fixed);
        const placed = own.map((bar) => {
          const rows = long.includes(bar) ? 2 : 1;
          let lane = 0;
          while (taken.has(lane) || (rows === 2 && taken.has(lane + 1))) lane++;
          for (let row = 0; row < rows; row++) taken.add(lane + row);
          return { ...bar, lane, rows };
        });
        if (placed.some(({ lane, rows }) => lane + rows > room)) continue;
        own.forEach((bar, at) => grown.set(bar, placed[at]));
        break;
      }
    });
  });
  return bars.map((bar) => grown.get(bar) ?? bar);
}

// The number of the day, and one row for an event, in pixels.
export const head = 30;
export const line = 22;
/** The lowest a week can be. */
export const lowest = head + 2 * line + 4;

/** Shares the height of the month. A week that needs more rows gets them from the weeks with free space. */
export function shareHeight(needs: number[], height: number) {
  const heights = needs.map(() => height / needs.length);
  const rowsIn = (one: number) => Math.max(Math.floor((one - head - 2) / line), 2);
  const spareOf = (one: number, week: number) => Math.max(one - head - 4 - Math.max(Math.min(needs[week], rowsIn(one)), 2) * line, 0);
  for (;;) {
    const missing = heights.map((one, week) => needs[week] - rowsIn(one));
    const most = Math.max(...missing);
    const week = missing.indexOf(most);
    const cost = head + 4 + (rowsIn(heights[week]) + 1) * line - heights[week];
    const spare = heights.map((one, at) => (at === week ? 0 : spareOf(one, at)));
    const total = spare.reduce((sum, one) => sum + one, 0);
    if (most <= 0 || total < cost) break;
    spare.forEach((one, at) => (heights[at] -= (one / total) * cost));
    heights[week] += cost;
  }
  return { heights, rooms: heights.map(rowsIn) };
}

/** Everything on one day, whole days first. */
export const eventsOn = (events: CalendarEvent[], date: string) => layoutBars(events, [date]).map(({ event }) => event);
