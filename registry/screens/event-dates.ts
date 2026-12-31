import { addDays, dateFormatter } from "@/components/presets/calendar-dates";

export interface CalendarEvent {
  id: string;
  title: string;
  /** The id of the calendar it belongs to. */
  calendar: string;
  /** "2026-03-10" for whole days, or "2026-03-10T09:30". It is the time on the clock in your place, without a time zone. */
  start: string;
  /** For whole days the last day, which counts too. For times, the moment it ends. */
  end: string;
  place?: string;
  note?: string;
}

const dayMinutes = 24 * 60;

// A moment as minutes on an endless clock without time zones, so adding an hour or a day is plain math.
export const toMinutes = (moment: string) => Date.parse(moment.length === 10 ? `${moment}T00:00Z` : `${moment}Z`) / 60_000;
export const toMoment = (minutes: number) => new Date(minutes * 60_000).toISOString().slice(0, 16);

export const dayOf = (moment: string) => moment.slice(0, 10);
export const isAllDay = ({ start }: CalendarEvent) => start.length === 10;
export const lengthOf = ({ start, end }: CalendarEvent) => toMinutes(end) - toMinutes(start);

/** The last day an event touches. A class that ends at midnight does not touch the next day. */
export function lastDayOf(event: CalendarEvent) {
  if (isAllDay(event)) return event.end;
  return dayOf(toMoment(Math.max(toMinutes(event.end) - 1, toMinutes(event.start))));
}

/** Moves an event and keeps its length on the clock, also when the clock changes that night. */
export function moveEvent(event: CalendarEvent, days: number, minutes = 0): CalendarEvent {
  const move = (moment: string) =>
    isAllDay(event) ? addDays(moment, days) : toMoment(toMinutes(moment) + days * dayMinutes + minutes);
  return { ...event, start: move(event.start), end: move(event.end) };
}

export const byStart = (a: CalendarEvent, b: CalendarEvent) =>
  dayOf(a.start).localeCompare(dayOf(b.start)) ||
  Number(isAllDay(b)) - Number(isAllDay(a)) ||
  a.start.localeCompare(b.start) ||
  toMinutes(b.end) - toMinutes(a.end) ||
  a.id.localeCompare(b.id);

export interface Bar {
  event: CalendarEvent;
  /** The first and last column. */
  from: number;
  to: number;
  /** The row, from 0. Two bars on the same day never share one. */
  lane: number;
  startsBefore: boolean;
  endsAfter: boolean;
}

/** Puts events on rows, as bars over the days they touch. The days follow each other. */
export function layoutBars(events: CalendarEvent[], days: string[]): Bar[] {
  const [first, last] = [days[0], days[days.length - 1]];
  const lanes: number[] = [];
  return events
    .filter((event) => dayOf(event.start) <= last && lastDayOf(event) >= first)
    .map((event) => ({ event, start: dayOf(event.start), end: lastDayOf(event) }))
    .sort((a, b) => a.start.localeCompare(b.start) || Number(b.end > b.start) - Number(a.end > a.start) || b.end.localeCompare(a.end) || byStart(a.event, b.event))
    .map(({ event, start, end }) => {
      const from = start < first ? 0 : days.indexOf(start);
      const to = end > last ? days.length - 1 : days.indexOf(end);
      const free = lanes.findIndex((taken) => taken < from);
      const lane = free < 0 ? lanes.length : free;
      lanes[lane] = to;
      return { event, from, to, lane, startsBefore: start < first, endsAfter: end > last };
    });
}

const clocks = new Map<string, Intl.DateTimeFormat>();

/** What the clock in a time zone shows, for real minutes since 1970. */
function clockAt(real: number, timeZone: string) {
  let clock = clocks.get(timeZone);
  if (!clock) {
    clock = new Intl.DateTimeFormat("sv-SE", { timeZone, dateStyle: "short", timeStyle: "short" });
    clocks.set(timeZone, clock);
  }
  // Swedish writes "2026-03-10 09:30".
  return toMinutes(clock.format(real * 60_000).replace(" ", "T"));
}

/** The real minutes since 1970 of a moment on the clock in a time zone. */
function toReal(moment: string, timeZone: string) {
  const clock = toMinutes(moment);
  const guess = clock - (clockAt(clock, timeZone) - clock);
  return guess + clock - clockAt(guess, timeZone);
}

/** The time it is now in a time zone. Call it in the browser, not while the server writes the page. */
export const getNow = (timeZone: string) => toMoment(clockAt(Math.floor(Date.now() / 60_000), timeZone));

/** How long an event really takes. A night when the clock changes is an hour shorter or longer. */
export const realLength = ({ start, end }: CalendarEvent, timeZone: string) => toReal(end, timeZone) - toReal(start, timeZone);

/** False for a time the clock jumps over, such as 02:30 on the first day of summer time. */
export const isOnClock = (moment: string, timeZone: string) => clockAt(toReal(moment, timeZone), timeZone) === toMinutes(moment);

/** On a day when the clock changes: the hour that is missing, or that comes twice, in minutes from midnight. */
export function clockChange(date: string, timeZone: string) {
  const midnight = toReal(date, timeZone);
  const shift = dayMinutes - (toReal(addDays(date, 1), timeZone) - midnight);
  if (!shift) return;
  const start = toMinutes(date);
  let at = 0;
  while (at < dayMinutes && clockAt(midnight + at, timeZone) === start + at) at += 30;
  return { isMissing: shift > 0, from: shift > 0 ? at : at + shift, to: shift > 0 ? at + shift : at };
}

export const getWeek = (date: string, weekStartsOn: number) => {
  const back = (new Date(`${date}T00:00Z`).getUTCDay() - weekStartsOn + 7) % 7;
  return Array.from({ length: 7 }, (_, day) => addDays(date, day - back));
};

/** Writes times and lengths. Whole hours are short in languages with AM and PM, such as "9 AM". */
export function eventWriter(locale: string) {
  const time = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
  const has12Hours = Boolean(time.resolvedOptions().hour12);
  // Browsers and servers do not agree on the kind of space before AM and PM.
  const clean = (text: string) => (has12Hours ? text.replace(/:00(?=\D|$)/g, "") : text).replace(/[\u2009\u202f]/g, " ");
  const date = (moment: string) => new Date(toMinutes(moment) * 60_000);
  const longDay = dateFormatter(locale, { weekday: "long", month: "long", day: "numeric" });
  const shortDay = dateFormatter(locale, { weekday: "short", month: "short", day: "numeric" });
  const unit = (value: number, name: string) => new Intl.NumberFormat(locale, { style: "unit", unit: name, unitDisplay: "long", maximumFractionDigits: 2 }).format(value);

  const writeTime = (moment: string) => clean(time.format(date(moment)));
  const writeTimes = (start: string, end: string) => (start === end ? writeTime(start) : dayOf(start) === dayOf(end) ? clean(time.formatRange(date(start), date(end))) : `${writeTime(start)} – ${writeTime(end)}`);
  const writeLength = (minutes: number) => {
    if (minutes >= dayMinutes && minutes % dayMinutes === 0) return unit(minutes / dayMinutes, "day");
    const hours = Math.floor(minutes / 60);
    return [hours && unit(hours, "hour"), minutes % 60 && unit(minutes % 60, "minute")].filter(Boolean).join(" ");
  };

  /** Everything about when it is, such as "Tuesday, March 10, 6 – 8 PM". */
  function writeWhen(event: CalendarEvent, day = longDay) {
    const [first, last] = [dayOf(event.start), lastDayOf(event)];
    if (isAllDay(event)) return first === last ? day(first) : `${day(first)} to ${day(last)}`;
    if (dayOf(event.end) === first) return `${day(first)}, ${writeTimes(event.start, event.end)}`;
    return `${day(first)}, ${writeTime(event.start)} to ${day(dayOf(event.end))}, ${writeTime(event.end)}`;
  }

  return {
    writeTime,
    writeTimes,
    writeLength,
    writeWhen,
    longDay,
    shortDay,
    weekday: dateFormatter(locale, { weekday: "short" }),
    dayNumber: dateFormatter(locale, { day: "numeric" }),
    month: dateFormatter(locale, { month: "long", year: "numeric" }),
    /** The label next to a line of the calendar. */
    hour: (hour: number) => writeTime(`2000-01-01T${String(hour).padStart(2, "0")}:00`),
    /** The time without AM or PM. */
    clock: (moment: string) => time.formatToParts(date(moment)).filter(({ type }) => type !== "dayPeriod").map(({ value }) => value).join("").trim(),
    /** From one day to another, such as "March 8 – 14, 2026". */
    range: (start: string, end: string) =>
      new Intl.DateTimeFormat(locale, { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).formatRange(date(start), date(end)).replace(/[\u2009\u202f]/g, " "),
  };
}
export type EventWriter = ReturnType<typeof eventWriter>;
