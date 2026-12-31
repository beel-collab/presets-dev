import type { Colleague } from "@/components/presets/directory-people";

const minute = 60_000;
const day = 24 * 60 * minute;
const clocks = new Map<string, Intl.DateTimeFormat>();

/** What the clock and the calendar on the wall show in a place. */
export function wallClock(zone: string, at: number) {
  let clock = clocks.get(zone);
  if (!clock) {
    clock = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" });
    clocks.set(zone, clock);
  }
  const parts: Record<string, number> = {};
  for (const { type, value } of clock.formatToParts(at)) parts[type] = Number(value);
  const wall = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
  return { date: new Date(wall).toISOString().slice(0, 10), minutes: parts.hour * 60 + parts.minute, offset: Math.round((wall - at) / minute) };
}

/** The moment when the clock in a place shows this time. Summer time is counted. */
function momentOf(zone: string, date: string, minutes: number) {
  const wall = Date.parse(`${date}T00:00:00Z`) + minutes * minute;
  const near = wall - wallClock(zone, wall).offset * minute;
  return wall - wallClock(zone, near).offset * minute;
}

const addDays = (date: string, count: number) => new Date(Date.parse(`${date}T00:00:00Z`) + count * day).toISOString().slice(0, 10);
const weekday = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();
const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const worksOn = (person: Colleague, date: string) => (person.days ?? [1, 2, 3, 4, 5]).includes(weekday(date)) && !(person.away && date < person.away.until);

export function writeTime(at: number, zone: string, locale: string) {
  return new Intl.DateTimeFormat(locale, { timeZone: zone, hour: "numeric", minute: "2-digit" }).format(at);
}

const writeDay = (date: string, locale: string, isShort = false) =>
  new Intl.DateTimeFormat(locale, { timeZone: "UTC", weekday: "long", ...(isShort ? {} : { month: "short", day: "numeric" }) }).format(Date.parse(date));

/** Whether somebody is at work right now, and if not, when they are back. */
export function getPresence(person: Colleague, zone: string, now: number, locale: string) {
  const { date, minutes } = wallClock(zone, now);
  const [start, end] = person.hours.map(toMinutes);
  const at = (time: number, on = date) => writeTime(momentOf(zone, on, time), zone, locale);
  if (person.away && date < person.away.until) return { isHere: false, isAway: true, text: `Away, back on ${writeDay(person.away.until, locale)}` };
  if (worksOn(person, date)) {
    if (minutes >= start && minutes < end) return { isHere: true, isAway: false, text: `At work until ${at(end)}` };
    if (minutes < start) return { isHere: false, isAway: false, text: `Starts at ${at(start)}` };
  }
  for (let count = 1; count <= 7; count++) {
    const next = addDays(date, count);
    if (worksOn(person, next)) return { isHere: false, isAway: false, text: `Back ${count === 1 ? "tomorrow" : `on ${writeDay(next, locale, true)}`} at ${at(start, next)}` };
  }
  return { isHere: false, isAway: false, text: "Not at work" };
}

export function writeDistance(zone: string, mine: string, now: number) {
  const minutes = wallClock(zone, now).offset - wallClock(mine, now).offset;
  if (minutes === 0) return "same time as you";
  const hours = Math.abs(minutes) / 60;
  const whole = Math.floor(hours);
  const count = hours === whole ? `${whole}` : hours - whole === 0.5 ? `${whole || ""}½` : `${whole}:${String(Math.abs(minutes) % 60).padStart(2, "0")}`;
  return `${count} ${hours <= 1 ? "hour" : "hours"} ${minutes > 0 ? "ahead of" : "behind"} you`;
}

type Span = [number, number];

export interface SharedDay {
  /** The day in the place of the first person. */
  date: string;
  start: number;
  end: number;
  mine: Span[];
  theirs: Span[];
  both: Span[];
}

/** The hours two people work, on one day of the first person. */
function getDay(me: Colleague, myZone: string, person: Colleague, zone: string, date: string): SharedDay {
  const start = momentOf(myZone, date, 0);
  const end = momentOf(myZone, addDays(date, 1), 0);
  const cut = ([from, to]: Span): Span => [Math.max(from, start), Math.min(to, end)];
  const spans = (one: Colleague, place: string) =>
    // Far away, one day here is parts of two days there.
    [-1, 0, 1]
      .map((count) => addDays(date, count))
      .filter((on) => worksOn(one, on))
      .map((on) => cut([momentOf(place, on, toMinutes(one.hours[0])), momentOf(place, on, toMinutes(one.hours[1]))]))
      .filter(([from, to]) => to > from);
  const mine = spans(me, myZone);
  const theirs = spans(person, zone);
  const both = mine.flatMap(([a, b]) => theirs.map(([c, d]): Span => [Math.max(a, c), Math.min(b, d)])).filter(([from, to]) => to > from);
  return { date, start, end, mine, theirs, both };
}

/** The next day on which both are at work at the same time. Without one, today. */
export function getSharedDay(me: Colleague, myZone: string, person: Colleague, zone: string, now: number): SharedDay {
  const today = wallClock(myZone, now).date;
  for (let count = 0; count < 28; count++) {
    const one = getDay(me, myZone, person, zone, addDays(today, count));
    if (one.both.some(([, to]) => to > now)) return one;
  }
  return getDay(me, myZone, person, zone, today);
}

export function writeSharedDay(shared: SharedDay, zone: string, now: number, locale: string) {
  const today = wallClock(zone, now).date;
  const next = shared.both.find(([, to]) => to > now);
  if (!next) return "You are never at work at the same time. Write, and read the answer the next day.";
  const [from, to] = next.map((at) => writeTime(at, zone, locale));
  if (next[0] <= now) return `You are both at work now, until ${to}.`;
  const on = shared.date === today ? "today" : shared.date === addDays(today, 1) ? "tomorrow" : `on ${writeDay(shared.date, locale)}`;
  return `You are both at work ${on} from ${from} to ${to}, your time.`;
}
