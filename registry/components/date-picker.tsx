"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Calendar, type DateRange, useToday } from "@/components/presets/calendar";
import { addDays, dateFormatter } from "@/components/presets/calendar-dates";
import { readDate, readDateRange } from "@/components/presets/date-picker-words";
import { DateRangePanel, type DateRangePreset, defaultRangePresets, rangePanelWidth } from "@/components/presets/date-range-picker";
import { PickerInput, type PickerInputCommonProps, type Problem } from "@/components/presets/picker-input";

export { defaultRangePresets };
export type { DateRange, DateRangePreset };

interface CommonProps extends PickerInputCommonProps {
  /** First day people can pick, as "YYYY-MM-DD". */
  min?: string;
  /** Last day people can pick, as "YYYY-MM-DD". */
  max?: string;
  /** Return true for days that are taken or closed. */
  isDateDisabled?: (date: string) => boolean;
  /** Sets the order of numbers when people type, the names and the first day of the week. */
  locale?: string;
  /** 0 is Sunday, 1 is Monday. Follows the locale when left out. */
  weekStartsOn?: number;
}

const notADay = { short: "Not a date", long: "Enter a date, such as Jan 5 or tomorrow." };
const icon = "M8 3v3M16 3v3M4 10h16M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z";
const firstFocus = "[data-date][tabindex='0']";

export interface DatePickerProps extends CommonProps {
  /** "YYYY-MM-DD", or null when it is empty. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
}

/** Type a day, such as "next friday" or "5 jan", or pick it from the calendar. */
export function DatePicker({ value, defaultValue = null, onValueChange, min, max, isDateDisabled, locale = "en-US", weekStartsOn, ...props }: DatePickerProps) {
  const [innerValue, setInnerValue] = useState(defaultValue);
  const picked = (value === undefined ? innerValue : value) || null;
  const today = useToday() ?? "";
  const check = makeCheck({ min, max, isDateDisabled, locale });

  return (
    <PickerInput
      placeholder="Type or pick a date"
      {...props}
      slot="date-picker"
      openLabel="Open calendar"
      icon={icon}
      firstFocus={firstFocus}
      unreadable={notADay}
      value={picked}
      serialize={(date) => date}
      read={(text) => readDate(text, locale, today)}
      check={check}
      write={dateFormatter(locale, { year: "numeric", month: "short", day: "numeric" })}
      writeHint={dateFormatter(locale, { weekday: "short", year: "numeric", month: "short", day: "numeric" })}
      onReset={() => setInnerValue(defaultValue)}
      onChange={(date) => {
        setInnerValue(date);
        onValueChange?.(date);
      }}
    >
      {(shown, pick) => (
        <div className="grid justify-items-start gap-2">
          {/* As wide as the field, as long as the days stay close enough to read. */}
          <Calendar className="w-[clamp(17.5rem,calc(var(--anchor-width)-1.5rem-2px),21rem)] max-w-full *:max-w-none" value={shown} onValueChange={pick} {...{ min, max, isDateDisabled, locale, weekStartsOn }} />
          {today && !check(today) && (
            <Button variant="secondary" size="sm" onClick={() => pick(today)}>
              {nameOfToday(locale)}
            </Button>
          )}
        </div>
      )}
    </PickerInput>
  );
}

export interface DateRangePickerProps extends CommonProps {
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onValueChange?: (value: DateRange | null) => void;
  /** The quick choices next to the calendar. Pass an empty list to leave them out. */
  presets?: DateRangePreset[];
}

/** Type a range, such as "jan 3 - 9" or "last 7 days", or pick it from the calendar or the quick choices. */
export function DateRangePicker({
  value,
  defaultValue = null,
  onValueChange,
  presets = defaultRangePresets,
  min,
  max,
  isDateDisabled,
  locale = "en-US",
  weekStartsOn,
  ...props
}: DateRangePickerProps) {
  const [innerValue, setInnerValue] = useState(defaultValue);
  const picked = value === undefined ? innerValue : value;
  const today = useToday() ?? "";
  const check = makeCheck({ min, max, isDateDisabled, locale });

  const long = dateFormatter(locale, { year: "numeric", month: "short", day: "numeric" });
  const short = dateFormatter(locale, { month: "short", day: "numeric" });
  const write = ({ start, end }: DateRange) => {
    if (start === end) return long(start);
    return `${start.slice(0, 4) === end.slice(0, 4) ? short(start) : long(start)} – ${long(end)}`;
  };

  return (
    <PickerInput
      placeholder="Type or pick dates"
      {...props}
      slot="date-range-picker"
      openLabel="Open calendar"
      icon={icon}
      firstFocus={firstFocus}
      unreadable={{ short: "Not a date", long: "Enter two dates, such as Jan 3 - 9, or last 7 days." }}
      value={picked}
      serialize={({ start, end }) => `${start}/${end}`}
      read={(text) => {
        const preset = presets.find(({ label }) => label.toLowerCase() === text.trim().toLowerCase());
        return preset ? preset.getRange(today) : readDateRange(text, locale, today);
      }}
      check={({ start, end }) => {
        for (let date = start; isDateDisabled && date < end; date = addDays(date, 1)) if (check(date)) return check(date);
        return check(start) ?? check(end);
      }}
      write={write}
      writeHint={write}
      contentClassName={rangePanelWidth(presets)}
      onReset={() => setInnerValue(defaultValue)}
      onChange={(range) => {
        setInnerValue(range);
        onValueChange?.(range);
      }}
    >
      {(shown, pick) => (
        <DateRangePanel value={shown} onValueChange={pick} {...{ presets, min, max, isDateDisabled, locale, weekStartsOn }} />
      )}
    </PickerInput>
  );
}

/** "Today" in the language of the calendar. */
function nameOfToday(locale: string) {
  const word = new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(0, "day");
  return word.charAt(0).toLocaleUpperCase(locale) + word.slice(1);
}

/** Says why a day that people typed cannot be picked. */
function makeCheck({ min, max, isDateDisabled, locale = "en-US" }: CommonProps) {
  const write = dateFormatter(locale, { month: "short", day: "numeric", year: "numeric" });
  return (date: string): Problem | undefined => {
    if (min && date < min) return { short: `From ${write(min)}`, long: `Choose ${write(min)} or later.` };
    if (max && date > max) return { short: `Up to ${write(max)}`, long: `Choose ${write(max)} or earlier.` };
    if (isDateDisabled?.(date)) return { short: "Not available", long: "That day is not available." };
  };
}
