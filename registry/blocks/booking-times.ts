export interface BookingChoice {
  id: string;
  name: string;
  /** One line about it, such as who it is for and how long it takes. */
  detail?: string;
  /** For one person, with tax, in the smallest unit, such as cents. 0 is free. */
  price: number;
  /** The address of a wide picture. */
  src?: string;
}

export interface BookingTime {
  id: string;
  /** The id of the choice it belongs to. */
  choice: string;
  /** Day and time at the place itself, such as "2026-12-31T18:00". Without a time zone. */
  start: string;
  end?: string;
  /** How many places are still free. */
  left: number;
  /** Something that is only true for this time, such as who teaches. */
  detail?: string;
}

export interface BookingOrder {
  choice: string;
  time: string;
  people: number;
  name: string;
  email: string;
  /** The values of your own fields, by their name. */
  answers: Record<string, string>;
  /** What people saw. Add it up again on your server, and refuse the booking when the two differ. */
  total: number;
  /** The id of the card at your payment provider. Missing when nothing is paid now. */
  card?: string;
}

/** The number of the booking, with sent when an email with it is on its way, or how many places are left when it did not fit any more. */
export type BookingAnswer = { number: string; sent?: boolean } | { left: number };

const dayOf = (start: string) => start.slice(0, 10);

/** The days and times of one choice, and what is chosen in them. A choice that no longer fits falls away by itself. */
export function findOpening(times: BookingTime[], want: { choice?: string; people: number; day?: string; time?: string }) {
  const mine = times.filter(({ choice }) => choice === want.choice).sort((a, b) => a.start.localeCompare(b.start));
  const fits = ({ left }: BookingTime) => left >= want.people;
  const days = [...new Set(mine.map(({ start }) => dayOf(start)))].map((date) => ({ date, fits: mine.some((time) => dayOf(time.start) === date && fits(time)) }));
  const free = days.filter((day) => day.fits);
  const day = (free.find(({ date }) => date === want.day) ?? free[0])?.date;
  const open = mine.filter(({ start }) => dayOf(start) === day);
  const left = open.filter(fits);
  // When a day has one free time, choosing the day is enough.
  const time = left.find(({ id }) => id === want.time) ?? (left.length === 1 ? left[0] : undefined);
  return { days, day, open, time };
}

/** Writes days and times as they are at the place, whatever the time zone of the visitor. */
export function timeWriter(locale: string) {
  const writer = (options: Intl.DateTimeFormatOptions) => {
    const { format } = new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });
    return (text: string) => format(new Date(`${text.length > 10 ? text.slice(0, 16) : `${text}T00:00`}:00Z`));
  };
  return {
    time: writer({ hour: "numeric", minute: "2-digit" }),
    day: writer({ weekday: "long", month: "long", day: "numeric" }),
    shortDay: writer({ weekday: "short", month: "short", day: "numeric" }),
    weekday: writer({ weekday: "long" }),
    shortWeekday: writer({ weekday: "short" }),
    dayNumber: writer({ day: "numeric" }),
    month: writer({ month: "short" }),
  };
}
