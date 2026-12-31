import type { Fit, Kind, MeetingPerson } from "@/components/presets/meeting-finder-times";
import { canCome } from "@/components/presets/meeting-finder-times";
import { getZoneCity } from "@/components/presets/date-time-picker-zone";

/** Servers and browsers use different thin spaces around "PM". With plain ones, both write the same. */
const plain = (text: string) => text.replace(/[\u2009\u202f]/g, " ");

/** Everything that is written with a clock, for the person who looks. */
export function meetingWriter(locale: string, timeZone: string) {
  const clock = new Intl.DateTimeFormat(locale, { timeZone, hour: "numeric", minute: "2-digit" });
  const day = new Intl.DateTimeFormat(locale, { timeZone, weekday: "long", month: "long", day: "numeric" });
  const shortDay = new Intl.DateTimeFormat(locale, { timeZone, weekday: "short", month: "short", day: "numeric" });
  const weekday = new Intl.DateTimeFormat(locale, { timeZone, weekday: "short" });
  const dayNumber = new Intl.DateTimeFormat(locale, { timeZone, day: "numeric" });
  const hour = new Map<string, Intl.DateTimeFormat>();
  const own = new Map<string, Intl.DateTimeFormat>();
  const get = (cache: typeof own, zone: string, options: Intl.DateTimeFormatOptions) => {
    if (!cache.has(zone)) cache.set(zone, new Intl.DateTimeFormat(locale, { timeZone: zone, ...options }));
    return cache.get(zone)!;
  };
  return {
    /** "3:00 – 3:45 PM" */
    range: (start: number, end: number) => plain(clock.formatRange(start, end)),
    day: (instant: number) => day.format(instant),
    shortDay: (instant: number) => shortDay.format(instant),
    weekday: (instant: number) => weekday.format(instant),
    dayNumber: (instant: number) => dayNumber.format(instant),
    /** "8:00 AM" on the clock of another place. */
    timeIn: (instant: number, zone: string) => plain(get(own, zone, { hour: "numeric", minute: "2-digit" }).format(instant)),
    /** "8 AM", for the numbers on a row. */
    hourIn: (instant: number, zone: string) => plain(get(hour, zone, { hour: "numeric" }).format(instant)),
  };
}

/** First names, unless two people share one. */
export function shortNames(people: MeetingPerson[]) {
  const first = (name: string) => name.trim().split(/\s+/)[0];
  return new Map(people.map(({ id, name, you }) => [id, you ? "you" : people.filter((other) => first(other.name) === first(name)).length > 1 ? name : first(name)]));
}

/** "Everyone is free, early for Sam. Jonas is busy." */
export function reasonOf({ verdicts }: Fit, names: Map<string, string>, locale: string) {
  const list = (kind: Kind) => verdicts.filter((one) => one.kind === kind).map(({ person }) => names.get(person.id)!);
  const join = (people: string[]) => new Intl.ListFormat(locale).format(people);
  const start = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
  const are = (people: string[]) => (people.length > 1 || people[0] === "you" ? "are" : "is");
  const missing = verdicts.filter(({ kind }) => !canCome(kind));
  const unknown = list("unknown");
  const sentences: string[] = [];

  const outside = (["early", "late"] as const).flatMap((kind) => (list(kind).length ? `${kind} for ${join(list(kind))}` : [])).join(", ");
  const all = missing.length === 0 ? "Everyone" : missing.every(({ person }) => person.mayCome) ? "Everyone who must come" : "";
  if (all) sentences.push(`${all} is free${outside && `, ${outside}`}`);
  if (list("busy").length) sentences.push(`${start(join(list("busy")))} ${are(list("busy"))} busy`);
  if (list("night").length) sentences.push(`It is night for ${join(list("night"))}`);
  if (list("off").length) sentences.push(`${start(join(list("off")))} ${list("off").length > 1 || list("off")[0] === "you" ? "do" : "does"} not work that day`);
  if (unknown.length) sentences.push(`Ask ${join(unknown)}, because that calendar is not shared`);
  return sentences.join(". ");
}

/** What one person is like at the chosen time, in one or two words. */
export const kindNames: Record<Kind, string> = { free: "Free", unknown: "Not shared", early: "Early", late: "Late", night: "Night", off: "Day off", busy: "Busy" };

export const lengthName = (minutes: number, locale: string) => {
  const hours = minutes % 60 === 0;
  return new Intl.NumberFormat(locale, { style: "unit", unit: hours ? "hour" : "minute", unitDisplay: hours ? "long" : "short" }).format(hours ? minutes / 60 : minutes);
};

/** "New York is 5 hours behind you, and 6 from Sunday, March 28." */
export function changeWords(timeZone: string, { now, other, before, date }: { now: number; other: number; before: boolean; date: string }, locale: string) {
  const day = new Intl.DateTimeFormat(locale, { timeZone: "UTC", month: "long", day: "numeric" }).format(Date.parse(date));
  const hours = (value: number) => `${new Intl.NumberFormat(locale).format(Math.abs(value))} ${Math.abs(value) === 1 ? "hour" : "hours"}`;
  const way = (value: number) => (value < 0 ? "behind" : "ahead of");
  if (now === 0) return `${getZoneCity(timeZone)} has the same time as you ${before ? `since ${day}` : `until ${day}`}`;
  return `${getZoneCity(timeZone)} is ${hours(now)} ${way(now)} you ${before ? `since ${day}, not ${hours(other)}` : `now, and ${hours(other)} from ${day}`}`;
}
