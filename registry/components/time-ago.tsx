"use client";

import { type ComponentProps, useId, useState, useSyncExternalStore } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/presets/tooltip";
import { cn } from "@/lib/utils";

export interface TimeAgoProps extends Omit<ComponentProps<"time">, "children" | "dateTime"> {
  /** A Date, a text such as "2026-12-25T09:30:00Z", or milliseconds. */
  date: Date | string | number;
  locale?: string;
  /** "long" is "5 minutes ago", "short" is "5 min. ago" and "narrow" is "5m ago". */
  length?: "long" | "short" | "narrow";
  /** Further away than this many days it shows the date, such as "Mar 25". Infinity always counts. */
  days?: number;
  /** Where the days begin and end, such as "Europe/Berlin". The place of the reader by default. */
  timeZone?: string;
  /** Shows the exact time on hover, focus and touch. Turn it off inside a link or a button. */
  tip?: boolean;
}

/** "5 minutes ago" that stays right by itself. */
export function TimeAgo({ date, locale = "en-US", length = "long", days = 30, timeZone, tip = true, className, ...props }: TimeAgoProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const time = new Date(date).getTime();
  const isValid = !Number.isNaN(time);
  // React compares the words, so a row is only drawn again when they change.
  const text = useSyncExternalStore(
    everyFewSeconds,
    () => (isValid ? sayWhen(time, Date.now(), { locale, length, days, timeZone }) : ""),
    // The server does not know the time of the reader. The date is right everywhere.
    () => (isValid ? dayOf(locale, "UTC", true).format(time) : ""),
  );
  const exact = useSyncExternalStore(
    never,
    () => (isValid ? exactly(locale, timeZone).format(time) : ""),
    () => "",
  );

  if (!isValid) return null;
  const shared = { dateTime: new Date(time).toISOString(), "data-slot": "time-ago", className: cn("whitespace-nowrap", className), ...props };
  if (!tip) return <time {...shared}>{text}</time>;

  return (
    <Tooltip open={open} onOpenChange={setOpen}>
      <TooltipTrigger
        render={
          <time
            tabIndex={0}
            aria-describedby={id}
            {...shared}
            onClick={(event) => {
              props.onClick?.(event);
              // A finger cannot hover.
              setOpen(true);
            }}
            className={cn("rounded-xs outline-ring focus-visible:outline-2 focus-visible:outline-offset-2", shared.className)}
          />
        }
      >
        {text}
        <span id={id} hidden>
          {exact}
        </span>
      </TooltipTrigger>
      <TooltipContent aria-hidden="true" className="max-w-72">{exact}</TooltipContent>
    </Tooltip>
  );
}

// One clock for the whole page, however many times are on it.
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;
const tick = () => listeners.forEach((listener) => listener());

function everyFewSeconds(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    timer = setInterval(tick, 5000);
    // Browsers slow the clock down on a hidden page.
    document.addEventListener("visibilitychange", tick);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    clearInterval(timer);
    document.removeEventListener("visibilitychange", tick);
  };
}
const never = () => () => {};

/** Making a formatter is slow, and a long list needs the same one many times. */
function remember<Args extends unknown[], Result>(make: (...args: Args) => Result) {
  const made = new Map<string, Result>();
  return (...args: Args) => {
    const key = JSON.stringify(args);
    if (!made.has(key)) made.set(key, make(...args));
    return made.get(key)!;
  };
}
const relative = remember((locale: string, style: Intl.RelativeTimeFormatStyle) => new Intl.RelativeTimeFormat(locale, { numeric: "auto", style }));
const dayOf = remember((locale: string, timeZone: string | undefined, year: boolean) => new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: year ? "numeric" : undefined, timeZone }));
const exactly = remember(
  (locale: string, timeZone?: string) =>
    new Intl.DateTimeFormat(locale, { weekday: "short", year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone, timeZoneName: "short" }),
);
const plainDay = remember((timeZone?: string) => new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }));

type Settings = Required<Pick<TimeAgoProps, "locale" | "length" | "days">> & Pick<TimeAgoProps, "timeZone">;

export function sayWhen(time: number, now: number, { locale, length, days, timeZone }: Settings) {
  const say = (count: number, unit: Intl.RelativeTimeFormatUnit) => relative(locale, length).format(count, unit);
  const isPast = time <= now;
  const minutes = Math.abs(time - now) / 60_000;
  // What is over counts only full minutes. What is to come is rounded, so nobody thinks there is less time than there is.
  const signed = (count: number) => (isPast ? -Math.floor(count) : Math.max(Math.round(count), 1));

  if (minutes < (isPast ? 1 : 0.5)) return say(0, "second");
  if (Math.abs(signed(minutes)) < 60) return say(signed(minutes), "minute");

  // "Yesterday" is about the calendar: at 9:00, 11:00 of the day before is yesterday and not 22 hours ago.
  const [day, today] = [time, now].map((moment) => plainDay(timeZone).format(moment));
  const away = Math.round((Date.parse(day) - Date.parse(today)) / 86_400_000);
  if (away === 0 || minutes < 6 * 60) return say(signed(minutes / 60), "hour");

  const size = Math.abs(away);
  if (size > days) return dayOf(locale, timeZone, day.slice(0, 4) !== today.slice(0, 4)).format(time);
  if (size < 7) return say(away, "day");
  if (size < 30) return say(Math.trunc(away / 7), "week");
  if (size < 365) return say(Math.trunc(away / 30.44) || Math.sign(away), "month");
  return say(Math.trunc(away / 365.25) || Math.sign(away), "year");
}
