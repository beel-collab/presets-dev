import { useMemo, useSyncExternalStore } from "react";

export interface SupportHours {
  /** 0 is Sunday, 1 is Monday. */
  days: number[];
  /** The hour you open, from 0 to 24. Half past eight is 8.5. */
  from: number;
  to: number;
  /** Where your team works, such as "Europe/Berlin". People read the times in their own zone. */
  timeZone: string;
}

export interface SupportTeam {
  people: { name: string; src?: string }[];
  hours: SupportHours;
  /** How long people normally wait for the first answer, in minutes. Take it from real numbers. */
  wait: number;
}

const minute = 60_000;
const step = 15 * minute;
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function everyMinute(change: () => void) {
  const timer = setInterval(change, minute);
  return () => clearInterval(timer);
}

/** Changes once a minute. Null on the server, which does not know the time of the reader. */
export function useNow() {
  return useSyncExternalStore(everyMinute, () => Math.floor(Date.now() / minute) * minute, () => null);
}

function createCheck({ days, from, to, timeZone }: SupportHours) {
  const format = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" });
  return (at: number) => {
    const parts = Object.fromEntries(format.formatToParts(at).map(({ type, value }) => [type, value]));
    const hour = Number(parts.hour) + Number(parts.minute) / 60;
    return days.includes(weekdays.indexOf(parts.weekday)) && hour >= from && hour < to;
  };
}

/** The next moment that is open, up to eight days ahead. */
function nextOpening(isOpen: (at: number) => boolean, after: number) {
  let at = Math.ceil(after / step) * step;
  const end = after + 8 * 24 * 60 * minute;
  while (at < end && !isOpen(at)) at += step;
  return at < end ? at : undefined;
}

/** "tomorrow at 9 AM", in the time zone of the person who reads. */
function writeMoment(at: number, now: number, locale: string) {
  const date = new Date(at);
  const days = Math.round((new Date(at).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / (24 * 60 * minute));
  const day = days < 2 ? new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(days, "day") : new Intl.DateTimeFormat(locale, { weekday: "long" }).format(date);
  const clock = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: date.getMinutes() ? "2-digit" : undefined }).format(date);
  return `${day} at ${clock}`;
}

/** When people get an answer, told as it is: also at night, and shortly before the team goes home. */
export function useAnswerTime({ hours, wait }: SupportTeam, locale: string) {
  const now = useNow();
  return useMemo(() => {
    if (now === null) return { isOpen: false, title: "", detail: "", sentence: "" };
    const isOpen = createCheck(hours);
    const long = wait >= 90;
    const waiting = new Intl.NumberFormat(locale, { style: "unit", unit: long ? "hour" : "minute", unitDisplay: "long" }).format(long ? Math.round(wait / 60) : wait);
    if (isOpen(now) && isOpen(now + wait * minute)) {
      return { isOpen: true, title: "Open now", detail: `Answers in about ${waiting}`, sentence: `We are open and usually answer in about ${waiting}.` };
    }
    let closing = now;
    while (isOpen(closing)) closing += step;
    const opening = nextOpening(isOpen, closing);
    const when = opening && writeMoment(opening, now, locale);
    const yours = Intl.DateTimeFormat().resolvedOptions().timeZone === hours.timeZone ? "" : ", your time";
    if (!when) return { isOpen: false, title: "Closed now", detail: "We answer by email", sentence: "We are closed now and answer by email." };
    if (isOpen(now)) return { isOpen: true, title: "Closing soon", detail: `If not today, ${when}`, sentence: `We close soon. If you do not hear from us today, we are back ${when}${yours}.` };
    return { isOpen: false, title: "Closed now", detail: `Back ${when}`, sentence: `We are closed now and back ${when}${yours}. Then we usually answer in about ${waiting}.` };
  }, [now, hours, wait, locale]);
}

/** "5m", "3h", "2d" and then the date. */
export function timeAgo(at: string | number, now: number, locale: string) {
  const minutes = Math.max(Math.floor((now - new Date(at).getTime()) / minute), 0);
  const write = (value: number, unit: string) => new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "narrow" }).format(value);
  if (minutes < 1) return "Now";
  if (minutes < 60) return write(minutes, "minute");
  if (minutes < 60 * 24) return write(Math.floor(minutes / 60), "hour");
  if (minutes < 60 * 24 * 7) return write(Math.floor(minutes / 60 / 24), "day");
  return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(new Date(at));
}
