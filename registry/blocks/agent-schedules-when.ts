import { addDays, dateFormatter, getWeekday } from "@/components/presets/calendar-dates";
import { getMoment, getMoments, getZoneCity, readMoment, toNumber } from "@/components/presets/date-time-picker-zone";
import { readTime, timeFormatter, usesTwelveHours } from "@/components/presets/time-picker-words";

/** When a task runs, on the clock of one time zone. Times are "HH:MM" in 24 hours. */
export type When =
  | { kind: "day"; time: string }
  /** 0 is Sunday, 6 is Saturday. */
  | { kind: "week"; days: number[]; time: string }
  /** 1 to 31. In a month without that day it runs on the last one, so 31 is always the last day. */
  | { kind: "month"; day: number; time: string }
  /** From midnight on, every 1, 2, 3, 4, 6, 8 or 12 hours. */
  | { kind: "hours"; every: number };

export interface TaskRun {
  id: string;
  /** The moment it started, such as "2026-12-24T07:00:00Z". */
  at: string;
  state: "done" | "failed" | "running";
  /** What came out of it, or why it failed, in one or two plain sentences. */
  text?: string;
  /** How long it took. */
  seconds?: number;
}

export interface ScheduledTask {
  id: string;
  name: string;
  /** What the agent should do, in the words of the person. */
  job: string;
  when: When;
  /** The clock it follows, such as "Europe/Berlin". */
  timeZone: string;
  paused?: boolean;
  /** What happened so far, newest first. */
  runs: TaskRun[];
}

export type TaskDraft = Pick<ScheduledTask, "name" | "job" | "when" | "timeZone">;

/** Your server calls. Throw an error when one did not work. */
export interface ScheduleCalls {
  /** Starts a task now, next to its schedule. Resolves when it is over. */
  runNow: (id: string) => Promise<Pick<TaskRun, "state" | "text" | "seconds">>;
  setPaused: (id: string, paused: boolean) => Promise<unknown>;
  /** Saves a new task, or a changed one when there is an id. Gives back its id. */
  save: (draft: TaskDraft, id?: string) => Promise<string>;
  remove: (id: string) => Promise<unknown>;
}

const pad = (number: number) => String(number).padStart(2, "0");
const hourSteps = [1, 2, 3, 4, 6, 8, 12];

function isOn(when: When, date: string) {
  if (when.kind === "week") return when.days.includes(getWeekday(date));
  if (when.kind !== "month") return true;
  const day = Number(date.slice(8));
  const isLast = addDays(date, 1).slice(8) === "01";
  return day === when.day || (isLast && day < when.day);
}

/** The moments on one day, as milliseconds. */
function runsOn(when: When, date: string, timeZone: string) {
  const times = when.kind === "hours" ? Array.from({ length: 24 / when.every }, (_, index) => `${pad(index * when.every)}:00`) : [when.time];
  return times.flatMap((time) => {
    const moments = getMoments(date, time, timeZone);
    // In spring one hour is missing. A task in it runs as much later as the clock jumps, so the day is not left out.
    if (moments.length === 0) return when.kind === "hours" ? [] : [toNumber(readMoment(`${date}T${time}`, timeZone)!)];
    // In fall one hour comes twice. Only a task that runs every hour runs twice then.
    return (when.kind === "hours" && when.every === 1 ? moments : moments.slice(0, 1)).map(toNumber);
  });
}

/** The next moments after one, as milliseconds, at most `count` and not later than `until`. */
export function nextRuns(when: When, timeZone: string, after: number, count: number, until = Infinity) {
  const runs: number[] = [];
  let date = getMoment(after, timeZone).date;
  // A task runs at least once a month, so this ends long before.
  for (let days = 0; days < 32 * count + 1 && runs.length < count; days++, date = addDays(date, 1)) {
    if (!isOn(when, date)) continue;
    const found = runsOn(when, date, timeZone).filter((run) => run > after);
    if (found.some((run) => run > until)) return [...runs, ...found.filter((run) => run <= until)].slice(0, count);
    runs.push(...found);
  }
  return runs.slice(0, count);
}

/** The time in people's own writing, such as 8:00 AM or 08:00. */
export const writeTime = (time: string, locale: string) => timeFormatter(locale, usesTwelveHours(locale))(time);

const dayNames = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];
const isSame = (days: number[], other: number[]) => days.length === other.length && other.every((day) => days.includes(day));

function ordinal(day: number) {
  const ending = { one: "st", two: "nd", few: "rd", other: "th" } as Record<string, string>;
  return `${day}${ending[new Intl.PluralRules("en", { type: "ordinal" }).select(day)]}`;
}

/** A schedule in plain words, such as "Weekdays at 8:00 AM". readWhen understands them too. */
export function describeWhen(when: When, locale: string) {
  if (when.kind === "hours") return when.every === 1 ? "Every hour" : `Every ${when.every} hours, from midnight on`;
  const at = `at ${writeTime(when.time, locale)}`;
  if (when.kind === "day" || (when.kind === "week" && when.days.length === 7)) return `Every day ${at}`;
  if (when.kind === "month") {
    if (when.day === 31) return `The last day of each month ${at}`;
    return `The ${ordinal(when.day)} of each month${when.day > 28 ? ", or its last day," : ""} ${at}`;
  }
  if (isSame(when.days, [1, 2, 3, 4, 5])) return `Weekdays ${at}`;
  if (isSame(when.days, [0, 6])) return `Weekends ${at}`;
  // The week starts on Monday here, so weekend days come last.
  const days = [...when.days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((day) => dayNames[day]);
  return `${new Intl.ListFormat("en").format(days)} ${at}`;
}

const names = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const dayPattern = /\b(sun|mon|tue|wed|thu|fri|sat)(?:day|sday|nesday|rsday|urday|r|rs|s)?s?\b/g;
const words: Record<string, number> = { two: 2, three: 3, four: 4, six: 6, eight: 8, twelve: 12, other: 2, second: 2 };

/**
 * Reads "every weekday at 8", "mon and thu 9:30", "first day of the month at 7" or "every 4 hours".
 * Every word has to make sense. It never guesses, because a wrong guess would run at the wrong time.
 */
export function readWhen(input: string, locale: string): { when: When } | { problem: string } {
  let text = ` ${input.toLowerCase().replace(/[,;]/g, " ").replace(/\s+/g, " ").trim().replace(/\.$/, "")} `;
  /** Takes a piece out of the text, and gives back what was in it. */
  const take = (pattern: RegExp) => {
    const match = text.match(pattern);
    if (match) text = text.replace(pattern, " ");
    return match;
  };
  const nothingLeft = () => text.replace(/\b(every|each|on|at|the|of|and|a|in|run|runs)\b/g, " ").trim();
  const unknown = { problem: "I do not understand that. Try “every weekday at 8” or “the 1st of each month at 7”." };
  if (!text.trim()) return { problem: "Say when it should run." };

  const hours = take(/ (?:every|each) (?:(\d+|two|three|four|six|eight|twelve|other|second) )?hours? | hourly /);
  if (hours) {
    const every = hours[1] ? (words[hours[1]] ?? Number(hours[1])) : 1;
    take(/ from midnight(?: on)? /);
    if (nothingLeft()) return unknown;
    return hourSteps.includes(every) ? { when: { kind: "hours", every } } : { problem: "It can run every 1, 2, 3, 4, 6, 8 or 12 hours." };
  }
  if (/minute/.test(text)) return { problem: "Once an hour is the most often it can run." };
  if (/(other|second|two|\d+) (weeks?|days?|months?)\b|biweekly|fortnight/.test(text)) return { problem: "It can only run every day, every week or every month." };

  take(/ or its last day /);
  const part = take(/ (?:in the )?(morning|afternoon|evening)s? /)?.[1];
  // A clear time first: "at 8", "8:30", "8 pm", "noon". A lone number can be a day of the month.
  let time: string | null = null;
  const clock = take(/ (?:at )?(noon|midday|midnight|\d{1,2}[:.]\d\d ?(?:[ap]\.?m?\.?)?|\d{1,2} ?[ap]\.?m\.?) /) ?? take(/ at (\d{1,2}) /);
  if (clock) {
    // Without AM or PM, 8 is the morning and 14 the afternoon, but 1 to 6 could be both.
    const typed = clock[1].replace(/ /g, "");
    if (!part && usesTwelveHours(locale) && /^[1-6]([:.]\d\d)?$/.test(typed)) return { problem: `Is that ${typed} AM or ${typed} PM?` };
    // "7 in the evening" is 19:00.
    time = readTime(part && /\d$/.test(typed) && Number.parseInt(typed, 10) < 12 ? typed + (part === "morning" ? "am" : "pm") : typed, locale, false);
    if (!time) return { problem: `“${clock[1]}” is not a time.` };
    if (part && part === "morning" !== time < "12:00") return { problem: "The time and the part of the day do not fit together." };
  }
  if (part) time ??= { morning: "08:00", afternoon: "14:00", evening: "18:00" }[part]!;

  let when: When | undefined;
  const at = time ?? "";
  const month = take(/ (?:on )?(?:the )?(?:(first|last|\d{1,2})(?:st|nd|rd|th)?)(?: day)? (?:of )?(?:(?:the|each|every) )?month /) ?? take(/ (?:every|each) month (?:on )?(?:the )?(first|last|\d{1,2})(?:st|nd|rd|th)?(?: day)? /) ?? take(/ monthly (?:on )?(?:the )?(first|last|\d{1,2})(?:st|nd|rd|th)?(?: day)? /);
  if (month) {
    const day = month[1] === "first" ? 1 : month[1] === "last" ? 31 : Number(month[1]);
    if (day < 1 || day > 31) return { problem: "A month has the days 1 to 31." };
    when = { kind: "month", day, time: at };
  } else if (/month/.test(text)) return { problem: "Which day of the month? Try “the 1st of each month at 7”." };
  else if (take(/ (?:every |on )?(?:weekdays?|workdays?|working days?|mon(?:day)? (?:to|-) fri(?:day)?) /)) when = { kind: "week", days: [1, 2, 3, 4, 5], time: at };
  else if (take(/ (?:every |on )?weekends? /)) when = { kind: "week", days: [0, 6], time: at };
  else {
    const days = [...text.matchAll(dayPattern)].map(([, name]) => names.indexOf(name));
    if (days.length) {
      text = text.replace(dayPattern, " ");
      when = { kind: "week", days: [...new Set(days)], time: at };
    } else if (take(/ (?:every|each) day | daily | every /) || part || time) when = { kind: "day", time: at };
  }
  if (!when || nothingLeft()) return unknown;
  return time ? { when } : { problem: "At what time?" };
}

/** Writes moments on the clock of the person who looks, with today and tomorrow in words. */
export function momentWriter(locale: string, timeZone: string, now: number) {
  const today = getMoment(now, timeZone).date;
  const long = dateFormatter(locale, { weekday: "short", month: "short", day: "numeric" });
  const day = (instant: number) => {
    const { date } = getMoment(instant, timeZone);
    if (date === today) return "Today";
    if (date === addDays(today, 1)) return "Tomorrow";
    return date === addDays(today, -1) ? "Yesterday" : long(date);
  };
  const time = (instant: number, zone = timeZone) => writeTime(getMoment(instant, zone).time, locale);
  return {
    day,
    time,
    full: (instant: number) => `${day(instant)} at ${time(instant)}`,
    /** The time in the zone of the task, when its clock shows something else than the one of the person. */
    elsewhere: (instant: number, zone: string) => (getMoment(instant, zone).offset === getMoment(instant, timeZone).offset ? "" : `${time(instant, zone)} in ${getZoneCity(zone)}`),
  };
}
