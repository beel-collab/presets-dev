"use client";

import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export interface NumberFieldProps extends Omit<BaseNumberField.Root.Props, "className" | "children"> {
  className?: string;
  placeholder?: string;
}

const button = cn(
  "grid w-9 shrink-0 cursor-pointer place-items-center text-muted-foreground transition-colors select-none",
  "hover:not-data-disabled:bg-accent hover:not-data-disabled:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50",
);

export function NumberField({ className, placeholder, "aria-label": ariaLabel, value: controlled, defaultValue, onValueChange, ref, ...props }: NumberFieldProps) {
  const [value, setValue, root] = useFormValue<number | null, HTMLDivElement>(controlled, defaultValue ?? null, ref);
  return (
    <BaseNumberField.Root
      ref={root}
      data-slot="number-field"
      value={value}
      onValueChange={(next, details) => {
        onValueChange?.(next, details);
        if (!details.isCanceled) setValue(next);
      }}
      className={cn("w-full", className)}
      {...props}
    >
      <BaseNumberField.Group
        className={cn(
          "flex h-(--control) [--control:2rem] pointer-coarse:[--control:2.25rem] w-full overflow-hidden rounded-md border border-input bg-background transition-colors",
          "outline-ring not-data-disabled:hover:border-ring/30 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-1",
          "has-aria-invalid:border-destructive has-aria-invalid:outline-destructive",
        )}
      >
        <BaseNumberField.Decrement className={cn(button, "border-r")}>
          <Icon path="M5 12h14" />
        </BaseNumberField.Decrement>
        <BaseNumberField.Input
          aria-label={ariaLabel}
          placeholder={placeholder}
          // 16px text on phones stops iOS from zooming in when the input is focused.
          className="w-full min-w-0 bg-transparent px-2 text-center text-base tabular-nums outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
        />
        <BaseNumberField.Increment className={cn(button, "border-l")}>
          <Icon path="M12 5v14M5 12h14" />
        </BaseNumberField.Increment>
      </BaseNumberField.Group>
    </BaseNumberField.Root>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
