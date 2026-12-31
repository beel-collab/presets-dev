import { addDays, addMonths, dateFormatter, type DateRange, getWeekday, isDate } from "@/components/presets/calendar-dates";

/** Small letters without accents or dots, so "März", "marz" and "MÄRZ." are the same word. */
const simplify = (text: string) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f.,]/g, "").trim();

const lastOfMonth = (date: string) => addDays(addMonths(`${date.slice(0, 7)}-01`, 1), -1);

/** The number of the name that starts with what was typed, from three letters. -1 when there is none or more than one. */
function findName(names: string[], word: string) {
  const found = names.flatMap((name, index) => (name === word || (word.length > 2 && name.startsWith(word)) ? [index] : []));
  return found.length === 1 ? found[0] : -1;
}

function getNames(locale: string, options: Intl.DateTimeFormatOptions, dates: string[]) {
  const names = (language: string) => dates.map((date) => simplify(dateFormatter(language, options)(date)));
  return [names(locale), names("en-US")];
}

const findIn = (lists: string[][], word: string) => lists.map((names) => findName(names, word)).find((index) => index >= 0) ?? -1;

function build(year: number, month: number, day: number) {
  const date = [String(year).padStart(4, "0"), String(month).padStart(2, "0"), String(day).padStart(2, "0")].join("-");
  return isDate(date) ? date : null;
}

/** Without a year, takes the one that puts the day closest to today. */
function withoutYear(month: number, day: number, today: string) {
  const year = Number(today.slice(0, 4));
  const distance = (date: string) => Math.abs(Date.parse(date) - Date.parse(today));
  // Up to four years on, for February 29.
  return [0, 1, -1, 2, 3, 4]
    .map((step) => build(year + step, month, day))
    .reduce((best, date) => (date && (!best || distance(date) < distance(best)) ? date : best), null);
}

function fullYear(text: string, today: string) {
  if (text.length > 2) return Number(text);
  // 94 is 1994, and 35 is 2035: up to 20 years from now.
  const year = 2000 + Number(text);
  return year > Number(today.slice(0, 4)) + 20 ? year - 100 : year;
}

function readWords(text: string, locale: string, today: string) {
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const english = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" });
  for (const days of [0, 1, -1, 2, -2]) {
    if ([relative, english].some((words) => simplify(words.format(days, "day")) === text)) return addDays(today, days);
  }
  if (/^end of (the )?month$/.test(text)) return lastOfMonth(today);

  const [, direction, name = text] = /^(this|next|last) (.+)$/.exec(text) ?? [];
  const sign = direction === "last" ? -1 : 1;
  if (direction && name === "week") return addDays(today, direction === "this" ? 0 : 7 * sign);
  if (direction && name === "month") return addMonths(today, direction === "this" ? 0 : sign);
  if (direction && name === "year") return addMonths(today, direction === "this" ? 0 : 12 * sign);

  const sunday = "1970-01-04";
  const days = Array.from({ length: 7 }, (_, index) => addDays(sunday, index));
  const weekday = findIn([...getNames(locale, { weekday: "long" }, days), ...getNames(locale, { weekday: "short" }, days)], name);
  if (weekday >= 0) {
    // "Friday" is the first one after today. "Next Friday" is the one in the week after, from Monday to Sunday.
    const ahead = (weekday - getWeekday(today) + 7) % 7 || 7;
    if (direction === "last") return addDays(today, ahead - (ahead === 7 ? 14 : 7));
    if (direction !== "next") return addDays(today, ahead);
    const monday = addDays(today, 7 - ((getWeekday(today) + 6) % 7));
    return addDays(monday, (weekday + 6) % 7);
  }

  const [, count, unit, ago] = /^(?:in )?\+?(\d{1,4}|an?|one) ?(d|w|m|y|days?|weeks?|months?|years?)( ago)?$/.exec(text) ?? [];
  if (!count) return null;
  const amount = (Number(count) || (count === "0" ? 0 : 1)) * (ago ? -1 : 1);
  if (unit[0] === "d" || unit[0] === "w") return addDays(today, amount * (unit[0] === "w" ? 7 : 1));
  return addMonths(today, amount * (unit[0] === "y" ? 12 : 1));
}

/**
 * Reads a day the way people write it: "tomorrow", "next friday", "in 2 weeks", "jan 5", "5/1" or "2026-01-05".
 * Numbers follow the order of the locale. Returns "YYYY-MM-DD", or null when it cannot be read.
 */
export function readDate(input: string, locale: string, today: string): string | null {
  const text = simplify(input.replace(/[./年月]/g, " ")).replace(/\s+/g, " ");
  if (!text) return null;
  const words = readWords(text, locale, today);
  if (words) return words;

  const numbers: string[] = text.match(/\d+/g) ?? [];
  const names: string[] = text.match(/\p{L}{2,}/gu) ?? [];
  if (numbers.some((number) => number.length === 3 || number.length > 4) || numbers.length > 3 || !numbers.length) return null;

  const firsts = Array.from({ length: 12 }, (_, index) => `1970-${String(index + 1).padStart(2, "0")}-01`);
  const months = [
    ...getNames(locale, { month: "long" }, firsts),
    ...getNames(locale, { month: "short" }, firsts),
    // Some languages write a month in another way next to a day.
    ...getNames(locale, { month: "long", day: "numeric" }, firsts).map((list) => list.map((name) => /\p{L}{3,}/u.exec(name)?.[0] ?? name)),
  ];
  const month = names.map((name) => findIn(months, name)).find((index) => index >= 0);
  // A word it does not know, such as "5 bananas". The small words around a date are fine.
  if (names.some((name) => findIn(months, name) < 0 && !/^(of|the|st|nd|rd|th|de|del|den|der|le|er)$/.test(name))) return null;
  if (month !== undefined) {
    if (numbers.length > 2) return null;
    const [a, b] = numbers;
    // "Jan 5 2027", "5 January" and "2027 Jan 5". "Jan 2027" is the first of the month.
    if (a.length === 4) return build(Number(a), month + 1, Number(b ?? 1));
    return b ? build(fullYear(b, today), month + 1, Number(a)) : withoutYear(month + 1, Number(a), today);
  }
  if (numbers.length === 1) {
    const day = numbers[0].padStart(2, "0");
    if (day.length > 2) return null;
    const next = [today, addMonths(`${today.slice(0, 7)}-01`, 1), addMonths(`${today.slice(0, 7)}-01`, 2)].map((date) => `${date.slice(0, 7)}-${day}`);
    return next.find((date) => date >= today && isDate(date)) ?? null;
  }
  if (numbers[0].length === 4) return build(Number(numbers[0]), Number(numbers[1]), Number(numbers[2] ?? 1));

  const order = new Intl.DateTimeFormat(locale, { calendar: "gregory" }).formatToParts(0).map(({ type }) => type);
  const dayFirst = order.indexOf("day") < order.indexOf("month");
  const make = (day: string, month: string) =>
    numbers[2] ? build(fullYear(numbers[2], today), Number(month), Number(day)) : withoutYear(Number(month), Number(day), today);
  const [a, b] = numbers;
  // 25/12 can only be read one way, also where the month comes first.
  return dayFirst ? (make(a, b) ?? make(b, a)) : (make(b, a) ?? make(a, b));
}

function readSides(sides: string[], locale: string, today: string) {
  // In "3 - 9 jan" and "jan 3 - 9" one side has only a number. It takes the month of the other one.
  const isNumber = (side: string) => /^\d{1,2}\.?$/.test(side.trim());
  const [start, end] = sides.map((side, index) => {
    const other = sides[1 - index];
    const date = isNumber(side) && !isNumber(other) ? readDate(other, locale, today) : null;
    return date ? build(Number(date.slice(0, 4)), Number(date.slice(5, 7)), Number.parseInt(side)) : readDate(side, locale, today);
  });
  return start && end ? { start, end } : null;
}

/** Reads two days with a dash or "to" between them, such as "jan 3 - 9", and "last 14 days". */
export function readDateRange(input: string, locale: string, today: string): DateRange | null {
  const text = input.trim();
  const [, direction, count, unit] = /^(last|past|next) (\d{1,3}) (day|week|month)s?$/i.exec(text) ?? [];
  if (count) {
    const sign = direction.toLowerCase() === "next" ? 1 : -1;
    const amount = sign * Number(count);
    const far = unit.toLowerCase() === "month" ? addMonths(today, amount) : addDays(today, amount * (unit.toLowerCase() === "week" ? 7 : 1));
    // Seven days with today is today and the six next to it.
    const other = addDays(far, -sign);
    return sign > 0 ? { start: today, end: other } : { start: other, end: today };
  }
  const sides = text.split(/\s+(?:-|to|until|bis|au|al|a)\s+|\s*[–—]\s*|(?<=\d)\/(?=\d{4}-)/i);
  if (sides.length > 2) return null;
  if (sides.length === 1) {
    const day = readDate(text, locale, today);
    return day ? { start: day, end: day } : null;
  }
  // "Jan 3 - 9 2027": the year at the end is for both sides.
  const year = /\D(\d{4})$/.exec(sides[1].trim())?.[1];
  if (year && !/\d{4}/.test(sides[0])) {
    const both = readSides([`${sides[0]} ${year}`, sides[1].replace(/^\s*(\d{1,2}),? \d{4}\s*$/, "$1")], locale, today);
    // "Dec 28 - Jan 3 2027" starts in the year before.
    if (both) return both.start <= both.end ? both : { start: addMonths(both.start, -12), end: both.end };
  }
  const range = readSides(sides, locale, today);
  if (!range) return null;
  const { start, end } = range;
  // "Dec 28 - Jan 3" goes into the next year.
  const later = addMonths(end, 12);
  if (start > end && !year && Date.parse(later) - Date.parse(start) < 200 * 864e5) return { start, end: later };
  return start <= end ? { start, end } : { start: end, end: start };
}
