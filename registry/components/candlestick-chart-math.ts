export interface Candle {
  /** A day such as "2026-12-21", or a moment such as "2026-12-21T15:40". It is shown as it is, in no other time zone. */
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  /** How much was traded. */
  volume?: number;
}

export type Unit = "one" | "hour" | "day" | "week" | "month";

/** One or more candles drawn as one. */
export interface CandleGroup extends Candle {
  /** The places of its first and last candle in the data. */
  from: number;
  to: number;
}

const instant = (time: string) => new Date(time.length > 10 ? `${time}Z` : `${time}T00:00Z`);

function monday(time: string) {
  const day = instant(time.slice(0, 10));
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  return day.toISOString().slice(0, 10);
}

const keys: Record<Unit, (time: string) => string> = {
  one: (time) => time,
  hour: (time) => time.slice(0, 13),
  day: (time) => time.slice(0, 10),
  week: monday,
  month: (time) => time.slice(0, 7),
};

/** Makes one candle of each hour, day, week or month. */
export function groupCandles(data: Candle[], unit: Unit): CandleGroup[] {
  const groups: CandleGroup[] = [];
  let last: string | undefined;
  data.forEach((candle, index) => {
    const key = unit === "one" ? String(index) : keys[unit](candle.time);
    const group = groups[groups.length - 1];
    if (!group || key !== last) groups.push({ ...candle, from: index, to: index });
    else
      Object.assign(group, {
        high: Math.max(group.high, candle.high),
        low: Math.min(group.low, candle.low),
        close: candle.close,
        to: index,
        volume: candle.volume === undefined ? group.volume : (group.volume ?? 0) + candle.volume,
      });
    last = key;
  });
  return groups;
}

/** The smallest unit that leaves every candle at least `least` pixels. */
export function pickUnit(data: Candle[], perCandle: number, least = 4): Unit {
  const units: Unit[] = data[0]?.time.length > 10 ? ["one", "hour", "day", "week", "month"] : ["one", "week", "month"];
  return units.find((unit) => (perCandle * data.length) / groupCandles(data, unit).length >= least) ?? "month";
}

/** The average of the last `count` prices at each place. The first places have too few prices before them. */
export function getAverage(data: Candle[], count: number) {
  let sum = 0;
  return data.map(({ close }, index) => {
    sum += close - (data[index - count]?.close ?? 0);
    return index < count - 1 ? undefined : sum / count;
  });
}

/** The names below the chart: where a new hour, day, month or year starts, at most `most` of them. */
export function getTimeMarks(data: Pick<Candle, "time">[], from: number, to: number, most: number, locale: string) {
  const units = [
    { cut: 4, options: { year: "numeric" } },
    { cut: 7, options: { month: "short" } },
    { cut: 10, options: { month: "short", day: "numeric" } },
    { cut: 13, options: { hour: "numeric" } },
    { cut: 16, options: { hour: "numeric", minute: "2-digit" } },
  ] as const;
  const found = units.map(({ cut }) => data.flatMap(({ time }, index) => (time.slice(0, cut) !== data[index - 1]?.time.slice(0, cut) && index > 0 ? [index] : [])));
  const inView = found.map((starts) => starts.filter((index) => index >= from && index <= to).length);
  const enough = inView.findIndex((count) => count >= Math.min(3, most));
  const unit = enough < 0 ? inView.indexOf(Math.max(...inView)) : enough;
  // Counted over all the data, so the names do not jump to other places while people move the chart.
  const every = Math.ceil(inView[unit] / Math.max(most, 1)) || 1;
  const write = (index: number) => {
    const { time } = data[index];
    // The first month of a year says the year, and the first moment of a day says the day.
    const larger = unit === 1 && time.slice(0, 4) !== data[index - 1].time.slice(0, 4) ? 0 : unit > 2 && time.slice(0, 10) !== data[index - 1].time.slice(0, 10) ? 2 : unit;
    return new Intl.DateTimeFormat(locale, { ...units[larger].options, timeZone: "UTC" }).format(instant(time));
  };
  return found[unit].filter((index, place) => place % every === 0 && index >= from && index <= to).map((index) => ({ index, name: write(index) }));
}

/** Writes when a candle was. The day and the time are written apart, because browsers and servers join them with different words. */
export function writeTime({ time }: Pick<Candle, "time">, unit: Unit, locale: string, week: (day: string) => string) {
  const write = (options: Intl.DateTimeFormatOptions, at = time) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(instant(at));
  if (unit === "month") return write({ month: "long", year: "numeric" });
  if (unit === "week") return week(write({ month: "short", day: "numeric", year: "numeric" }, monday(time)));
  const day = write({ weekday: "short", month: "short", day: "numeric", year: time.length > 10 ? undefined : "numeric" });
  return time.length > 10 && unit !== "day" ? `${day}, ${write({ hour: "numeric", minute: unit === "one" ? "2-digit" : undefined })}` : day;
}
