"use client";

import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export interface SwitchProps extends Omit<BaseSwitch.Root.Props, "className"> {
  className?: string;
}

export function Switch({ className, checked: controlled, defaultChecked = false, onCheckedChange, inputRef, ...props }: SwitchProps) {
  const [checked, setChecked, input] = useFormValue(controlled, defaultChecked, inputRef);
  return (
    <BaseSwitch.Root
      data-slot="switch"
      inputRef={input}
      checked={checked}
      onCheckedChange={(next, details) => {
        onCheckedChange?.(next, details);
        if (!details.isCanceled) setChecked(next);
      }}
      className={cn(
        "group/switch relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full bg-input p-0.5 transition-colors duration-200 data-checked:bg-primary",
        // Makes the area you can press larger than the switch itself.
        "after:absolute after:-inset-2",
        "outline-ring focus-visible:outline-2 focus-visible:outline-offset-2",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-invalid:outline-destructive",
        className,
      )}
      {...props}
    >
      {/* The thumb gets a little wider while it is pressed, and swings into its place. */}
      <BaseSwitch.Thumb className="h-4 w-4 rounded-full bg-background shadow-xs transition-[translate,width,background-color] duration-280 ease-[cubic-bezier(0.34,1.3,0.64,1)] group-active/switch:not-group-data-disabled/switch:w-4.75 data-checked:translate-x-4 group-active/switch:not-group-data-disabled/switch:data-checked:translate-x-3.25 data-checked:bg-primary-foreground dark:bg-foreground dark:data-checked:bg-primary-foreground motion-reduce:transition-none" />
    </BaseSwitch.Root>
  );
}
