"use client";

import { type ComponentProps, useId } from "react";
import { Slider } from "@/components/presets/slider";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export interface HistogramSliderBar {
  /** Where the bar starts. It ends where the next one starts. */
  from: number;
  count: number;
}

type Range = readonly [low: number, high: number];

export interface HistogramSliderProps extends Omit<ComponentProps<"div">, "defaultValue" | "onChange" | "children"> {
  /** What the scale measures, such as "Price per night". */
  label: string;
  /** The number of every result, such as each price. The bars and the count come from it. Or bars that your server counted, lowest first. */
  data: number[] | HistogramSliderBar[];
  min: number;
  max: number;
  /** The size of one step. With counted bars it should be the width of a bar, so the count is exact. */
  step?: number;
  /** How many bars to draw from a list of numbers. */
  bars?: number;
  value?: Range;
  defaultValue?: Range;
  /** Called on every change, also many times during a drag. */
  onValueChange?: (value: Range) => void;
  /** Called once, when people let go or press a key. Use it to search. */
  onValueCommitted?: (value: Range) => void;
  /** The last bar also holds everything above max, and the highest value reads "$500+". */
  openEnd?: boolean;
  /** What is counted, for one and for more. */
  names?: { one: string; other: string };
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  /** Sends both numbers with a form, as two entries with this name. */
  name?: string;
  disabled?: boolean;
}

const noNames = { one: "result", other: "results" };

/** Numbers above max go into the last bar. */
function countBars(list: number[], min: number, max: number, bars: number) {
  const width = (max - min) / bars;
  const drawn = Array.from({ length: bars }, (_, index) => ({ from: min + index * width, count: 0 }));
  for (const number of list) drawn[Math.min(Math.floor((number - min) / width), bars - 1)].count++;
  return drawn;
}

export function HistogramSlider({
  label,
  data,
  min,
  max,
  step = 1,
  bars = 30,
  value,
  defaultValue = [min, max],
  onValueChange,
  onValueCommitted,
  openEnd = false,
  names = noNames,
  format,
  locale = "en-US",
  name,
  disabled,
  className,
  ref,
  ...props
}: HistogramSliderProps) {
  const id = useId();
  const [[low, high], setInnerValue, root] = useFormValue<Range, HTMLDivElement>(value, defaultValue, ref);

  const isList = typeof data[0] === "number";
  const list = isList ? (data as number[]).filter((number) => number >= min && (openEnd || number <= max)) : [];
  const drawn = isList ? countBars(list, min, max, bars) : (data as HistogramSliderBar[]);

  const all = openEnd && high === max ? Infinity : high;
  const total = isList ? list.length : drawn.reduce((sum, { count }) => sum + count, 0);
  const found = isList
    ? list.filter((number) => number >= low && number <= all).length
    : drawn.reduce((sum, { from, count }) => (from >= low && from < high ? sum + count : sum), 0);

  const tallest = Math.max(...drawn.map(({ count }) => count), 1);
  const percent = (number: number) => ((number - min) / (max - min || 1)) * 100;
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 0, ...format }).format;
  const write = (amount: number) => `${number(amount)}${openEnd && amount === max ? "+" : ""}`;
  const count = new Intl.NumberFormat(locale).format;

  return (
    <div ref={root} data-slot="histogram-slider" role="group" aria-labelledby={`${id}-label`} className={cn("group/histogram w-full min-w-0 text-sm", className)} {...props}>
      <div className="flex items-baseline justify-between gap-4">
        <span id={`${id}-label`} className="font-medium">
          {label}
        </span>
        <span className="font-medium whitespace-nowrap tabular-nums">
          {write(low)} – {write(high)}
        </span>
      </div>
      {/* The same bars twice: quiet ones, and strong ones that are cut off right at the two handles. */}
      <div aria-hidden="true" className={cn("relative mt-4 h-24 px-2.25", disabled && "opacity-50")}>
        <Bars data={drawn} tallest={tallest} percent={percent} className="bg-input" />
        <div
          className="absolute inset-x-2.25 inset-y-0 transition-[clip-path] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-has-data-dragging/histogram:transition-none motion-reduce:transition-none"
          style={{ clipPath: `inset(0 ${100 - percent(high)}% 0 ${percent(low)}%)` }}
        >
          <Bars data={drawn} tallest={tallest} percent={percent} className="bg-primary" />
        </div>
      </div>
      <Slider
        value={[low, high] as readonly number[]}
        onValueChange={(next) => {
          setInnerValue([next[0], next[1]]);
          onValueChange?.([next[0], next[1]]);
        }}
        onValueCommitted={(next) => onValueCommitted?.([next[0], next[1]])}
        min={min}
        max={max}
        step={step}
        largeStep={Math.max(step, Math.round((max - min) / 10 / step) * step)}
        minStepsBetweenValues={1}
        valueLabel={false}
        thumbLabels={[`${label}, lowest`, `${label}, highest`]}
        format={{ maximumFractionDigits: 0, ...format }}
        locale={locale}
        name={name}
        disabled={disabled}
        className="mt-0.5 pointer-coarse:-mt-1.5"
      />
      {/* The ends of the scale. With openEnd, the last bar holds everything above the highest number. */}
      <div aria-hidden="true" className="flex justify-between text-xs text-muted-foreground tabular-nums">
        <span>{write(min)}</span>
        <span>{write(max)}</span>
      </div>
      <p className="mt-2.5 text-muted-foreground tabular-nums">
        <span className="font-medium text-foreground">{count(found)}</span> of {count(total)} {total === 1 ? names.one : names.other}
      </p>
    </div>
  );
}

function Bars({ data, tallest, percent, className }: { data: HistogramSliderBar[]; tallest: number; percent: (value: number) => number; className: string }) {
  return (
    <div className="relative h-full overflow-hidden">
      {data.map(({ from, count }, index) => (
        <span
          key={index}
          className={cn("absolute inset-y-0 rounded-t-[3px] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", className)}
          style={{
            left: `calc(${percent(from)}% + 1px)`,
            width: `calc(${percent(data[index + 1]?.from ?? from + (data[1]?.from - data[0].from || 0)) - percent(from)}% - 2px)`,
            // Even one result can be seen.
            transform: count ? `translateY(min(${100 - (count / tallest) * 100}%, 100% - 3px))` : "translateY(100%)",
          }}
        />
      ))}
    </div>
  );
}
