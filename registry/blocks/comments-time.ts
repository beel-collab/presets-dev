/** Writes when something was: "Now", "2:10 PM", "Yesterday", "Mar 9". Without `now`, as on the server, it is only the day. */
export function writeWhen(at: string, now: number, locale: string, timeZone?: string) {
  const time = new Date(at);
  if (!now) return time.toLocaleDateString(locale, { month: "short", day: "numeric", timeZone: "UTC" });
  if (Math.abs(now - time.getTime()) < 60_000) return "Now";
  const day = (date: Date | number) => new Intl.DateTimeFormat("en-CA", { timeZone, dateStyle: "short" }).format(date);
  if (day(time) === day(now)) return time.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit", timeZone });
  if (day(time) === day(now - 86_400_000)) return "Yesterday";
  const isThisYear = day(time).slice(0, 4) === day(now).slice(0, 4);
  return time.toLocaleDateString(locale, { month: "short", day: "numeric", year: isThisYear ? undefined : "numeric", timeZone });
}

/** The whole date and time, for the hint and for screen readers. */
export function writeFull(at: string, now: number, locale: string, timeZone?: string) {
  return new Date(at).toLocaleString(locale, now ? { dateStyle: "long", timeStyle: "short", timeZone } : { dateStyle: "long", timeZone: "UTC" });
}
