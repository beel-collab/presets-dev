"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export interface ToggleGroupProps<Value extends string = string> extends Omit<BaseToggleGroup.Props<Value>, "className"> {
  /** One toggle always stays on. Without it, people can turn all of them off. */
  required?: boolean;
  /** The form field name. The form gets one entry for each toggle that is on. */
  name?: string;
  className?: string;
}

export function ToggleGroup<Value extends string = string>({
  value: controlled,
  defaultValue = [],
  onValueChange,
  required,
  name,
  disabled,
  className,
  children,
  ref,
  ...props
}: ToggleGroupProps<Value>) {
  const [value, setInner, root] = useFormValue<readonly Value[], HTMLDivElement>(controlled, defaultValue, ref);

  return (
    <BaseToggleGroup<Value>
      ref={root}
      data-slot="toggle-group"
      value={value}
      onValueChange={(next, details) => {
        if (required && next.length === 0) return details.cancel();
        onValueChange?.(next, details);
        if (!details.isCanceled) setInner(next);
      }}
      disabled={disabled}
      className={cn(
        "flex h-(--control) [--control:2rem] pointer-coarse:[--control:2.25rem] w-fit max-w-full overflow-x-auto gap-0.5 rounded-(--radius-button) bg-secondary p-0.5 data-disabled:opacity-50",
        "data-[orientation=vertical]:h-auto data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    >
      {children}
      {name && !disabled && value.map((one) => <input key={one} type="hidden" name={name} value={one} />)}
    </BaseToggleGroup>
  );
}

export interface ToggleGroupItemProps extends Omit<Toggle.Props<string>, "className"> {
  value: string;
  className?: string;
}

export function ToggleGroupItem({ className, ...props }: ToggleGroupItemProps) {
  return (
    <Toggle
      data-slot="toggle-group-item"
      className={cn(
        "group inline-flex min-h-7 min-w-7 pointer-coarse:min-h-8 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-(--radius-button) px-2 text-sm font-medium whitespace-nowrap text-muted-foreground select-none",
        "transition-colors not-data-disabled:not-data-pressed:hover:text-foreground data-pressed:bg-background data-pressed:text-foreground dark:data-pressed:bg-input motion-reduce:transition-none",
        "outline-ring focus-visible:relative focus-visible:outline-2 focus-visible:-outline-offset-2 data-disabled:cursor-not-allowed data-disabled:opacity-50 in-data-disabled:data-disabled:opacity-100",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:transition-transform [&_svg]:duration-150 active:[&_svg]:scale-85 motion-reduce:[&_svg]:transition-none [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}
