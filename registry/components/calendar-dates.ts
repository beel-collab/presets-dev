export interface DateRange {
  /** First day, as "YYYY-MM-DD". */
  start: string;
  /** Last day, as "YYYY-MM-DD". It can be the same day. */
  end: string;
}

// Days are text such as "2026-02-28", so a time zone can never move them. The math runs in UTC,
// where every day has 24 hours, so daylight saving cannot skip or repeat a day.
const read = (date: string) => new Date(`${date}T00:00:00Z`);
const write = (date: Date) => date.toISOString().split("T")[0];

/** Whether the text is a day that exists. "2026-02-29" is not. */
export function isDate(text: string) {
  return /^\d{4}-\d\d-\d\d$/.test(text) && !Number.isNaN(read(text).getTime()) && write(read(text)) === text;
}

export function addDays(date: string, count: number) {
  const next = read(date);
  next.setUTCDate(next.getUTCDate() + count);
  return write(next);
}

/** Keeps the day of the month when it can. One month after January 31 is the last day of February. */
export function addMonths(date: string, count: number) {
  const next = read(date);
  const day = next.getUTCDate();
  next.setUTCDate(1);
  next.setUTCMonth(next.getUTCMonth() + count);
  const lastDay = new Date(next);
  lastDay.setUTCMonth(lastDay.getUTCMonth() + 1, 0);
  next.setUTCDate(Math.min(day, lastDay.getUTCDate()));
  return write(next);
}

/** 0 is Sunday, 6 is Saturday. */
export function getWeekday(date: string) {
  return read(date).getUTCDay();
}

/** Today where the person is. Call it in the browser, since a server can be in another time zone. */
export function getToday() {
  const now = new Date();
  return write(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}

/** Returns a function that writes days with the options of Intl.DateTimeFormat. */
export function dateFormatter(locale: string, options: Intl.DateTimeFormatOptions) {
  const { format } = new Intl.DateTimeFormat(locale, { ...options, calendar: "gregory", timeZone: "UTC" });
  return (date: string) => format(read(date));
}

/** The first day of the week in a locale. 0 is Sunday, 1 is Monday. */
export function getWeekStart(locale: string) {
  const info = new Intl.Locale(locale).maximize() as Intl.Locale & { getWeekInfo?: () => { firstDay: number } };
  if (info.getWeekInfo) return info.getWeekInfo().firstDay % 7;
  // Firefox does not know the first day yet. These are the larger places that start on Sunday.
  return /US|CA|MX|BR|CO|PE|JP|KR|TW|HK|IN|ID|IL|PH|SA|TH|ZA/.test(info.region ?? "") ? 0 : 1;
}
