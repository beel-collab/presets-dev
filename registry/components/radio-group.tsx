"use client";

import { Fieldset } from "@base-ui/react/fieldset";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

type WithClassName<Props> = Omit<Props, "className"> & { className?: string };

export function RadioGroup<Value>({ className, children, value: controlled, defaultValue, onValueChange, ref, ...props }: WithClassName<BaseRadioGroup.Props<Value>>) {
  const [value, setValue, root] = useFormValue<Value | undefined, HTMLDivElement>(controlled, defaultValue, ref);
  return (
    <Fieldset.Root
      data-slot="radio-group"
      className={cn("flex flex-col items-start gap-3", className)}
      render={
        <BaseRadioGroup<Value>
          ref={root}
          value={value ?? (null as Value)}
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

export function RadioGroupLabel({ className, ...props }: WithClassName<Fieldset.Legend.Props>) {
  return (
    <Fieldset.Legend
      data-slot="radio-group-label"
      className={cn("text-sm leading-none font-medium data-disabled:opacity-50", className)}
      {...props}
    />
  );
}

export function Radio<Value>({ className, ...props }: WithClassName<BaseRadio.Root.Props<Value>>) {
  return (
    <BaseRadio.Root
      data-slot="radio"
      className={cn(
        "relative inline-grid size-4.5 shrink-0 cursor-pointer place-items-center rounded-full border border-muted-foreground/70 bg-background transition-colors not-data-disabled:hover:border-muted-foreground",
        "data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground",
        // Makes the area you can press larger than the circle itself.
        "after:absolute after:-inset-2",
        "outline-ring focus-visible:outline-2 focus-visible:outline-offset-2",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-invalid:border-destructive data-invalid:outline-destructive",
        className,
      )}
      {...props}
    >
      <BaseRadio.Indicator className="size-2 rounded-full bg-current" />
    </BaseRadio.Root>
  );
}
