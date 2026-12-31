"use client";

import { type ComponentProps, type KeyboardEvent, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/presets/button";
import { Choices } from "@/components/presets/calendar-choices";
import {
  addDays,
  addMonths,
  dateFormatter,
  type DateRange,
  getToday,
  getWeekday,
  getWeekStart,
} from "@/components/presets/calendar-dates";
import { monthGap, useMonthSlide, useWide } from "@/components/presets/calendar-slide";
import { useFormReset } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export type { DateRange };

interface CommonProps extends Omit<ComponentProps<"div">, "defaultValue" | "onChange" | "children"> {
  /** First day people can pick, as "YYYY-MM-DD". */
  min?: string;
  /** Last day people can pick, as "YYYY-MM-DD". */
  max?: string;
  /** Return true for days that are taken or closed. A range never contains one. */
  isDateDisabled?: (date: string) => boolean;
  /** 2 shows two months next to each other when there is room, and one when there is not. */
  months?: 1 | 2;
  /** The month to open on, as any day in it. Starts at the value, or today. */
  defaultMonth?: string;
  /** Sets the names and the first day of the week. */
  locale?: string;
  /** 0 is Sunday, 1 is Monday. Follows the locale when left out. */
  weekStartsOn?: number;
  /** Sends the value with a form, as "YYYY-MM-DD". A range is sent as "start/end". */
  name?: string;
}

interface SingleProps {
  mode?: "single";
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
}

interface RangeProps {
  mode: "range";
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  /** Called once both ends are picked. */
  onValueChange?: (value: DateRange) => void;
}

export type CalendarProps = CommonProps & (SingleProps | RangeProps);

const monthOf = (date: string) => `${date.slice(0, 7)}-01`;
const inOrder = (a: string, b: string): DateRange => (a < b ? { start: a, end: b } : { start: b, end: a });

function onDayChange(callback: () => void) {
  // A tab that stays open overnight shows the new day when people come back to it.
  document.addEventListener("visibilitychange", callback);
  return () => document.removeEventListener("visibilitychange", callback);
}

/** Today as "YYYY-MM-DD". Undefined on the server, which does not know the time zone of the person. */
export function useToday() {
  return useSyncExternalStore<string | undefined>(onDayChange, getToday, () => undefined);
}

export function Calendar({
  mode = "single",
  value,
  defaultValue = null,
  onValueChange,
  min,
  max,
  isDateDisabled,
  months = 1,
  defaultMonth,
  locale = "en-US",
  weekStartsOn = getWeekStart(locale),
  name,
  className,
  ref, ...props
}: CalendarProps) {
  const today = useToday();
  const [innerValue, setInnerValue] = useState(defaultValue);
  const current = (value === undefined ? innerValue : value) || null;
  const picked = typeof current === "string" ? inOrder(current, current) : current;

  const clamp = (date: string) => (min && date < min ? min : max && date > max ? max : date);
  const [chosenMonth, setChosenMonth] = useState(() => defaultMonth ?? picked?.start);
  const known = chosenMonth ?? (today && clamp(today));
  const month = monthOf(known ?? "2000-01-01");
  const [view, setView] = useState<"days" | "months" | "years">("days");
  const [focused, setFocused] = useState<string>();
  // In a range: the first end, and the day people point at while they look for the other one.
  const [start, setStart] = useState<string>();
  const [pointed, setPointed] = useState<string>();

  const root = useFormReset<HTMLDivElement>(ref, () => {
    setInnerValue(defaultValue);
    setStart(undefined);
  });
  const row = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);
  const wide = useWide(root, months === 2);
  const count = wide ? 2 : 1;
  const lastMonth = addMonths(month, count - 1);
  const isShown = (date: string) => monthOf(date) >= month && monthOf(date) <= lastMonth;
  const isDisabled = (date: string) => date !== clamp(date) || Boolean(isDateDisabled?.(date));

  /** Goes to the month of a day, by the shortest way when two months show. */
  function show(date: string) {
    if (monthOf(date) < month) setChosenMonth(date);
    else if (monthOf(date) > lastMonth) setChosenMonth(addMonths(monthOf(date), 1 - count));
  }

  const key = picked ? `${picked.start}/${picked.end}` : "";
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) {
    setLastKey(key);
    if (picked && !isShown(picked.end)) show(picked.start);
    if (picked) setFocused(picked.end);
  }

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    root.current?.querySelector<HTMLElement>(`[data-date="${focused}"]`)?.focus({ preventScroll: true });
  }, [root, focused, month, view]);

  const swipe = useMonthSlide(row, {
    month: known && month,
    count,
    canGoBack: !min || month > min,
    canGoOn: !max || addMonths(lastMonth, 1) <= max,
    onSwipe: (step) => setChosenMonth(addMonths(month, step)),
  });

  function focusDay(date: string) {
    const next = clamp(date);
    moveFocus.current = true;
    setFocused(next);
    setPointed(next);
    show(next);
  }

  const crossesDisabled = ({ start, end }: DateRange) => {
    for (let date = start; isDateDisabled && date <= end; date = addDays(date, 1)) if (isDateDisabled(date)) return true;
    return false;
  };

  function change(next: string | DateRange) {
    setInnerValue(next);
    // The mode decides which of the two it is.
    (onValueChange as ((value: string | DateRange) => void) | undefined)?.(next);
  }

  function pick(date: string) {
    if (isDisabled(date)) return;
    if (!isShown(date)) focusDay(date);
    setFocused(date);
    if (mode === "single") change(date);
    else if (start && !crossesDisabled(inOrder(start, date))) {
      setStart(undefined);
      change(inOrder(start, date));
    } else {
      setStart(date);
      setPointed(date);
    }
  }

  function press(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && start) {
      event.stopPropagation();
      setStart(undefined);
    }
    const day = (event.target as HTMLElement).dataset.date;
    if (!day) return;
    const forward = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
    const inWeek = (getWeekday(day) - weekStartsOn + 7) % 7;
    const page = event.shiftKey ? 12 : 1;
    const next = {
      ArrowRight: () => addDays(day, forward),
      ArrowLeft: () => addDays(day, -forward),
      ArrowDown: () => addDays(day, 7),
      ArrowUp: () => addDays(day, -7),
      Home: () => addDays(day, -inWeek),
      End: () => addDays(day, 6 - inWeek),
      PageDown: () => addMonths(day, page),
      PageUp: () => addMonths(day, -page),
    }[event.key];
    if (!next) return;
    event.preventDefault();
    focusDay(next());
  }

  const writeMonth = dateFormatter(locale, { month: "long", year: "numeric" });
  const writeDay = dateFormatter(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  /** "Jan 1", so people see where the next month starts. */
  const writeFirst = dateFormatter(locale, { month: "short", day: "numeric" });
  const writeNumber = new Intl.NumberFormat(locale, { useGrouping: false }).format;
  const preview = start && pointed && !crossesDisabled(inOrder(start, pointed)) ? inOrder(start, pointed) : undefined;
  const range = start ? (preview ?? inOrder(start, start)) : picked;
  // The one day the Tab key goes to. The arrow keys move from there.
  const tabDay =
    [focused, picked?.start, today].find((date) => date && isShown(date) && date === clamp(date)) ??
    (min && isShown(min) ? min : month);

  const year = Number(month.slice(0, 4));
  const firstYear = year - (year % 12);
  const yearStart = (number: number) => `${String(number).padStart(4, "0")}-01-01`;
  const [periodStart, step] =
    view === "days" ? [month, 1] : view === "months" ? [yearStart(year), 12] : [yearStart(firstYear), 144];
  const periodEnd = view === "days" ? addMonths(lastMonth, 1) : addMonths(periodStart, step);
  const title =
    view === "days" ? writeMonth(month) : view === "months" ? writeNumber(year) : `${writeNumber(firstYear)} – ${writeNumber(firstYear + 11)}`;
  const nextView = { days: "months", months: "years", years: "days" } as const;

  const choices = Array.from({ length: 12 }, (_, index) => {
    const first = view === "months" ? addMonths(periodStart, index) : addMonths(periodStart, index * 12);
    const last = addDays(addMonths(first, view === "months" ? 1 : 12), -1);
    return {
      first,
      label: view === "months" ? dateFormatter(locale, { month: "short" })(first) : writeNumber(firstYear + index),
      name: view === "months" ? writeMonth(first) : writeNumber(firstYear + index),
      disabled: Boolean((min && last < min) || (max && first > max)),
      selected: view === "months" ? first === month : firstYear + index === year,
    };
  });

  return (
    <div
      ref={root}
      data-slot="calendar"
      role="group"
      aria-label="Calendar"
      className={cn("w-full text-sm select-none", months === 2 ? "max-w-[37rem]" : "max-w-70", !wide && "*:mx-auto *:max-w-70", !known && "invisible", className)}
      {...props}
    >
      {name && <input type="hidden" name={name} value={mode === "range" ? key : (picked?.start ?? "")} />}
      <div className="relative mb-2 flex h-8 items-center" style={{ gap: monthGap }}>
        <div className="flex flex-1">
          <Button
            variant="ghost"
            size="sm"
            className="px-2.5 text-sm"
            aria-label={`${title}, ${{ days: "choose a month", months: "choose a year", years: "back to days" }[view]}`}
            onClick={() => setView(nextView[view])}
          >
            {title}
            <Icon path="m6 9 6 6 6-6" className={cn("size-3.5! text-muted-foreground transition-transform duration-200 motion-reduce:transition-none", view !== "days" && "rotate-180")} />
          </Button>
        </div>
        {wide && view === "days" && <p className="flex-1 ps-2.5 font-medium">{writeMonth(lastMonth)}</p>}
        <div className="absolute end-0 flex">
        {([-1, 1] as const).map((direction) => (
          <Button
            key={direction}
            variant="ghost"
            size="icon"
            className="size-8 text-muted-foreground"
            aria-label={`${direction < 0 ? "Previous" : "Next"} ${{ days: "month", months: "year", years: "12 years" }[view]}`}
            focusableWhenDisabled
            disabled={direction < 0 ? Boolean(min && periodStart <= min) : Boolean(max && periodEnd > max)}
            onClick={() => setChosenMonth(clamp(addMonths(month, direction * step)))}
          >
            <Icon path={direction < 0 ? "m15 6-6 6 6 6" : "m9 6 6 6-6 6"} className="rtl:-scale-x-100" />
          </Button>
        ))}
        </div>
      </div>

      <div className="relative">
        <div
          inert={view !== "days"}
          className={cn(
            // The small margin leaves room for the focus ring, and the rest of the row of months is cut off.
            "-m-1 touch-pan-y overflow-hidden p-1 transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
            view !== "days" && "scale-95 opacity-0",
          )}
          onKeyDown={press}
          onPointerOver={(event) => {
            const day = (event.target as HTMLElement).closest<HTMLElement>("[data-date]")?.dataset.date;
            if (start && day && event.pointerType !== "touch") setPointed(day);
          }}
          {...swipe}
        >
          <div ref={row} className="relative flex" style={{ gap: monthGap }}>
            {Array.from({ length: count + 2 }, (_, index) => {
              const position = index - 1;
              const active = position >= 0 && position < count;
              const first = addMonths(month, position);
              return (
                <div
                  key={first}
                  role="grid"
                  aria-label={writeMonth(first)}
                  aria-multiselectable={mode === "range" || undefined}
                  inert={!active}
                  aria-hidden={!active || undefined}
                  className={cn("min-w-0 flex-1", !active && "absolute top-0")}
                  style={
                    active
                      ? undefined
                      : { width: `calc((100% - ${(count - 1) * monthGap}px) / ${count})`, [position < 0 ? "insetInlineEnd" : "insetInlineStart"]: `calc(100% + ${monthGap}px)` }
                  }
                >
                  <div role="row" className="mb-1 grid grid-cols-7">
                    {Array.from({ length: 7 }, (_, day) => {
                      // January 4, 1970 was a Sunday.
                      const date = addDays("1970-01-04", weekStartsOn + day);
                      return (
                        <span key={day} role="columnheader" aria-label={dateFormatter(locale, { weekday: "long" })(date)} className="grid h-7 place-items-center text-xs text-muted-foreground">
                          {dateFormatter(locale, { weekday: "short" })(date)}
                        </span>
                      );
                    })}
                  </div>
                  {getWeeks(first, weekStartsOn).map((week) => (
                    <div key={week[0]} role="row" className="mt-0.5 grid grid-cols-7">
                      {week.map((date, column) => {
                        const outside = monthOf(date) !== first;
                        // A range would go on into the days of other months, so only a calendar for one day shows them.
                        if (outside && (mode === "range" || (date < first ? position > 0 : position < count - 1))) return <span key={date} role="gridcell" />;
                        const isNewMonth = outside && date > first && date.endsWith("-01");
                        const isStart = range?.start === date;
                        const isEnd = range?.end === date;
                        const inside = Boolean(range && date >= range.start && date <= range.end);
                        const solid = start ? date === start : isStart || isEnd;
                        const taken = date === clamp(date) && Boolean(isDateDisabled?.(date));
                        const disabled = isDisabled(date);
                        return (
                          <span key={date} role="gridcell" aria-selected={inside} className="relative">
                            {inside && !(isStart && isEnd) && (
                              <span
                                className={cn(
                                  "absolute inset-0 bg-secondary",
                                  isStart && "start-1/2",
                                  isEnd && "end-1/2",
                                  (column === 0 || (date === first && position > 0)) && "rounded-s-md",
                                  // One pixel under the next day, so no thin line shows between them.
                                  column === 6 || date === addDays(addMonths(first, 1), -1) ? "rounded-e-md" : !isEnd && "-end-px",
                                )}
                              />
                            )}
                            <button
                              type="button"
                              data-date={active ? date : undefined}
                              tabIndex={active && date === tabDay ? 0 : -1}
                              aria-label={writeDay(date)}
                              aria-current={date === today ? "date" : undefined}
                              aria-disabled={disabled || undefined}
                              onClick={() => pick(date)}
                              className={cn(
                                "relative grid h-8 w-full cursor-pointer place-items-center rounded-md tabular-nums outline-ring transition-[scale] focus-visible:z-10 focus-visible:outline-2 pointer-coarse:h-10",
                                outside && "text-muted-foreground",
                                isNewMonth && "text-xs",
                                solid
                                  ? "bg-primary font-semibold text-primary-foreground"
                                  : disabled
                                    ? "cursor-not-allowed text-muted-foreground/60"
                                    : "active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100",
                                !solid && !disabled && !inside && "hover:bg-accent",
                                !solid && start && (isStart || isEnd) && "bg-secondary inset-ring inset-ring-foreground",
                                taken && !solid && "line-through",
                                date === today && "font-semibold after:absolute after:bottom-1 after:size-1 after:rounded-full after:bg-current",
                              )}
                            >
                              {isNewMonth ? writeFirst(date) : writeNumber(Number(date.slice(-2)))}
                            </button>
                          </span>
                        );
                      })}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
        {view !== "days" && (
          <Choices
            key={view}
            label={title}
            items={choices}
            onPick={(first) => {
              if (view === "months") {
                setView("days");
                focusDay(first);
              } else {
                setView("months");
                setChosenMonth(clamp(addMonths(month, (Number(first.slice(0, 4)) - year) * 12)));
              }
            }}
            onClose={() => {
              setView("days");
              moveFocus.current = true;
              setFocused(tabDay);
            }}
          />
        )}
      </div>
      <p role="status" className="sr-only">
        {start ? `Starts ${writeDay(start)}. Choose the last day.` : wide && view === "days" ? `${title}, ${writeMonth(lastMonth)}` : title}
      </p>
    </div>
  );
}

function getWeeks(month: string, weekStartsOn: number) {
  const first = addDays(month, -((getWeekday(month) - weekStartsOn + 7) % 7));
  // Always six weeks, so the buttons under the calendar stay where they are. In a range, a week without days takes no space.
  return Array.from({ length: 6 }, (_, week) => Array.from({ length: 7 }, (_, day) => addDays(first, week * 7 + day)));
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
