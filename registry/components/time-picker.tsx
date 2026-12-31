"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { PickerInput, type PickerInputCommonProps } from "@/components/presets/picker-input";
import { readTime, timeFormatter, toMinutes, toTime, usesTwelveHours } from "@/components/presets/time-picker-words";
import { cn } from "@/lib/utils";

export interface TimePickerProps extends PickerInputCommonProps {
  /** "HH:MM" in 24 hours, such as "14:30". Null when it is empty. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** The first time people can pick, as "HH:MM". */
  min?: string;
  /** The last time people can pick, as "HH:MM". */
  max?: string;
  /** Minutes between the times in the list. People can type any time in between. */
  step?: number;
  /** The start time, when this is the end. The list then says how long it is from there. */
  from?: string | null;
  locale?: string;
  /** Follows the locale when left out. */
  hours?: 12 | 24;
}

/** Type a time, such as "230p" or "14:30", or pick it from a list. */
export function TimePicker({
  value,
  defaultValue = null,
  onValueChange,
  min = "00:00",
  max = "23:59",
  step = 30,
  from,
  locale = "en-US",
  hours,
  ...props
}: TimePickerProps) {
  const [innerValue, setInnerValue] = useState(defaultValue);
  const picked = (value === undefined ? innerValue : value) || null;
  const twelveHours = hours ? hours === 12 : usesTwelveHours(locale);
  const write = timeFormatter(locale, twelveHours);

  function writeLength(time: string) {
    const minutes = from ? toMinutes(time) - toMinutes(from) : 0;
    if (minutes <= 0) return "";
    const unit = (count: number, name: "hour" | "minute") =>
      count ? new Intl.NumberFormat(locale, { style: "unit", unit: name, unitDisplay: "narrow" }).format(count) : "";
    return `${unit(Math.floor(minutes / 60), "hour")} ${unit(minutes % 60, "minute")}`.trim();
  }

  const times: string[] = [];
  for (let minutes = toMinutes(min); minutes <= toMinutes(max); minutes += Math.max(step, 1)) times.push(toTime(minutes));

  return (
    <PickerInput
      placeholder="Type or pick a time"
      {...props}
      slot="time-picker"
      openLabel="Open times"
      icon="M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
      unreadable={{ short: "Not a time", long: `Enter a time, such as ${write("14:30")}.` }}
      firstFocus="[role=option][tabindex='0']"
      contentClassName="w-(--anchor-width) min-w-44 overflow-hidden rounded-lg p-0"
      value={picked}
      serialize={(time) => time}
      read={(text) => readTime(text, locale, twelveHours)}
      check={(time) => {
        if (time < min) return { short: `From ${write(min)}`, long: `Choose ${write(min)} or later.` };
        if (time > max) return { short: `Up to ${write(max)}`, long: `Choose ${write(max)} or earlier.` };
      }}
      write={write}
      writeHint={(time) => [write(time), writeLength(time)].filter(Boolean).join(", ")}
      onReset={() => setInnerValue(defaultValue)}
      onChange={(time) => {
        setInnerValue(time);
        onValueChange?.(time);
      }}
    >
      {(shown, pick) => <Times {...{ times, shown, write, writeLength }} start={from ?? "09:00"} onPick={pick} />}
    </PickerInput>
  );
}

interface TimesProps {
  times: string[];
  shown: string | null;
  /** Where the list opens when there is no time yet. */
  start: string;
  write: (time: string) => string;
  writeLength: (time: string) => string;
  onPick: (time: string) => void;
}

function Times({ times, shown, start, write, writeLength, onPick }: TimesProps) {
  const list = useRef<HTMLDivElement>(null);
  const opened = useRef(false);
  const target = shown ?? start;
  // The list goes to the time itself, or the first one after it.
  const index = times.findIndex((time) => time >= target);
  const near = index < 0 ? times.length - 1 : index;

  useEffect(() => {
    const box = list.current;
    const option = box?.children[near] as HTMLElement | undefined;
    if (!box || !option || box.contains(document.activeElement)) return;
    const smooth = opened.current && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    opened.current = true;
    // While people type, the list moves along with what they mean.
    box.scrollTo({ top: option.offsetTop - (box.clientHeight - option.offsetHeight) / 2, behavior: smooth ? "smooth" : "instant" });
  }, [near]);

  function move(event: KeyboardEvent<HTMLDivElement>) {
    const options = [...event.currentTarget.children] as HTMLElement[];
    const now = options.indexOf(event.target as HTMLElement);
    const next = { ArrowDown: now + 1, ArrowUp: now - 1, PageDown: now + 6, PageUp: now - 6, Home: 0, End: options.length - 1 }[event.key];
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (now >= 0) onPick(times[now]);
    }
    if (next === undefined) return;
    event.preventDefault();
    options[Math.min(Math.max(next, 0), options.length - 1)]?.focus();
  }

  return (
    <div
      ref={list}
      role="listbox"
      aria-label="Times"
      // Firefox makes a list that scrolls a Tab stop of its own.
      tabIndex={-1}
      onKeyDown={move}
      // Seven and a half rows, so people see that more times follow. The list always stops at the start of a row.
      className="relative max-h-[min(17.375rem,var(--available-height))] pointer-coarse:max-h-[min(21.125rem,var(--available-height))] snap-y snap-mandatory scroll-py-1 overflow-y-auto overscroll-contain p-1"
    >
      {times.map((time, position) => (
        <div
          key={time}
          role="option"
          tabIndex={position === near ? 0 : -1}
          aria-selected={time === shown}
          onClick={() => onPick(time)}
          className={cn(
            "flex h-8 cursor-pointer snap-start pointer-coarse:h-11 items-center gap-2.5 rounded-md px-2.5 text-base tabular-nums outline-hidden select-none hover:bg-accent focus-visible:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:text-sm",
            time === shown && "bg-secondary font-medium hover:bg-secondary focus-visible:bg-secondary",
          )}
        >
          {write(time)}
          <span className="ms-auto text-xs font-normal text-muted-foreground">{writeLength(time)}</span>
          <svg className={cn("size-4 shrink-0", time !== shown && "invisible")} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
      ))}
    </div>
  );
}
