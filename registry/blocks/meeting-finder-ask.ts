import { getWeekday } from "@/components/presets/calendar-dates";
import { clockAt, type Fit, type MeetingPerson } from "@/components/presets/meeting-finder-times";
import { lengthName } from "@/components/presets/meeting-finder-words";

/** What people asked for in their own words. Everything that is left out does not matter to them. */
export interface MeetingWish {
  minutes?: number;
  /** The ids of the people who must come. The others may come then. */
  required?: string[];
  /** The ids of the people it can happen without. */
  optional?: string[];
  /** Only these days of the week, and never these. 0 is Sunday. */
  days?: number[];
  notDays?: number[];
  /** It starts at this time or later, and is over at this time, on the clock of the person who looks. Such as "13:00". */
  after?: string;
  before?: string;
}

export type WishPart = "minutes" | "people" | "days" | "time";

const names = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const dayWord = "(sun(?:day)?|mon(?:day)?|tue(?:s(?:day)?)?|wed(?:nesday)?|thu(?:r(?:s(?:day)?)?)?|fri(?:day)?|sat(?:urday)?)s?";
const dayOf = (word: string) => names.findIndex((name) => name.startsWith(word.slice(0, 3)));
/** The days between two others. A week starts on Monday here. */
const between = (from: number, to: number) => [1, 2, 3, 4, 5, 6, 0].slice((from + 6) % 7, ((to + 6) % 7) + 1);
const numbers: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, fifteen: 15, twenty: 20, thirty: 30, forty: 40, "forty-five": 45, sixty: 60, ninety: 90 };
const no = /\b(not|no|never|except|without|avoid|isn't|don't)\b/;

function readMinutes(text: string) {
  if (/\b(an?|one) hour and a half\b|\b(one|1) and a half hours?\b/.test(text)) return 90;
  if (/\bhalf an hour\b|\bhalf-hour\b/.test(text)) return 30;
  const word = Object.keys(numbers).join("|");
  const [, count, unit] = text.match(new RegExp(`(?<![\\w:.])(\\d+(?:\\.\\d+)?|${word})[ -]?(h|hrs?|hours?|m|mins?|minutes?)\\b`)) ?? [];
  if (!count) return;
  return (numbers[count] ?? Number(count)) * (unit.startsWith("h") ? 60 : 1);
}

/** "2", "2 pm" and "14:30". Without am or pm, 1 to 7 are in the afternoon. */
function readClock(hour: string, minute = "00", half?: string) {
  const value = Number(hour);
  if (value > 24 || Number(minute) > 59) return;
  const isLate = half ? half.startsWith("p") : value < 8;
  const full = isLate && value < 12 ? value + 12 : half?.startsWith("a") && value === 12 ? 0 : value;
  return `${String(full).padStart(2, "0")}:${minute}`;
}

function readTime(text: string): Pick<MeetingWish, "after" | "before"> {
  const clock = "(\\d{1,2})(?::(\\d\\d))? ?(am|pm|a\\.m|p\\.m)?(?! ?(?:\\d|:|h\\b|hours?|m\\b|min|people|days?))";
  const words = text.replace(/\b(noon|midday)\b/g, "12:00").replace(/\bafter lunch\b/g, "after 13:00").replace(/\bbefore lunch\b/g, "before 12:00");
  const span = words.match(new RegExp(`\\b(?:between|from) ${clock} (?:and|to|until) ${clock}`));
  if (span) return { after: readClock(span[1], span[2], span[3] ?? (Number(span[1]) < Number(span[4]) ? span[6] : undefined)), before: readClock(span[4], span[5], span[6]) };
  const time: Pick<MeetingWish, "after" | "before"> = {};
  for (const [, not, word, hour, minute, half] of words.matchAll(new RegExp(`(not |no )?\\b(after|from|later than|before|until|by|earlier than) ${clock}`, "g"))) {
    const isAfter = ["after", "from", "later than"].includes(word) !== Boolean(not);
    time[isAfter ? "after" : "before"] = readClock(hour, minute, half);
  }
  for (const part of words.split(/[,;.]| but /)) {
    const isNot = no.test(part);
    if (/\bmornings?\b/.test(part)) time[isNot ? "after" : "before"] ??= "12:00";
    if (/\bafternoons?\b/.test(part)) time[isNot ? "before" : "after"] ??= "12:00";
    if (/\bevenings?\b/.test(part)) time[isNot ? "before" : "after"] ??= "17:00";
  }
  return time;
}

function readDays(text: string): Pick<MeetingWish, "days" | "notDays"> {
  const days = new Set<number>();
  const notDays = new Set<number>();
  const add = (list: Set<number>, more: number[]) => more.forEach((day) => list.add(day));
  let rest = text.replace(new RegExp(`\\b${dayWord} ?(?:to|until|-|–) ?${dayWord}\\b`, "g"), (_, from, to) => (add(days, between(dayOf(from), dayOf(to))), ""));
  rest = rest.replace(new RegExp(`\\b(after|from|before|until|by) ${dayWord}\\b`, "g"), (_, word, name) => {
    const day = dayOf(name);
    const all = word === "after" ? between(1, day) : word === "from" ? between(1, day).slice(0, -1) : word === "before" ? between(day, 0) : between(day, 0).slice(1);
    add(notDays, all);
    return "";
  });
  for (const part of rest.split(/[,;.]| but /)) {
    const isNot = no.test(part);
    for (const [, name] of part.matchAll(new RegExp(`\\b${dayWord}\\b`, "g"))) (isNot ? notDays : days).add(dayOf(name));
  }
  return { ...(days.size && { days: [...days] }), ...(notDays.size && { notDays: [...notDays] }) };
}

function readPeople(text: string, people: MeetingPerson[]): Pick<MeetingWish, "required" | "optional"> {
  const others = people.filter(({ you }) => !you);
  if (/\b(everyone|everybody|all of us|the whole team)\b/.test(text)) return { required: others.map(({ id }) => id) };
  const required = new Set<string>();
  const optional = new Set<string>();
  for (const part of text.split(/[,;]| but /)) {
    const words = part.split(/[^\p{L}\p{N}'-]+/u);
    const isMaybe = /\b(optional|if (they|he|she|you) can|if possible|may come|can skip|not needed)\b/.test(part);
    let isNot = false;
    for (const word of words) {
      if (no.test(word) || word === "maybe" || word === "optionally") isNot = true;
      if (word === "with") isNot = false;
      for (const { id, name } of others) if (word.replace(/'s$/, "") === name.toLowerCase().split(/\s+/)[0]) (isNot || isMaybe ? optional : required).add(id);
    }
  }
  return { ...(required.size && { required: [...required] }), ...(optional.size && { optional: [...optional] }) };
}

/** Reads plain English such as "45 minutes with Owen and Sam, not Friday, after lunch". It has no AI, so it only knows usual words. */
export function readWish(text: string, people: MeetingPerson[]): MeetingWish {
  const small = text.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, " ").trim();
  const minutes = readMinutes(small);
  return { ...(minutes && { minutes }), ...readPeople(small, people), ...readDays(small), ...readTime(small) };
}

/** Meetings start and end on a quarter of an hour. */
export const wishedMinutes = ({ minutes }: MeetingWish) => (minutes && minutes > 0 ? Math.min(Math.ceil(minutes / 15) * 15, 480) : undefined);

/** Who may be missing. Nobody can leave out themselves. */
export function wishedPeople({ required, optional }: MeetingWish, people: MeetingPerson[]): Record<string, boolean> {
  return Object.fromEntries(people.flatMap(({ id, you }) => (you ? [] : optional?.includes(id) ? [[id, true]] : required?.length ? [[id, !required.includes(id)]] : [])));
}

/** If a time is on the right days and in the right hours. */
export function fitsWish({ days, notDays, after, before }: MeetingWish, timeZone: string) {
  const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
  return ({ start, end, date }: Pick<Fit, "start" | "end" | "date">) => {
    const day = getWeekday(date);
    const from = clockAt(start, timeZone).minutes;
    return (!days?.length || days.includes(day)) && !notDays?.includes(day) && (!after || from >= minutesOf(after)) && (!before || from + (end - start) / 60_000 <= minutesOf(before));
  };
}

export function withoutPart(wish: MeetingWish, part: WishPart): MeetingWish {
  const gone = { minutes: ["minutes"], people: ["required", "optional"], days: ["days", "notDays"], time: ["after", "before"] }[part];
  return Object.fromEntries(Object.entries(wish).filter(([name]) => !gone.includes(name)));
}

/** What was understood, in a few words each: "With Owen and Sam", "Not on Friday", "After 1 PM". */
export function wishWords(wish: MeetingWish, shortNames: Map<string, string>, locale: string): { part: WishPart; words: string }[] {
  const join = (list: string[], type: "conjunction" | "disjunction") => new Intl.ListFormat(locale, { type }).format(list);
  const day = (index: number) => new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }).format(Date.UTC(2023, 0, 1 + index));
  const clock = (time: string) => new Intl.DateTimeFormat(locale, { hour: "numeric", ...(!time.endsWith("00") && { minute: "2-digit" }), timeZone: "UTC" }).format(Date.parse(`2023-01-01T${time}Z`)).replace(/[\u2009\u202f]/g, " ");
  const people = (ids: string[] = []) => ids.flatMap((id) => shortNames.get(id) ?? []);
  const { after, before } = wish;
  const [must, may] = [people(wish.required), people(wish.optional)];
  const parts: { part: WishPart; words: (string | false | undefined)[] }[] = [
    { part: "minutes", words: [wish.minutes ? lengthName(wishedMinutes(wish) ?? 0, locale) : ""] },
    { part: "people", words: [must.length > 0 && `With ${join(must, "conjunction")}`, may.length > 0 && `${join(may, "conjunction")} ${may.length > 1 ? "are" : "is"} optional`] },
    { part: "days", words: [wish.days?.length ? join(wish.days.map(day), "disjunction") : "", wish.notDays?.length ? `Not on ${join(wish.notDays.map(day), "disjunction")}` : ""] },
    { part: "time", words: [after && before ? `${clock(after)} to ${clock(before)}` : after ? `After ${clock(after)}` : before && `Done by ${clock(before)}`] },
  ];
  return parts.flatMap(({ part, words }) => (words.some(Boolean) ? [{ part, words: words.filter(Boolean).join(", ") }] : []));
}
