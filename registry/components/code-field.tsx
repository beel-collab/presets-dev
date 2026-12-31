"use client";

import { OTPField } from "@base-ui/react/otp-field";
import { useId } from "react";
import { cn } from "@/lib/utils";

export interface CodeFieldProps extends Omit<OTPField.Root.Props, "className" | "children" | "length"> {
  className?: string;
  /** How many characters the code has. */
  length?: number;
}

/** One box per character. Pasting or autofilling the whole code fills every box. */
export function CodeField({ className, length = 6, "aria-label": ariaLabel, id, ...props }: CodeFieldProps) {
  const labelledId = useId();
  // The first box needs a real label. Inside a Field, that is the FieldLabel.
  const inputId = id ?? (ariaLabel ? labelledId : undefined);

  return (
    <OTPField.Root
      data-slot="code-field"
      id={inputId}
      length={length}
      className={cn("relative flex w-full gap-2", className)}
      {...props}
    >
      {ariaLabel && (
        <label htmlFor={inputId} className="sr-only">
          {ariaLabel}
        </label>
      )}
      {Array.from({ length }, (_, index) => (
        <OTPField.Input
          key={index}
          render={(inputProps, state) => <input {...inputProps} aria-invalid={state.valid === false || undefined} />}
          aria-label={index === 0 ? undefined : `Character ${index + 1} of ${length}`}
          className={cn(
            "h-12 w-full min-w-0 rounded-md border border-input bg-background text-center text-xl font-semibold tabular-nums transition-colors motion-reduce:transition-none",
            // A full box has a fill, and the box that comes next has a dark edge. So people see how far they are.
            "not-aria-invalid:data-filled:border-transparent not-aria-invalid:data-filled:bg-chosen/60 not-aria-invalid:data-filled:text-chosen-ink not-aria-invalid:not-data-filled:enabled:[[data-filled]+&]:border-ring",
            "outline-ring focus-visible:outline-2 focus-visible:-outline-offset-1",
            "disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:outline-destructive",
          )}
        />
      ))}
    </OTPField.Root>
  );
}
