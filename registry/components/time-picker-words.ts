/** Minutes since midnight. */
export const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

/** "HH:MM" from minutes since midnight. */
export const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** Whether people in this locale write 2:30 PM, and not 14:30. */
export const usesTwelveHours = (locale: string) =>
  Boolean(new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hour12);

export function timeFormatter(locale: string, twelveHours: boolean) {
  const { format } = new Intl.DateTimeFormat(locale, {
    hour: twelveHours ? "numeric" : "2-digit",
    minute: "2-digit",
    hourCycle: twelveHours ? "h12" : "h23",
    timeZone: "UTC",
  });
  // Some versions put a narrow space before PM, so the server and the browser would write it differently.
  return (time: string) => format(toMinutes(time) * 60_000).replace(/\u202f/g, " ");
}

function getDayPeriod(locale: string, hour: number) {
  const parts = new Intl.DateTimeFormat(locale, { hour: "numeric", hour12: true, timeZone: "UTC" }).formatToParts(hour * 3_600_000);
  return (parts.find(({ type }) => type === "dayPeriod")?.value ?? "").toLowerCase().replace(/[.\s]/g, "");
}

/**
 * Reads a time the way people write it: "230p", "2:30 pm", "14.30", "9", "noon" or "now".
 * Returns "HH:MM", or null when it cannot be read.
 */
export function readTime(input: string, locale: string, twelveHours: boolean): string | null {
  let text = input.toLowerCase().replace(/[\s\u202f]/g, "");
  if (text === "noon" || text === "midday") return "12:00";
  if (text === "midnight") return "00:00";
  if (text === "now") return toTime(new Date().getHours() * 60 + new Date().getMinutes());

  let half: "a" | "p" | undefined;
  const names = { a: getDayPeriod(locale, 1), p: getDayPeriod(locale, 13) };
  for (const key of ["a", "p"] as const) {
    if (names[key] && text.replace(/\./g, "").includes(names[key])) {
      half = key;
      text = text.replace(/\./g, "").replace(names[key], "");
    }
  }
  const [, digits, second, letter] = /^(\d{1,4})(?:[:.,h](\d{2})?)?(?:([ap])\.?m?\.?|uhr|h)?$/.exec(text) ?? [];
  if (!digits || (second && digits.length > 2)) return null;
  half ??= letter as "a" | "p" | undefined;

  // "230" is 2 and 30, "1430" is 14 and 30, "14" is only the hour.
  const hour = Number(digits.length > 2 ? digits.slice(0, -2) : digits);
  const minute = Number(second ?? (digits.length > 2 ? digits.slice(-2) : 0));
  if (minute > 59 || hour > 23 || (half && (hour > 12 || hour === 0))) return null;
  if (half) return toTime((hour % 12) * 60 + minute + (half === "p" ? 720 : 0));
  // Without AM or PM, 1 to 6 is the afternoon where people use 12 hours. "02:30" is always the night.
  const afternoon = twelveHours && hour >= 1 && hour <= 6 && !digits.startsWith("0");
  return toTime((hour + (afternoon ? 12 : 0)) * 60 + minute);
}
