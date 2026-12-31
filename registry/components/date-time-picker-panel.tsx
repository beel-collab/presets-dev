"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { Calendar } from "@/components/presets/calendar";
import { dateFormatter } from "@/components/presets/calendar-dates";
import { TimeList, type TimeChoice } from "@/components/presets/date-time-picker-times";
import { getMoments, getZoneCity, getZoneName, type Moment, toNumber, writeMoment } from "@/components/presets/date-time-picker-zone";
import type { Problem } from "@/components/presets/picker-input";
import { PopoverClose } from "@/components/presets/popover";
import { toTime } from "@/components/presets/time-picker-words";
import { cn } from "@/lib/utils";

interface DateTimePanelProps {
  /** What is typed or picked. One of the two parts can be missing. */
  shown: Partial<Moment> | null;
  problem?: Problem;
  now?: Moment;
  first: Moment | null;
  last: Moment | null;
  step: number;
  timeZone?: string;
  locale: string;
  weekStartsOn?: number;
  isDateDisabled?: (date: string) => boolean;
  isTimeDisabled?: (value: string) => boolean;
  writeTime: (time: string) => string;
  writeHint: (moment: Partial<Moment>) => string;
  field: RefObject<HTMLInputElement | null>;
  onDay: (date: string) => void;
  onTime: (moment: Partial<Moment>) => void;
  onClear?: () => void;
}

const firstFocus = "[tabindex='0']:is([data-date],[role=option])";

/** The calendar and the times. Side by side, or one after the other on a phone. */
export function DateTimePanel({
  shown,
  problem,
  now,
  first,
  last,
  step,
  timeZone,
  locale,
  weekStartsOn,
  isDateDisabled,
  isTimeDisabled,
  writeTime,
  writeHint,
  field,
  onDay,
  onTime,
  onClear,
}: DateTimePanelProps) {
  const { date, time } = shown ?? {};
  const needsTime = Boolean(date && !time);
  // Which side a phone shows.
  const [side, setSide] = useState<"day" | "time">(needsTime ? "time" : "day");
  const days = useRef<HTMLDivElement>(null);
  const times = useRef<HTMLDivElement>(null);
  const unfinished = useRef(false);

  useEffect(() => {
    unfinished.current = Boolean(problem);
  });
  useEffect(() => {
    const input = field.current;
    return () => {
      // The popup does not always give the focus back when a choice closes it.
      if (document.activeElement === document.body) input?.focus();
      // People went on to something else, with half a choice in the field. It counts as leaving the field, so it stops the form.
      if (unfinished.current && document.activeElement !== input) input?.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
    };
  }, [field]);

  function go(next: "day" | "time") {
    flushSync(() => setSide(next));
    (next === "day" ? days : times).current?.querySelector<HTMLElement>(firstFocus)?.focus();
  }

  const writeDay = dateFormatter(locale, { weekday: "short", month: "short", day: "numeric" });
  const zone = timeZone && `${getZoneCity(timeZone)} time`;
  const isClosed = Boolean(date && ((first && date < first.date) || (last && date > last.date) || isDateDisabled?.(date)));
  const choices = isClosed ? [] : getTimes({ date, step, timeZone, locale, first, last, isTimeDisabled });
  const isDone = Boolean(date && time && !problem);
  const message = !shown
    ? "Choose a day, then a time."
    : !date
      ? "Now choose a day."
      : !time && !isClosed
        ? "Now choose a time."
        : (problem?.long ?? writeHint(shown));
  const oneAtATime = "max-[32rem]:col-start-1 max-[32rem]:row-start-1 max-[32rem]:transition-[opacity,translate] max-[32rem]:duration-200 max-[32rem]:ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";

  return (
    <div data-slot="date-time-panel" className="w-[max(19rem,calc(var(--anchor-width,19rem)-2px))] max-w-full min-[32rem]:w-auto">
      <div className="grid overflow-hidden min-[32rem]:grid-cols-[19rem_10.5rem]">
        <div
          ref={days}
          data-first={needsTime ? undefined : ""}
          className={cn("min-w-0 p-3", oneAtATime, side === "time" && "max-[32rem]:invisible max-[32rem]:-translate-x-6 max-[32rem]:opacity-0")}
          onClick={(event) => {
            const picked = (event.target as HTMLElement).closest("[data-date]:not([aria-disabled])");
            // The time was there first, and the popup closes.
            if (!picked || (time && !date)) return;
            // With the keyboard, and on a phone, the time comes next.
            if (event.detail === 0 || matchMedia("(width < 32rem)").matches) go("time");
          }}
        >
          <Calendar
            className="w-full max-w-none min-[32rem]:max-w-70"
            value={date ?? null}
            onValueChange={(next) => flushSync(() => onDay(next))}
            min={first?.date}
            max={last?.date}
            {...{ isDateDisabled, locale, weekStartsOn }}
          />
        </div>
        <div
          ref={times}
          data-first={needsTime ? "" : undefined}
          className={cn("relative min-w-0 min-[32rem]:border-s", oneAtATime, side === "day" && "max-[32rem]:invisible max-[32rem]:translate-x-6 max-[32rem]:opacity-0")}
        >
          {/* The calendar sets the height, and the times scroll in it. */}
          <div className="absolute inset-0 flex flex-col pt-3">
            <div className="mb-1 flex h-8 shrink-0 items-center justify-between gap-2 px-3.5">
              <Button variant="ghost" size="sm" className="-ms-2.5 px-2 text-sm min-[32rem]:hidden pointer-coarse:h-10" aria-label={`Back to the calendar${date ? `, ${writeDay(date)}` : ""}`} onClick={() => go("day")}>
                <Arrow path="m15 6-6 6 6 6" />
                {date ? writeDay(date) : "Day"}
              </Button>
              <p className={cn("truncate", zone ? "text-muted-foreground min-[32rem]:font-medium min-[32rem]:text-popover-foreground" : "font-medium max-[32rem]:hidden")}>{zone ?? "Time"}</p>
            </div>
            <TimeList
              choices={choices}
              shown={shown}
              // From the next open time today, and from the morning on other days.
              start={time ?? (now && date === now.date ? now.time : "09:00")}
              write={writeTime}
              onPick={onTime}
            />
          </div>
        </div>
      </div>
      <div className="flex min-h-12.25 items-center gap-1 border-t py-2 ps-4 pe-2 pointer-coarse:min-h-14.25">
        {date && side === "day" && (
          <Button variant="secondary" size="sm" className="-ms-2 pointer-coarse:h-10 min-[32rem]:hidden" aria-label={time ? `${writeTime(time)}, change the time` : undefined} onClick={() => go("time")}>
            {time ? writeTime(time) : "Choose a time"}
            <Arrow path="m9 6 6 6-6 6" />
          </Button>
        )}
        <p className={cn("min-w-0 flex-1 text-xs leading-snug text-pretty text-muted-foreground tabular-nums", isDone && "text-popover-foreground", date && (side === "day" || isDone) && "max-[32rem]:invisible max-[32rem]:h-0")}>
          {message}
        </p>
        {shown && onClear && (
          <PopoverClose render={<Button variant="ghost" size="sm" className="text-muted-foreground pointer-coarse:h-10" />} onClick={onClear}>
            Clear
          </PopoverClose>
        )}
        {isDone && (
          <PopoverClose render={<Button size="sm" className="pointer-coarse:h-10" />}>Done</PopoverClose>
        )}
      </div>
    </div>
  );
}

interface TimesOptions {
  date?: string;
  step: number;
  timeZone?: string;
  locale: string;
  first: Moment | null;
  last: Moment | null;
  isTimeDisabled?: (value: string) => boolean;
}

/** The times of a day that people can pick, with the ones between them that are taken. */
function getTimes({ date, step, timeZone, locale, first, last, isTimeDisabled }: TimesOptions): TimeChoice[] {
  const clock: string[] = [];
  for (let minutes = 0; minutes < 1440; minutes += Math.max(step, 1)) clock.push(toTime(minutes));
  if (!date) return clock.map((time) => ({ moment: { time }, taken: false }));

  const times = clock
    .flatMap((time) => {
      const moments = getMoments(date, time, timeZone);
      // When the clock goes back, an hour comes twice, and the name of the zone tells them apart.
      return moments.map((moment) => ({ moment, note: timeZone && moments.length > 1 ? getZoneName(moment, timeZone, locale) : undefined }));
    })
    .filter(({ moment }) => (!first || toNumber(moment) >= toNumber(first)) && (!last || toNumber(moment) <= toNumber(last)))
    .sort((a, b) => toNumber(a.moment) - toNumber(b.moment))
    .map((choice) => ({ ...choice, taken: Boolean(isTimeDisabled?.(writeMoment(choice.moment))) }));
  // The night before opening time is not worth scrolling through.
  const open = times.flatMap(({ taken }, index) => (taken ? [] : [index]));
  return open.length ? times.slice(open[0], open[open.length - 1] + 1) : [];
}

function Arrow({ path }: { path: string }) {
  return (
    <svg className="size-3.5 text-muted-foreground rtl:-scale-x-100" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
