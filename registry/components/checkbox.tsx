"use client";

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { Fieldset } from "@base-ui/react/fieldset";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

const draw = "transition-[stroke-dashoffset] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] [stroke-dasharray:1] in-data-starting-style:[stroke-dashoffset:1] motion-reduce:transition-none";

type WithClassName<Props> = Omit<Props, "className"> & { className?: string };

export function Checkbox({ className, checked: controlled, defaultChecked = false, onCheckedChange, inputRef, ...props }: WithClassName<BaseCheckbox.Root.Props>) {
  const [checked, setChecked, input] = useFormValue(controlled, defaultChecked, inputRef);
  return (
    <BaseCheckbox.Root
      data-slot="checkbox"
      inputRef={input}
      checked={checked}
      onCheckedChange={(next, details) => {
        onCheckedChange?.(next, details);
        if (!details.isCanceled) setChecked(next);
      }}
      className={cn(
        // Fixed corners, so a theme with large rounding cannot make it look like a radio button.
        "group relative inline-grid size-4.5 shrink-0 cursor-pointer place-items-center rounded-[min(6px,calc(var(--radius)*0.4))] border border-muted-foreground/70 bg-background transition-[color,background-color,border-color,scale] duration-150 active:not-data-disabled:scale-92 motion-reduce:transition-none motion-reduce:active:not-data-disabled:scale-100 not-data-disabled:hover:border-muted-foreground",
        "data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground",
        // Makes the area you can press larger than the box itself.
        "after:absolute after:-inset-2",
        "outline-ring focus-visible:outline-2 focus-visible:outline-offset-2",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-invalid:border-destructive data-invalid:outline-destructive",
        className,
      )}
      {...props}
    >
      <BaseCheckbox.Indicator>
        <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {/* The sign draws itself. A box that is chosen from the start has it at once. */}
          <path className={cn(draw, "group-data-indeterminate:hidden")} pathLength={1} d="m4 12 5 5L20 6" />
          <path className={cn(draw, "hidden group-data-indeterminate:block")} pathLength={1} d="M5 12h14" />
        </svg>
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  );
}

export function CheckboxGroup({ className, children, value: controlled, defaultValue = [], onValueChange, ref, ...props }: WithClassName<BaseCheckboxGroup.Props>) {
  const [value, setValue, root] = useFormValue(controlled, defaultValue, ref);
  return (
    <Fieldset.Root
      data-slot="checkbox-group"
      className={cn("flex flex-col items-start gap-3", className)}
      render={
        <BaseCheckboxGroup
          ref={root}
          value={value}
          onValueChange={(next, details) => {
            onValueChange?.(next, details);
            if (!details.isCanceled) setValue(next);
          }}
          {...props}
        />
      }
    >
      {children}
    </Fieldset.Root>
  );
}

export function CheckboxGroupLabel({ className, ...props }: WithClassName<Fieldset.Legend.Props>) {
  return (
    <Fieldset.Legend
      data-slot="checkbox-group-label"
      className={cn("text-sm leading-none font-medium data-disabled:opacity-50", className)}
      {...props}
    />
  );
}
