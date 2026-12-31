"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { type ComponentProps, type Ref, useImperativeHandle, useRef, useState, useSyncExternalStore } from "react";
import { dateFormatter } from "@/components/presets/calendar-dates";
import { DateTimePanel } from "@/components/presets/date-time-picker-panel";
import { readDateTime, readFromNow } from "@/components/presets/date-time-picker-words";
import {
  getMoment,
  getMoments,
  getZoneCity,
  getZoneName,
  isZoneName,
  type Moment,
  readMoment,
  toNumber,
  writeMoment,
} from "@/components/presets/date-time-picker-zone";
import { PickerInput, type PickerInputCommonProps, type Problem } from "@/components/presets/picker-input";
import { timeFormatter, usesTwelveHours } from "@/components/presets/time-picker-words";
import { cn } from "@/lib/utils";

function onMinuteChange(callback: () => void) {
  const timer = setInterval(callback, 5000);
  document.addEventListener("visibilitychange", callback);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", callback);
  };
}

const getMinute = () => Math.floor(Date.now() / 60_000) * 60_000;

/** The minute it is now. Undefined on the server, which does not know the clock of the person. */
const useMinute = () => useSyncExternalStore<number | undefined>(onMinuteChange, getMinute, () => undefined);

/** Now, in the form of the value. Use it as `min`, with the same time zone. Undefined on the server. */
export function useNow(timeZone?: string) {
  const now = useMinute();
  return now === undefined ? undefined : writeMoment(getMoment(now, timeZone));
}

export interface DateTimePickerProps extends PickerInputCommonProps {
  /**
   * Without `timeZone`: what the clock says, "2026-12-24T15:00". With it: the same and the distance to UTC,
   * "2026-12-24T15:00-05:00", which is one exact moment. Null when it is empty.
   */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** The first moment people can pick, in the form of the value. "2026-12-24" is the start of that day. */
  min?: string;
  /** The last moment people can pick. "2026-12-24" is the end of that day. */
  max?: string;
  /** Return true for days that are closed. Gets "2026-12-24". */
  isDateDisabled?: (date: string) => boolean;
  /** Return true for times that are taken or closed. Gets the moment in the form of the value. */
  isTimeDisabled?: (value: string) => boolean;
  /** Minutes between the times in the list. People can type any time in between. */
  step?: number;
  /** The zone the clock is in, such as "America/New_York". Shows in the field. */
  timeZone?: string;
  /** Sets the order of numbers when people type, the names, the first day of the week, and 12 or 24 hours. */
  locale?: string;
  /** Follows the locale when left out. */
  hours?: 12 | 24;
  /** 0 is Sunday, 1 is Monday. Follows the locale when left out. */
  weekStartsOn?: number;
  /** Shows the value, and sends it with the form, but nobody can change it. */
  readOnly?: boolean;
}

/** Type a day and a time, such as "tomorrow 3pm" or "24 dec at 9", or pick them from a calendar and a list. */
export function DateTimePicker({
  value,
  defaultValue = null,
  onValueChange,
  min,
  max,
  isDateDisabled,
  isTimeDisabled,
  step = 30,
  timeZone,
  locale = "en-US",
  hours,
  weekStartsOn,
  readOnly,
  ref,
  ...props
}: DateTimePickerProps) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement);
  const [innerValue, setInnerValue] = useState(defaultValue);
  const picked = readMoment(value === undefined ? innerValue : value, timeZone);
  const minute = useMinute();
  const now = minute === undefined ? undefined : getMoment(minute, timeZone);
  const first = readMoment(min?.length === 10 ? `${min}T00:00` : min, timeZone);
  const last = readMoment(max?.length === 10 ? `${max}T23:59` : max, timeZone);

  const twelveHours = hours ? hours === 12 : usesTwelveHours(locale);
  const writeTime = timeFormatter(locale, twelveHours);
  const writeDate = dateFormatter(locale, { year: "numeric", month: "short", day: "numeric" });
  const writeShort = dateFormatter(locale, { month: "short", day: "numeric" });

  function write(moment: Partial<Moment>, writeDay = writeDate) {
    const text = [moment.date && writeDay(moment.date), moment.time && writeTime(moment.time)].filter(Boolean).join(", ");
    return isComplete(moment) && timeZone && moment.offset ? `${text} ${getZoneName(moment, timeZone, locale)}` : text;
  }

  function writeHint(moment: Partial<Moment>) {
    const sameYear = moment.date?.slice(0, 4) === now?.date.slice(0, 4);
    return write(moment, dateFormatter(locale, { weekday: "short", year: sameYear ? undefined : "numeric", month: "short", day: "numeric" }));
  }

  /** Adds the offset. A time that comes twice is the first of the two. */
  const complete = ({ date, time }: Partial<Moment>): Partial<Moment> =>
    date && time ? (getMoments(date, time, timeZone)[0] ?? { date, time }) : { date, time };

  function read(input: string): Partial<Moment> | null {
    const text = input.trim();
    if (minute === undefined || !now) return null;
    const exact = readMoment(text, timeZone);
    if (exact) return exact;
    const wait = readFromNow(text);
    if (wait !== null) return getMoment(minute + wait * 60_000, timeZone);

    let found = readDateTime(text, locale, twelveHours, now.date);
    // The field writes "1:30 AM EST", so people can type the name of the zone too.
    const [, rest, zone = ""] = (!found && timeZone && /^(.+)\s(\S+)$/.exec(text)) || [];
    if (rest) found = readDateTime(rest, locale, twelveHours, now.date);
    if (!found || (zone && timeZone && !isZoneName(zone, found.date ?? now.date, timeZone, locale))) return null;
    // Only a day keeps the time that is there, and only a time keeps the day.
    const next = complete({ date: found.date ?? picked?.date, time: found.time ?? picked?.time });
    if (!zone || !timeZone || !isComplete(next)) return next;
    return getMoments(next.date, next.time, timeZone).find((moment) => getZoneName(moment, timeZone, locale).toLowerCase() === zone.toLowerCase()) ?? next;
  }

  /** Says what is missing, or why a moment cannot be picked. */
  function check(moment: Partial<Moment>): Problem | undefined {
    const { date, time } = moment;
    if (!date) return { short: "Add a day", long: `Add a day, such as tomorrow ${writeTime(time ?? "15:00")}.` };
    const early = first && { short: `From ${date === first.date ? writeTime(first.time) : writeShort(first.date)}`, long: `Choose ${write(first)} or later.` };
    const late = last && { short: `Up to ${date === last.date ? writeTime(last.time) : writeShort(last.date)}`, long: `Choose ${write(last)} or earlier.` };
    if (early && first && date < first.date) return early;
    if (late && last && date > last.date) return late;
    if (isDateDisabled?.(date)) return { short: "Not available", long: `${writeShort(date)} is not available. Choose another day.` };
    if (!time) return { short: "Add a time", long: `Add a time, such as ${writeShort(date)}, ${writeTime("15:00")}.` };
    if (timeZone && !moment.offset) {
      return { short: "Skipped that day", long: `The clock skips ${writeTime(time)} on ${writeShort(date)}. Choose another time.` };
    }
    const full = { ...moment, date, time };
    if (early && first && toNumber(full) < toNumber(first)) return early;
    if (late && last && toNumber(full) > toNumber(last)) return late;
    if (isTimeDisabled?.(writeMoment(full))) {
      return { short: "Not available", long: `${writeTime(time)} on ${writeShort(date)} is not available. Choose another time.` };
    }
  }

  function change(next: string | null) {
    setInnerValue(next);
    onValueChange?.(next);
  }

  /** Puts a choice that is not finished in the field as text, so it stays there and says what is missing. */
  function type(moment: Partial<Moment> | null) {
    const field = input.current;
    if (!field) return;
    let text = moment ? write(moment) : "";
    // In a language it cannot read back, the plain form is better than nothing.
    if (moment && !isSame(read(text), moment)) text = isComplete(moment) ? writeMoment(moment) : (moment.date ?? moment.time ?? "");
    field.setRangeText(text, 0, field.value.length, "end");
    field.dispatchEvent(new Event("input", { bubbles: true }));
  }

  if (readOnly) {
    return <ReadOnlyField {...props} ref={input} value={picked ? writeMoment(picked) : ""} text={picked ? write(picked) : ""} />;
  }

  return (
    <PickerInput<Partial<Moment>>
      placeholder={timeZone ? `Day and time in ${getZoneCity(timeZone)}` : "Type or pick a day and time"}
      {...props}
      ref={input}
      slot="date-time-picker"
      openLabel="Open calendar and times"
      icon="M8 3v3M16 3v3M4 10h16M20 10V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h4M17 15v2l1.5 1M22 17a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z"
      // The panel says which of its two sides comes first.
      // The help under the field would look out at the round corner of the popup.
      className={cn("has-data-popup-open:[&~[data-slot=field-description]]:invisible", props.className)}
      firstFocus="[data-first] :is([data-date],[role=option])[tabindex='0']"
      contentClassName="p-0"
      unreadable={{ short: "Not a day and time", long: `Enter a day and a time, such as tomorrow ${writeTime("15:00")}.` }}
      value={picked}
      serialize={(moment) => (isComplete(moment) ? writeMoment(moment) : "")}
      read={read}
      check={check}
      write={write}
      writeHint={writeHint}
      onReset={() => setInnerValue(defaultValue)}
      onChange={(moment) => change(moment && isComplete(moment) ? writeMoment(moment) : null)}
    >
      {(shown, pick) => (
        <DateTimePanel
          {...{ shown, now, first, last, step, timeZone, locale, weekStartsOn, isDateDisabled, isTimeDisabled, writeTime, writeHint }}
          field={input}
          problem={shown ? check(shown) : undefined}
          onDay={(date) => {
            const next = shown?.date === date ? shown : complete({ date, time: shown?.time });
            const problem = check(next);
            // The time was there first, so now it is done.
            if (!problem && !shown?.date) return pick(next);
            type(next);
            if (!problem && isComplete(next)) change(writeMoment(next));
          }}
          onTime={(moment) => (check(moment) ? type(moment) : pick(moment))}
          onClear={
            props.required
              ? undefined
              : () => {
                  type(null);
                  if (picked) change(null);
                }
          }
        />
      )}
    </PickerInput>
  );
}

const isComplete = (moment: Partial<Moment>): moment is Moment => Boolean(moment.date && moment.time);

const isSame = (a: Partial<Moment> | null, b: Partial<Moment>) => a?.date === b.date && a?.time === b.time && a?.offset === b.offset;

interface ReadOnlyFieldProps extends PickerInputCommonProps {
  value: string;
  text: string;
  ref: Ref<HTMLInputElement>;
}

function ReadOnlyField({ value, text, name, id, disabled, required, className, placeholder, "aria-label": ariaLabel, ref }: ReadOnlyFieldProps) {
  const textProps = { ref, disabled, placeholder, className, value: text, "aria-label": ariaLabel, "aria-required": required };
  return <BaseField.Control id={id} name={name} disabled={disabled} value={value} render={(props) => <ReadOnlyInputs {...props} textProps={textProps} />} />;
}

/** The form gets the value, and people see the text. */
function ReadOnlyInputs({ ref, name, value, textProps, ...props }: ComponentProps<"input"> & { textProps: ComponentProps<"input"> }) {
  return (
    <>
      <input ref={ref} type="hidden" name={name} value={value} disabled={textProps.disabled} />
      <input
        {...props}
        {...textProps}
        data-slot="date-time-picker"
        readOnly
        className={cn(
          "h-(--control) [--control:2rem] pointer-coarse:[--control:2.25rem] w-full min-w-0 rounded-md bg-secondary px-3 text-base text-secondary-foreground outline-ring placeholder:text-muted-foreground",
          "focus-visible:outline-2 focus-visible:-outline-offset-1 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm",
          textProps.className,
        )}
      />
    </>
  );
}
