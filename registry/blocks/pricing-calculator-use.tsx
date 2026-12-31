"use client";

import { useId } from "react";
import { NumberField } from "@/components/presets/number-field";
import type { Use, Zone } from "@/components/presets/pricing-calculator-sums";
import { Slider } from "@/components/presets/slider";
import { cn } from "@/lib/utils";

export interface UsePickerProps {
  use: Use;
  amount: number;
  onAmount: (amount: number) => void;
  /** From the smallest to the largest number, with the name and the color of the plan. */
  zones: (Zone & { name: string; bar: string })[];
  locale: string;
}

/** A slider with a map under it: where each plan costs least. The map moves when something else changes. */
export function UsePicker({ use, amount, onAmount, zones, locale }: UsePickerProps) {
  const label = useId();
  const count = new Intl.NumberFormat(locale).format;
  const { name, min, max, step } = use;
  const title = name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);

  // The knob of the slider stays 9 pixels away from both ends, so the map does too.
  const place = (value: number) => `calc(9px + (100% - 18px) * ${(value - min) / (max - min)})`;
  const start = (index: number) => (index === 0 ? "0px" : place(zones[index].from - 0.5));
  const end = (index: number) => (index === zones.length - 1 ? "0px" : `calc(100% - ${place(zones[index].to + 0.5)})`);

  return (
    <div role="group" aria-labelledby={label} className="group/use">
      <div className="flex items-center justify-between gap-4">
        <p id={label} className="min-w-0 text-base font-semibold wrap-anywhere">
          {title}
        </p>
        <NumberField
          aria-label={`${title}, as a number`}
          value={amount}
          onValueChange={(value) => value !== null && onAmount(Math.round(value))}
          min={min}
          max={max}
          step={step}
          format={{ maximumFractionDigits: 0 }}
          locale={locale}
          className="w-36 shrink-0"
        />
      </div>
      <Slider aria-label={title} value={amount} onValueChange={onAmount} min={min} max={max} step={step} locale={locale} className="mt-2" />

      <div className="relative mt-4 h-10 pointer-coarse:h-11">
        {zones.map(({ plan, name: planName, bar, from, to }, index) => {
          const isHere = amount >= from && amount <= to;
          const goal = amount < from ? Math.min(Math.ceil((from - min) / step) * step + min, max) : to;
          return (
            <button
              key={`${plan}-${zones.slice(0, index).filter((zone) => zone.plan === plan).length}`}
              type="button"
              disabled={isHere}
              aria-label={`${planName} is cheapest ${amount < from ? `from ${count(from)}` : amount > to ? `up to ${count(to)}` : "with this number of"} ${name}`}
              onClick={() => onAmount(goal)}
              className={cn("group/zone absolute inset-y-0 rounded-sm text-left text-muted-foreground tabular-nums outline-ring transition-[left,right,color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] not-disabled:cursor-pointer hover:text-foreground focus-visible:outline-2 disabled:text-foreground motion-reduce:transition-none")}
              style={{ left: start(index), right: end(index) }}
            >
              <span className={cn("absolute inset-x-px top-0 h-2.5 rounded-[3px] transition-opacity duration-300 motion-reduce:transition-none", bar)} />
              {/* A name that has no room in its part wraps out of sight, and so does the number after it. In a narrow place no number has room for sure, so none is shown. */}
              <span className="absolute inset-x-0 top-3.5 flex h-6 flex-wrap items-center gap-x-1.5 overflow-hidden">
                <span className="h-6 w-0" />
                <span className="-ml-1.5 leading-6 font-medium underline-offset-4 group-hover/zone:not-group-disabled/zone:underline">{planName}</span>
                {index > 0 && <span className="leading-6 text-muted-foreground @max-xl:hidden">from {count(from)}</span>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
