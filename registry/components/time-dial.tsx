"use client";

import { type ComponentProps, type KeyboardEvent, type PointerEvent, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/presets/button";
import { getMoment } from "@/components/presets/date-time-picker-zone";
import { cn } from "@/lib/utils";

export interface DialCity {
  name: string;
  /** Such as "America/Sao_Paulo". */
  timeZone: string;
  /** When people there work, on their own clock. By default 09:00 to 17:00. */
  hours?: { start: string; end: string };
  /** The days they work. 0 is Sunday. By default Monday to Friday. */
  workdays?: number[];
}

export interface TimeDialProps extends Omit<ComponentProps<"div">, "defaultValue" | "onChange" | "children"> {
  /** Two to five places. The first one is home, and the dial shows its time. */
  cities: DialCity[];
  /** An exact moment, such as "2027-03-15T14:00:00Z", when you control it. */
  value?: string;
  /** Where it starts. Without it, the dial follows the clock until people turn it. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  locale?: string;
}

const MINUTE = 60_000;
const DAY = 1440;
/** One step of the dial, in minutes. */
const STEP = 15;
const start = Date.UTC(2026, 0, 1);
const colors = ["text-chart-1", "text-chart-2", "text-chart-3", "text-chart-6", "text-chart-5"];

const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const wrap = (minutes: number) => ((minutes % DAY) + DAY) % DAY;
const thisMinute = () => Math.floor(Date.now() / MINUTE) * MINUTE;
function onMinute(callback: () => void) {
  const timer = setInterval(callback, 2000);
  return () => clearInterval(timer);
}

/** A day to turn like a knob: noon is at the top. Each ring shows when people in one city work. */
export function TimeDial({ cities, value, defaultValue, onValueChange, locale = "en-US", className, ...props }: TimeDialProps) {
  const clock = useSyncExternalStore(onMinute, thisMinute, () => undefined);
  const [turned, setTurned] = useState(defaultValue ? Date.parse(defaultValue) : undefined);
  const [held, setHeld] = useState(false);
  const instant = value ? Date.parse(value) : (turned ?? clock);
  const now = instant ?? start;
  // Several moves of the finger can come before the next drawing.
  const latest = useRef(now);

  const places = cities.map(({ name, timeZone, hours = { start: "09:00", end: "17:00" }, workdays = [1, 2, 3, 4, 5] }) => {
    const moment = getMoment(now, timeZone);
    const local = Date.parse(`${moment.date}T${moment.time}Z`) / MINUTE;
    const [from, length] = [toMinutes(hours.start), wrap(toMinutes(hours.end) - toMinutes(hours.start))];
    const open = workdays.includes(new Date(local * MINUTE).getUTCDay());
    return { name, timeZone, local, from, length, open, date: moment.date, working: open && wrap(local - from) < length };
  });
  const home = places[0];
  const minutes = wrap(home.local);
  const working = places.filter(({ working }) => working).length;

  const write = (options: Intl.DateTimeFormatOptions, timeZone: string, at = now) =>
    // Browsers and servers do not agree on the thin space before PM.
    new Intl.DateTimeFormat(locale, { ...options, timeZone }).format(at).replace(/\u202f/g, " ");
  const time = (timeZone: string) => write({ hour: "numeric", minute: "2-digit" }, timeZone);

  function turn(next: number) {
    if (next === latest.current) return;
    latest.current = next;
    setTurned(next);
    onValueChange?.(new Date(next).toISOString());
  }
  /** Goes to a time on the clock at home. Closest means over midnight when that is the shorter way. */
  function goTo(target: number, closest: boolean) {
    const from = wrap(toMinutes(getMoment(latest.current, home.timeZone).time));
    const way = Math.round(target / STEP) * STEP - from;
    turn(latest.current + (closest ? wrap(way + DAY / 2) - DAY / 2 : way) * MINUTE);
  }
  function minutesAt(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const angle = Math.atan2(event.clientX - box.left - box.width / 2, box.top + box.height / 2 - event.clientY);
    return wrap((angle / (2 * Math.PI)) * DAY + DAY / 2);
  }
  function press(event: KeyboardEvent) {
    const step = { ArrowRight: STEP, ArrowUp: STEP, ArrowLeft: -STEP, ArrowDown: -STEP, PageUp: 60, PageDown: -60 }[event.key];
    const target = { Home: 0, End: DAY - STEP }[event.key];
    if (step === undefined && target === undefined) return;
    event.preventDefault();
    latest.current = now;
    if (target !== undefined) goTo(target, false);
    // From 10:07 the first step goes to 10:15.
    else if (step) turn(now + ((step > 0 ? Math.floor(minutes / STEP) : Math.ceil(minutes / STEP)) * STEP + step - minutes) * MINUTE);
  }

  // The rings share the space between the numbers and the time in the middle.
  const size = Math.min(47 / cities.length, 13);

  return (
    <div data-slot="time-dial" className={cn("@container w-full text-sm", className)} {...props}>
      <div className={cn("flex flex-col items-center gap-6 @xl:flex-row @xl:gap-8", instant === undefined && "invisible")}>
        <div
          role="slider"
          tabIndex={0}
          aria-label={`Time in ${home.name}`}
          aria-valuemin={0}
          aria-valuemax={DAY - 1}
          aria-valuenow={minutes}
          aria-valuetext={`${write({ weekday: "long" }, home.timeZone)}, ${time(home.timeZone)}. ${working} of ${cities.length} at work.`}
          onKeyDown={press}
          onPointerDown={(event) => {
            if (event.button) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            latest.current = now;
            setHeld(true);
            goTo(minutesAt(event), false);
          }}
          onPointerMove={(event) => held && goTo(minutesAt(event), true)}
          onLostPointerCapture={() => setHeld(false)}
          className={cn("relative size-72 max-w-full shrink-0 touch-none rounded-full outline-ring select-none focus-visible:outline-2", held ? "cursor-grabbing" : "cursor-grab")}
        >
          <svg viewBox="-160 -160 320 320" className="size-full" fill="none" aria-hidden="true">
            {Array.from({ length: 24 }, (_, hour) => (
              <path key={hour} d={hour % 6 ? "M0 -109v-4" : "M0 -109v-5"} transform={`rotate(${hour * 15})`} className={hour % 6 ? "stroke-input" : "stroke-muted-foreground"} strokeWidth="1.5" strokeLinecap="round" />
            ))}
            {places.map(({ name, local, from, length, open, working }, index) => {
              const radius = 104 - size * (index + 0.5);
              // Round ends reach half their thickness further.
              const cap = (((size - 4) / 2) / (2 * Math.PI * radius)) * DAY;
              return (
                <g key={name} className={colors[index % colors.length]} strokeWidth={size - 4}>
                  <circle r={radius} className="stroke-muted" />
                  <circle
                    r={radius}
                    // The path starts at the right, and the day at the bottom.
                    transform={`rotate(${90 + ((from - (local - home.local)) / DAY) * 360})`}
                    pathLength={DAY}
                    strokeDasharray={`${Math.max(length - 2 * cap, 0.1)} ${DAY}`}
                    strokeDashoffset={-cap}
                    strokeLinecap="round"
                    className={cn("stroke-current transition-opacity duration-200 motion-reduce:transition-none", !working && (open ? "opacity-35" : "opacity-15"))}
                  />
                </g>
              );
            })}
            <g
              style={{ transform: `rotate(${((home.local * MINUTE - start) / (DAY * MINUTE)) * 360 + 180}deg)` }}
              className={cn("stroke-foreground transition-transform duration-150 ease-out motion-reduce:transition-none", held && "transition-none")}
            >
              <path d="M0 -60V-106" strokeWidth="2" strokeLinecap="round" />
              <circle cy="-111" r="8" strokeWidth="3" className={cn("fill-foreground stroke-background transition-[r] motion-reduce:transition-none", held && "[r:10px]")} />
            </g>
          </svg>
          {[0, 6, 12, 18].map((hour) => (
            <span
              key={hour}
              aria-hidden="true"
              className="pointer-events-none absolute -translate-1/2 text-xs whitespace-nowrap text-muted-foreground"
              style={{ left: `${50 - 46.5 * Math.sin((hour / 12) * Math.PI)}%`, top: `${50 + 43.5 * Math.cos((hour / 12) * Math.PI)}%` }}
            >
              {write({ hour: "numeric" }, "UTC", start + hour * 60 * MINUTE)}
            </span>
          ))}
          <span className="pointer-events-none absolute inset-0 grid place-content-center text-center">
            <span className="text-lg leading-tight font-semibold tracking-tight tabular-nums">{time(home.timeZone)}</span>
            <span className="text-xs text-muted-foreground">{write({ weekday: "long" }, home.timeZone)}</span>
          </span>
        </div>

        <div className="w-full min-w-0 @xl:flex-1">
          <ul className="flex flex-col gap-3.5">
            {places.map(({ name, timeZone, local, date, open, working }, index) => (
              <li key={name} className="flex items-center gap-3">
                <span className={cn("size-2.5 shrink-0 self-start rounded-full bg-current mt-1.25", colors[index % colors.length], !working && "opacity-35")} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{name}</span>
                  <span className="block text-muted-foreground">
                    {[index ? writeGap(local - home.local) : "Home", working ? "at work" : open ? "off work" : "day off"].join(", ")}
                  </span>
                </span>
                <span className="text-end tabular-nums">
                  <span className={cn("block text-base font-semibold", !working && "font-medium text-muted-foreground")}>{time(timeZone)}</span>
                  {date !== home.date && <span className="block text-xs text-muted-foreground">{write({ weekday: "long" }, timeZone)}</span>}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex h-8 items-center justify-between border-t pt-4">
            <p>{working === cities.length ? "Everyone is at work" : `${working} of ${cities.length} at work`}</p>
            {(value ?? turned) !== undefined && (
              <Button variant="secondary" size="sm" onClick={() => turn(thisMinute())}>
                Now
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** "4 h 30 min ahead" */
function writeGap(minutes: number) {
  const [hours, rest] = [Math.floor(Math.abs(minutes) / 60), Math.abs(minutes) % 60];
  if (!minutes) return "Same time";
  return `${[hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(" ")} ${minutes > 0 ? "ahead" : "behind"}`;
}
