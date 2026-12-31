"use client";

import { useRef, useState } from "react";
import { Button, type ButtonProps } from "@/components/presets/button";
import { Calendar, type DateRange, useToday } from "@/components/presets/calendar";
import { addDays, addMonths, dateFormatter } from "@/components/presets/calendar-dates";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/presets/popover";
import { cn } from "@/lib/utils";

export type { DateRange };

export interface DateRangePreset {
  label: string;
  /** Gets today as "YYYY-MM-DD". */
  getRange: (today: string) => DateRange;
}

const startOfMonth = (date: string) => `${date.slice(0, 7)}-01`;

export const defaultRangePresets: DateRangePreset[] = [
  { label: "Today", getRange: (today) => ({ start: today, end: today }) },
  { label: "Last 7 days", getRange: (today) => ({ start: addDays(today, -6), end: today }) },
  { label: "Last 30 days", getRange: (today) => ({ start: addDays(today, -29), end: today }) },
  { label: "This month", getRange: (today) => ({ start: startOfMonth(today), end: today }) },
  {
    label: "Last month",
    getRange: (today) => ({ start: addMonths(startOfMonth(today), -1), end: addDays(startOfMonth(today), -1) }),
  },
  { label: "This year", getRange: (today) => ({ start: `${today.slice(0, 4)}-01-01`, end: today }) },
];

interface CommonProps {
  /** The quick choices next to the calendar. Pass an empty list to leave them out. */
  presets?: DateRangePreset[];
  /** First day people can pick, as "YYYY-MM-DD". */
  min?: string;
  /** Last day people can pick, as "YYYY-MM-DD". */
  max?: string;
  /** Return true for days that are taken or closed. */
  isDateDisabled?: (date: string) => boolean;
  /** Sets the names, the order of day and month, and the first day of the week. */
  locale?: string;
  /** 0 is Sunday, 1 is Monday. Follows the locale when left out. */
  weekStartsOn?: number;
}

export interface DateRangeButtonProps extends CommonProps, Omit<ButtonProps, "value" | "defaultValue" | "children" | "onClick"> {
  /** What the dates are for, such as "Report dates". Screen readers say it before the dates. */
  label: string;
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  /** Called when both days are known. Null after people clear it. */
  onValueChange?: (value: DateRange | null) => void;
  /** Shown when nothing is chosen. */
  placeholder?: string;
  /** Adds a choice that goes back to no dates. It is called like the placeholder. */
  clearable?: boolean;
}

/** A button that shows the chosen days. It opens two months and quick choices. */
export function DateRangeButton({
  label,
  value,
  defaultValue = null,
  onValueChange,
  placeholder = "Any time",
  clearable = false,
  presets = defaultRangePresets,
  min,
  max,
  isDateDisabled,
  locale = "en-US",
  weekStartsOn,
  variant = "outline",
  className,
  ...props
}: DateRangeButtonProps) {
  const [open, setOpen] = useState(false);
  const [innerValue, setInnerValue] = useState(defaultValue);
  const picked = value === undefined ? innerValue : value;
  const content = useRef<HTMLDivElement>(null);

  function change(next: DateRange | null) {
    setInnerValue(next);
    onValueChange?.(next);
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button data-slot="date-range-button" variant={variant} className={cn("max-w-full px-3 tabular-nums data-popup-open:bg-accent", !picked && "text-muted-foreground", className)} {...props}>
            <Icon path="M8 3v3M16 3v3M4 10h16M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" className="text-muted-foreground" />
            <span className="sr-only">{label}: </span>
            {picked ? writeRange(picked, locale) : placeholder}
            <Icon path="m6 9 6 6 6-6" className="size-3.5! text-muted-foreground" />
          </Button>
        }
      />
      <PopoverContent
        ref={content}
        align="start"
        aria-label={label}
        className={cn("p-3", rangePanelWidth(presets))}
        initialFocus={() => content.current?.querySelector<HTMLElement>("[data-date][tabindex='0']") ?? null}
      >
        <DateRangePanel value={picked} onValueChange={change} {...{ presets, min, max, isDateDisabled, locale, weekStartsOn }} />
        {clearable && picked && (
          <div className="-mx-3 mt-3 -mb-3 flex justify-end border-t p-2">
            <Button variant="ghost" size="sm" onClick={() => change(null)}>
              {placeholder}
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

export interface DateRangePanelProps extends CommonProps {
  value: DateRange | null;
  /** Called when both days are known. */
  onValueChange: (value: DateRange) => void;
}

/** The quick choices and the calendar, for a popover of your own. */
export function DateRangePanel({ value, onValueChange, presets = defaultRangePresets, min, max, isDateDisabled, locale = "en-US", weekStartsOn }: DateRangePanelProps) {
  const today = useToday();
  const isOut = (date: string) => Boolean((min && date < min) || (max && date > max) || isDateDisabled?.(date));

  return (
    <div className="flex flex-col gap-3 min-[30rem]:flex-row min-[30rem]:gap-0">
      {presets.length > 0 && today && (
        <div className="-mx-3 shrink-0 border-b min-[30rem]:-my-3 min-[30rem]:me-3 min-[30rem]:border-e min-[30rem]:border-b-0">
          {/* On a phone the row fades out at its end, so people see that it goes on. */}
          <div role="group" aria-label="Quick choices" className="flex scroll-px-3 gap-1 overflow-x-auto px-3 pb-3 [scrollbar-width:none] max-[30rem]:mask-r-from-80% max-[30rem]:pe-14 min-[30rem]:w-36 min-[30rem]:flex-col min-[30rem]:px-2 min-[30rem]:py-3">
            {presets.map(({ label, getRange }) => {
              const range = getRange(today);
              return (
                <button
                  key={label}
                  type="button"
                  disabled={isOut(range.start) || isOut(range.end)}
                  aria-pressed={value?.start === range.start && value.end === range.end}
                  onClick={() => onValueChange(range)}
                  className="h-8 shrink-0 cursor-pointer rounded-(--radius-button) px-2.5 text-start text-sm whitespace-nowrap text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-50 aria-pressed:bg-muted aria-pressed:text-foreground"
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <Calendar className="max-[30rem]:max-w-none max-[30rem]:*:max-w-none" mode="range" months={2} value={value} onValueChange={onValueChange} {...{ min, max, isDateDisabled, locale, weekStartsOn }} />
      </div>
    </div>
  );
}

/** The width of a popover around the panel. Only as wide as one month until two of them fit. */
export const rangePanelWidth = (presets: DateRangePreset[]) =>
  presets.length ? "w-[29rem] min-[46rem]:w-[48rem]" : "w-[19.5rem] min-[37rem]:w-[39rem]";

/** "Nov 3 – 16, 2026". What both days share is written once. */
export function writeRange({ start, end }: DateRange, locale = "en-US") {
  const options = { year: "numeric", month: "short", day: "numeric" } as const;
  if (start === end) return dateFormatter(locale, options)(start);
  const format = new Intl.DateTimeFormat(locale, { ...options, calendar: "gregory", timeZone: "UTC" });
  // Browsers and servers do not agree on the thin spaces around the dash.
  return format.formatRange(new Date(`${start}T00:00:00Z`), new Date(`${end}T00:00:00Z`)).replace(/[\u2009\u202f]/g, " ");
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
