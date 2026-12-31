import { addDays, getWeekday } from "@/components/presets/calendar-dates";
import { getMoment, readMoment, toNumber } from "@/components/presets/date-time-picker-zone";

export interface MeetingPerson {
  id: string;
  name: string;
  /** The address of the picture. */
  src?: string;
  /** Where they are, such as "America/New_York". */
  timeZone: string;
  /** The person who is looking at this page. All times are on this clock. */
  you?: boolean;
  /** The meeting can happen without them. */
  mayCome?: boolean;
  /** When they work, on their own clock. By default 09:00 to 17:00. */
  hours?: { start: string; end: string };
  /** The days they work. 0 is Sunday. By default Monday to Friday. */
  workdays?: number[];
  /** When they are not free, as exact moments: "2027-03-16T10:00:00Z". Leave it out when you cannot see their calendar. */
  busy?: { start: string; end: string }[];
}

/** What one person is like at one time, the best first. */
export const kinds = ["free", "unknown", "early", "late", "night", "off", "busy"] as const;
export type Kind = (typeof kinds)[number];

export interface Slot {
  kind: Kind;
  /** Minutes before or after their working hours. */
  outside: number;
}

/** One day on the clock of the person who looks, cut in quarters of an hour. */
export interface MeetingDay {
  date: string;
  /** When each quarter starts. A day has 92 or 100 of them when the clock changes. */
  starts: number[];
  /** What each person is like in each quarter, by id. */
  people: Record<string, Slot[]>;
}

export interface Fit {
  start: number;
  end: number;
  date: string;
  verdicts: { person: MeetingPerson; kind: Kind; outside: number }[];
  /** Everyone who must come can come. */
  works: boolean;
  /** Lower is better. */
  cost: number;
}

export const quarter = 15 * 60_000;
/** How far outside of working hours a meeting may go. */
const mostEarly = 120;
const mostLate = 180;

const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
export const canCome = (kind: Kind) => kinds.indexOf(kind) < kinds.indexOf("night");
export const isPersonNeeded = ({ mayCome }: MeetingPerson) => !mayCome;

/** Asking for a clock is slow, so each half hour is asked only once. No clock changes in between. */
const offsets = new Map<string, number>();
export function clockAt(instant: number, timeZone: string) {
  const half = Math.floor(instant / (2 * quarter)) * 2 * quarter;
  const key = `${timeZone} ${half}`;
  let offset = offsets.get(key);
  if (offset === undefined) {
    const { date, time } = getMoment(half, timeZone);
    offset = Date.parse(`${date}T${time}Z`) - half;
    offsets.set(key, offset);
  }
  const clock = instant + offset;
  const date = new Date(clock).toISOString().slice(0, 10);
  return { date, minutes: (clock - Date.parse(date)) / 60_000 };
}
/** Hours between two clocks at one moment. */
export const hoursApart = (instant: number, timeZone: string, other: string) => {
  const [a, b] = [clockAt(instant, timeZone), clockAt(instant, other)];
  return (Date.parse(a.date) - Date.parse(b.date)) / 3_600_000 + (a.minutes - b.minutes) / 60;
};

function slotOf({ timeZone, hours = { start: "09:00", end: "17:00" }, workdays = [1, 2, 3, 4, 5] }: MeetingPerson, instant: number): Slot {
  const { date, minutes } = clockAt(instant, timeZone);
  const [open, close] = [minutesOf(hours.start), minutesOf(hours.end)];
  if (!workdays.includes(getWeekday(date))) return { kind: "off", outside: 0 };
  if (minutes >= open && minutes < close) return { kind: "free", outside: 0 };
  if (minutes < open) return open - minutes <= mostEarly ? { kind: "early", outside: open - minutes } : { kind: "night", outside: 0 };
  const outside = minutes + 15 - close;
  return outside <= mostLate ? { kind: "late", outside } : { kind: "night", outside: 0 };
}

/** The days people look at, with what each person is like in every quarter of an hour. */
export function daysOf(people: MeetingPerson[], from: string, count: number, timeZone: string): MeetingDay[] {
  const startOf = (date: string) => toNumber(readMoment(`${date}T00:00`, timeZone)!);
  const busy = new Map(people.map((person) => [person.id, person.busy?.map(({ start, end }) => [Date.parse(start), Date.parse(end)])]));
  return Array.from({ length: count }, (_, index) => {
    const date = addDays(from, index);
    const [start, end] = [startOf(date), startOf(addDays(date, 1))];
    const starts = Array.from({ length: Math.round((end - start) / quarter) }, (_, at) => start + at * quarter);
    return {
      date,
      starts,
      people: Object.fromEntries(
        people.map((person) => [
          person.id,
          starts.map((instant) => {
            const taken = busy.get(person.id);
            if (taken?.some(([from, to]) => from < instant + quarter && to > instant)) return { kind: "busy", outside: 0 } as const;
            const slot = slotOf(person, instant);
            return taken || slot.kind !== "free" ? slot : { ...slot, kind: "unknown" as const };
          }),
        ]),
      ),
    };
  });
}

/** How well a meeting fits that starts at this quarter. Undefined when it does not end on the same day. */
export function fitAt(day: MeetingDay, at: number, minutes: number, people: MeetingPerson[]): Fit | undefined {
  const length = minutes / 15;
  if (at < 0 || at + length > day.starts.length) return;
  const verdicts = people.map((person) => {
    const slots = day.people[person.id].slice(at, at + length);
    const kind = kinds[Math.max(...slots.map(({ kind }) => kinds.indexOf(kind)))];
    return { person, kind, outside: Math.max(...slots.map(({ outside }) => outside)) };
  });
  // The order is: optional people who miss it, then hours outside of work, then a full or half hour.
  let cost = day.starts[at] % (4 * quarter) === 0 ? 0 : day.starts[at] % (2 * quarter) === 0 ? 6 : 14;
  for (const { person, kind, outside } of verdicts) cost += canCome(kind) ? outside * (person.mayCome ? 0.5 : 1) + (kind === "unknown" ? 30 : 0) : person.mayCome ? 90 : 1000;
  return { start: day.starts[at], end: day.starts[at] + minutes * 60_000, date: day.date, verdicts, works: verdicts.every(({ person, kind }) => person.mayCome || canCome(kind)), cost };
}

/** The best times, not two right after each other, and at most two on one day. Sooner is a little better. */
export function bestTimes(days: MeetingDay[], minutes: number, people: MeetingPerson[], count: number, earliest = -Infinity, allows: (fit: Fit) => boolean = () => true) {
  const all = days.flatMap((day, index) =>
    day.starts.flatMap((start, at) => {
      const fit = start >= earliest && fitAt(day, at, minutes, people);
      return fit && fit.works && allows(fit) ? { ...fit, cost: fit.cost + index * 8 } : [];
    }),
  );
  all.sort((a, b) => a.cost - b.cost || a.start - b.start);
  const best: Fit[] = [];
  for (const fit of all) {
    const near = best.filter(({ date }) => date === fit.date);
    if (near.length < 2 && near.every(({ start }) => Math.abs(start - fit.start) >= Math.max(minutes, 90) * 60_000)) best.push(fit);
    if (best.length === count) break;
  }
  return best;
}

/** The hours worth looking at: when everyone who must come could come, if they had nothing else, and two hours around. */
export function hoursToShow(days: MeetingDay[], people: MeetingPerson[], timeZone: string) {
  let [first, last] = [24, 0];
  for (const { starts, people: slots } of days) {
    starts.forEach((instant, at) => {
      if (!people.every((person) => person.mayCome || !["night", "off"].includes(slots[person.id][at].kind))) return;
      const hour = clockAt(instant, timeZone).minutes / 60;
      first = Math.min(first, Math.floor(hour) - 2);
      last = Math.max(last, Math.ceil(hour + 0.25) + 2);
    });
  }
  if (first >= last) return { first: 0, last: 24 };
  // At least ten hours, so the picture does not get too large to understand.
  while (last - first < 10 && (first > 0 || last < 24)) {
    first--;
    last++;
  }
  return { first: Math.max(first, 0), last: Math.min(last, 24) };
}

/** The quarters of a day between two hours on the clock. */
export function rangeOf(day: MeetingDay, { first, last }: { first: number; last: number }, timeZone: string) {
  const hours = day.starts.map((instant) => clockAt(instant, timeZone).minutes / 60);
  const start = hours.findIndex((hour) => hour >= first);
  const end = hours.findLastIndex((hour) => hour < last) + 1;
  return { start, end };
}

/** Quarters next to each other that are the same become one piece. */
export function piecesOf<Value>(values: Value[]) {
  const pieces: { value: Value; at: number; length: number }[] = [];
  values.forEach((value, at) => {
    const last = pieces.at(-1);
    if (last?.value === value) last.length++;
    else pieces.push({ value, at, length: 1 });
  });
  return pieces;
}

/** The full hours on somebody's own clock, for the numbers on their row. */
export function hourMarks(starts: number[], timeZone: string, every: number) {
  return starts.flatMap((instant, at) => {
    const { minutes } = clockAt(instant, timeZone);
    return minutes % (every * 60) === 0 ? { instant, at } : [];
  });
}

/** When the hours between two places change in the three weeks around a day, because only one of them changed its clock. */
export function clockChange(date: string, timeZone: string, yours: string) {
  const noon = Date.parse(`${date}T12:00Z`);
  const now = hoursApart(noon, timeZone, yours);
  for (const way of [1, -1]) {
    for (let days = 1; days <= 21; days++) {
      const other = hoursApart(noon + way * days * 24 * 4 * quarter, timeZone, yours);
      // The day on which it changes, or the first day of how it is now.
      if (other !== now) return { now, other, before: way < 0, date: addDays(date, way > 0 ? days : 1 - days) };
    }
  }
}
