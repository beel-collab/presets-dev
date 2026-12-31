import { getWeekday } from "@/components/presets/calendar-dates";
import { readDate } from "@/components/presets/date-picker-words";
import { readTime } from "@/components/presets/time-picker-words";

const beforeTime = "at|um|om|à|às|alle|a las?|kl\\.?";
const beforeDay = /^(?:on|am|den|le|el|op)\s+/i;

function readClock(text: string, locale: string, twelveHours: boolean) {
  const time = text.replace(new RegExp(`^(?:${beforeTime})\\s+`, "i"), "");
  // "Friday now" makes no sense. "Now" alone is read by readFromNow.
  return /now/i.test(time) ? null : readTime(time, locale, twelveHours);
}

function readDay(text: string, locale: string, today: string) {
  // 9:30 is never September 30 here.
  if (text.includes(":")) return null;
  // "Tomorrow at" is what people have typed before they come to the time.
  const day = text.replace(beforeDay, "").replace(new RegExp(`\\s+(?:${beforeTime})$`, "i"), "");
  const date = readDate(day, locale, today);
  if (date) return date;
  // "Fri Dec 25", when that is a Friday.
  const [, name, rest] = /^(\p{L}+\.?)\s+(.*\d.*)$/u.exec(day) ?? [];
  const weekday = name && readDate(name, locale, today);
  const restDate = weekday && readDate(rest, locale, today);
  return restDate && getWeekday(restDate) === getWeekday(weekday) ? restDate : null;
}

/**
 * Reads a day and a time the way people write them: "tomorrow 3pm", "fri 14:30", "24 dec at 9" or "9:30 on friday".
 * Returns only the part it found when the other one is not there, and null when it cannot read the text.
 */
export function readDateTime(input: string, locale: string, twelveHours: boolean, today: string): { date?: string; time?: string } | null {
  const text = input.trim().replace(/@/g, " at ").replace(/,(?=\s|$)/g, "").replace(/\s+/g, " ");
  const date = readDay(text, locale, today);
  const time = readClock(text, locale, twelveHours);
  // "9:30", "3pm" and "at 9". A lone "9" is a day.
  if (time && (!date || /[:\p{L}]/u.test(text))) return { time };
  // With a full year, the last number of the text is not a time.
  if (date && (/\b(19|20)\d\d\b/.test(text) || /^\d+ \d+$/.test(text))) return { date };

  const words = text.split(" ");
  const splits = words.slice(1).map((_, index) => [words.slice(0, -index - 1).join(" "), words.slice(-index - 1).join(" ")]);
  for (const [start, end] of splits) {
    const time = readClock(end, locale, twelveHours);
    const date = time && readDay(start, locale, today);
    if (date && time) return { date, time };
  }
  for (const [start, end] of splits) {
    const time = readClock(start, locale, twelveHours);
    const date = time && readDay(end, locale, today);
    // "9 tomorrow", but in "5 jan 26" the 5 is not a time.
    if (date && time && !(/^\d+$/.test(start) && /\d/.test(end))) return { date, time };
  }
  return date ? { date } : null;
}

/** Reads "now", "in 2 hours" and "in 45 min" as minutes from now. Null when it is something else. */
export function readFromNow(input: string) {
  const text = input.trim().toLowerCase();
  if (text === "now") return 0;
  // Not "in 2 m", which is two months in the date picker.
  const [, count, unit] = /^in (\d{1,3}|an?|one) ?(h|hrs?|hours?|mins?|minutes?)$/.exec(text) ?? [];
  if (!count) return null;
  return (/\d/.test(count) ? Number(count) : 1) * (unit[0] === "h" ? 60 : 1);
}
