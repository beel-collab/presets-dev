import { toDate, toDay } from "@/components/presets/roadmap-plan";

export interface Tick {
  day: number;
  label: string;
  /** In days. */
  length: number;
}

const write = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" }).format;
const month = write({ month: "long" });
const shortMonth = write({ month: "short" });
const monthDay = write({ month: "short", day: "numeric" });

/** Above these widths of a day, in pixels, the scale shows more. */
export const [weeksFrom, monthsFrom] = [16, 4.5];

/** The two lines of the scale: months and weeks, or quarters and months. */
export function ticksOf(origin: number, total: number, day: number): { major: Tick[]; minor: Tick[] } {
  const end = origin + total;
  const months: Tick[] = [];
  for (let at = origin; at < end; ) {
    const [year, number] = toDate(at).split("-").map(Number);
    const next = toDay(number === 12 ? `${year + 1}-01-01` : `${year}-${String(number + 1).padStart(2, "0")}-01`);
    // The first month can be too short for its name. The first name that fits also gets the year.
    const hasYear = number === 1 || !months.some(({ label }) => label);
    months.push({ day: at, length: next - at, label: (next - at) * day < 80 ? "" : `${month(at * 86_400_000)}${hasYear ? ` ${year}` : ""}` });
    at = next;
  }

  if (day < monthsFrom) {
    const quarters: Tick[] = [];
    for (const { day: at, length } of months) {
      const [year, number] = toDate(at).split("-").map(Number);
      if (number % 3 === 1 || at === origin) quarters.push({ day: at, length, label: `Q${Math.ceil(number / 3)} ${year}` });
      else quarters[quarters.length - 1].length += length;
    }
    if (quarters[0]?.length * day < 60) quarters[0].label = "";
    return { major: quarters, minor: months.map((tick) => ({ ...tick, label: tick.length * day < 32 ? "" : shortMonth(tick.day * 86_400_000) })) };
  }

  const weeks: Tick[] = [];
  // Day 4 of 1970 was a Monday.
  for (let at = origin + ((4 - (origin % 7) + 7) % 7); at < end; at += 7) {
    weeks.push({ day: at, length: 7, label: day >= weeksFrom ? monthDay(at * 86_400_000) : String(Number(toDate(at).slice(8))) });
  }
  return { major: months, minor: weeks };
}

const corner = 5;

/** From the end of one bar, over a round corner, into the next one from above or below. */
export function linkPath(x1: number, y1: number, x2: number, y2: number, width: number) {
  const x = x2 + Math.min(9, width / 2);
  const side = x >= x1 ? 1 : -1;
  const down = y2 >= y1 ? 1 : -1;
  const round = Math.min(corner, Math.abs(x - x1));
  const end = y2 - down * 13;
  return `M${x1} ${y1}L${x - side * round} ${y1}Q${x} ${y1} ${x} ${y1 + down * corner}L${x} ${end - down * 3}L${x} ${end}L${x - 3} ${end - down * 4}M${x} ${end}L${x + 3} ${end - down * 4}`;
}
