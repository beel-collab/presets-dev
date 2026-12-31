"use client";

import { NumberField } from "@base-ui/react/number-field";
import { cn } from "@/lib/utils";

export interface NumberInputProps {
  value: number | null;
  onValueChange: (value: number | null) => void;
  "aria-label": string;
  locale: string;
  max?: number;
  className?: string;
}

/** A small box for a number with up to two places after the point, such as 1.5 hours or 8.25 percent. */
export function NumberInput({ value, onValueChange, locale, max = 1_000_000, className, ...props }: NumberInputProps) {
  return (
    <NumberField.Root value={value} onValueChange={onValueChange} min={0} max={max} step="any" locale={locale} format={{ maximumFractionDigits: 2 }} className="contents">
      <NumberField.Input
        {...props}
        inputMode="decimal"
        className={cn(
          // 16px text on phones stops iOS from zooming in when the input is focused.
          "h-8 pointer-coarse:h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-2 text-right text-base text-foreground tabular-nums outline-ring transition-colors focus-visible:outline-2 focus-visible:-outline-offset-1 sm:text-sm",
          "aria-invalid:border-destructive aria-invalid:outline-destructive",
          className,
        )}
      />
    </NumberField.Root>
  );
}
