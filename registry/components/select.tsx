"use client";

import { Select as BaseSelect } from "@base-ui/react/select";
import type { ReactNode } from "react";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

type WithClassName<Props> = Omit<Props, "className"> & { className?: string };

export function Select<Value, Multiple extends boolean | undefined = false>({ value: controlled, defaultValue, onValueChange, inputRef, ...props }: BaseSelect.Root.Props<Value, Multiple>) {
  type Chosen = typeof controlled;
  const [value, setValue, input] = useFormValue<Chosen, HTMLInputElement>(controlled, defaultValue ?? ((props.multiple ? [] : null) as Chosen), inputRef);
  return (
    <BaseSelect.Root<Value, Multiple>
      inputRef={input}
      value={value}
      onValueChange={(next, details) => {
        onValueChange?.(next, details);
        if (!details.isCanceled) setValue(next as Chosen);
      }}
      {...props}
    />
  );
}
export const SelectGroup = BaseSelect.Group;

export function SelectValue({ className, ...props }: WithClassName<BaseSelect.Value.Props>) {
  return (
    <BaseSelect.Value
      data-slot="select-value"
      className={cn("truncate data-placeholder:text-muted-foreground", className)}
      {...props}
    />
  );
}

export function SelectTrigger({ className, children, ...props }: WithClassName<BaseSelect.Trigger.Props>) {
  return (
    <BaseSelect.Trigger
      data-slot="select-trigger"
      className={cn(
        "flex h-(--control) [--control:2rem] pointer-coarse:[--control:2.25rem] w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-md border border-input bg-background px-2.5 text-left text-base transition-colors select-none sm:text-sm",
        "outline-ring hover:not-data-disabled:border-ring/30 data-popup-open:border-ring/30 focus-visible:outline-2 focus-visible:-outline-offset-1",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:border-destructive aria-invalid:outline-destructive",
        className,
      )}
      {...props}
    >
      {children}
      <BaseSelect.Icon className="shrink-0 text-muted-foreground">
        <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </BaseSelect.Icon>
    </BaseSelect.Trigger>
  );
}

export function SelectContent({ className, children, ...props }: WithClassName<BaseSelect.Popup.Props>) {
  return (
    <BaseSelect.Portal>
      <BaseSelect.Positioner sideOffset={4} alignItemWithTrigger={false} className="z-50 outline-hidden">
        <BaseSelect.Popup
          data-slot="select-content"
          className={cn(
            "max-h-[min(20rem,var(--available-height))] max-w-(--available-width) min-w-(--anchor-width) origin-(--transform-origin) overflow-y-auto rounded-lg border border-transparent bg-popover shadow-(--shadow-popup) p-1 text-popover-foreground outline-hidden",
            // Long descriptions wrap, so the list stays as wide as the box.
            "has-data-described:max-w-[min(var(--available-width),max(var(--anchor-width),18rem))]",
            "transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-[0.95] data-starting-style:opacity-0 motion-reduce:transition-none",
            className,
          )}
          {...props}
        >
          {children}
        </BaseSelect.Popup>
      </BaseSelect.Positioner>
    </BaseSelect.Portal>
  );
}

export interface SelectItemProps extends WithClassName<BaseSelect.Item.Props> {
  /** A small icon before the name. */
  icon?: ReactNode;
  /** One short line under the name that says what the choice means. */
  description?: ReactNode;
}

export function SelectItem({ className, children, icon, description, ...props }: SelectItemProps) {
  return (
    <BaseSelect.Item
      data-slot="select-item"
      data-described={description ? "" : undefined}
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-md px-2.5 py-1.5 text-base pointer-coarse:min-h-11 outline-hidden select-none sm:text-sm",
        description && "py-2",
        "data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {icon && (
        <span aria-hidden="true" className={cn("text-muted-foreground [&_svg]:size-4.5", description && "mt-0.5 self-start")}>
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <BaseSelect.ItemText className={description ? "block font-medium" : undefined}>{children}</BaseSelect.ItemText>
        {description && <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{description}</span>}
      </span>
      <BaseSelect.ItemIndicator className="shrink-0">
        <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </BaseSelect.ItemIndicator>
    </BaseSelect.Item>
  );
}

export function SelectGroupLabel({ className, ...props }: WithClassName<BaseSelect.GroupLabel.Props>) {
  return (
    <BaseSelect.GroupLabel
      data-slot="select-group-label"
      className={cn("px-2.5 py-1.5 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}
