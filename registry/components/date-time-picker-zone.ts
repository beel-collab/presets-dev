import { isDate } from "@/components/presets/calendar-dates";

export interface Moment {
  /** "YYYY-MM-DD" */
  date: string;
  /** "HH:MM" in 24 hours. */
  time: string;
  /** How far the clock is from UTC, such as "-05:00". Only with a time zone. */
  offset?: string;
}

const minute = 60_000;
const day = 1440 * minute;
const clocks = new Map<string, Intl.DateTimeFormat>();

function getClock(timeZone: string) {
  const clock =
    clocks.get(timeZone) ??
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
    });
  clocks.set(timeZone, clock);
  return clock;
}

/** Minutes between UTC and the clock in a zone, at one moment. */
function getOffset(instant: number, timeZone: string) {
  const parts = getClock(timeZone).formatToParts(instant);
  const [year, month, date, hour, minutes] = ["year", "month", "day", "hour", "minute"].map((name) =>
    Number(parts.find(({ type }) => type === name)?.value),
  );
  return Date.UTC(year, month - 1, date, hour, minutes) / minute - Math.floor(instant / minute);
}

function writeOffset(minutes: number) {
  const [hours, rest] = [Math.floor(Math.abs(minutes) / 60), Math.abs(minutes) % 60];
  return `${minutes < 0 ? "-" : "+"}${String(hours).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

/** What the clock says at an instant. Without a time zone it is the clock of this device. */
export function getMoment(instant: number, timeZone?: string): Moment {
  const offset = timeZone ? getOffset(instant, timeZone) : -new Date(instant).getTimezoneOffset();
  const [date, time] = new Date(instant + offset * minute).toISOString().split("T");
  return { date, time: time.slice(0, 5), ...(timeZone && { offset: writeOffset(offset) }) };
}

/**
 * All moments when the clock in the zone says this, the first one first. That is one nearly always.
 * There are none in the hour that is skipped in spring, and two in the hour that comes twice in fall.
 */
export function getMoments(date: string, time: string, timeZone?: string): Moment[] {
  if (!timeZone) return [{ date, time }];
  const clock = Date.parse(`${date}T${time}Z`);
  // The clock never changes twice in two days.
  const [before, after] = [getOffset(clock - day, timeZone), getOffset(clock + day, timeZone)];
  const offsets =
    before === after
      ? [before]
      : [Math.max(before, after), Math.min(before, after)].filter((offset) => getOffset(clock - offset * minute, timeZone) === offset);
  return offsets.map((offset) => ({ date, time, offset: writeOffset(offset) }));
}

export const writeMoment = ({ date, time, offset = "" }: Moment) => `${date}T${time}${offset}`;

/** A number to compare two moments with. */
export const toNumber = (moment: Moment) => Date.parse(`${moment.date}T${moment.time}${moment.offset ?? "Z"}`);

/**
 * Reads "2026-12-24T15:00", with or without an offset. In a time zone, any offset works, and so does Z.
 * Without a zone, text with an offset cannot be shown, since nobody knows on which clock.
 */
export function readMoment(text: string | null | undefined, timeZone?: string): Moment | null {
  const [, date, time, offset] = /^(\d{4}-\d\d-\d\d)T((?:[01]\d|2[0-3]):[0-5]\d)(?::\d\d(?:\.\d+)?)?(Z|[+-]\d\d:\d\d)?$/.exec(text ?? "") ?? [];
  if (!date || !isDate(date)) return null;
  if (!timeZone) return offset ? null : { date, time };
  if (offset) return getMoment(Date.parse(`${date}T${time}${offset}`), timeZone);
  const clock = Date.parse(`${date}T${time}Z`);
  // A time that is skipped moves on by the skipped hour, as calendars do.
  return getMoments(date, time, timeZone)[0] ?? getMoment(clock - getOffset(clock - day, timeZone) * minute, timeZone);
}

/** The short name of the zone at a moment, such as "EST" in winter and "EDT" in summer. */
export function getZoneName(moment: Moment, timeZone: string, locale: string) {
  const parts = new Intl.DateTimeFormat(locale, { timeZone, timeZoneName: "short" }).formatToParts(toNumber(moment));
  return parts.find(({ type }) => type === "timeZoneName")?.value ?? "";
}

/** Whether people in this zone call it that, in summer or in winter. */
export function isZoneName(name: string, date: string, timeZone: string, locale: string) {
  return [0, 91, 182, 273].some((days) => {
    const moment = getMoment(Date.parse(date) + days * day, timeZone);
    return getZoneName(moment, timeZone, locale).toLowerCase() === name.toLowerCase();
  });
}

/** "New York" for "America/New_York". */
export const getZoneCity = (timeZone: string) => timeZone.split("/").at(-1)?.replace(/_/g, " ") ?? timeZone;
