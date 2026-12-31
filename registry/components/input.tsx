"use client";

import { Input as BaseInput } from "@base-ui/react/input";
import type { MouseEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends Omit<BaseInput.Props, "className"> {
  className?: string;
  /** Text or an icon before the value, inside the box, such as "https://". */
  start?: ReactNode;
  /** Text, an icon or a small button after the value, such as "kg". */
  end?: ReactNode;
}

export function Input({ className, start, end, ...props }: InputProps) {
  if (!start && !end) return <BaseInput data-slot="input" className={cn(box, text, plain, className)} {...props} />;

  return (
    <div
      data-slot="input-box"
      onMouseDown={focusInput}
      className={cn(
        box,
        "flex cursor-text items-center gap-2 text-muted-foreground hover:not-has-disabled:border-ring/30 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-1",
        "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:bg-muted has-[input[aria-invalid=true]]:border-destructive has-[input[aria-invalid=true]]:outline-destructive",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
    >
      {start && <Side>{start}</Side>}
      <BaseInput
        data-slot="input"
        className={cn(
          text,
          "h-full w-0 min-w-0 flex-1 self-baseline bg-transparent text-foreground outline-none disabled:cursor-not-allowed disabled:text-muted-foreground",
          // Text before the value reads as one word with it. An icon keeps its space.
          typeof start === "string" && "-ms-2",
        )}
        {...props}
      />
      {end && <Side>{end}</Side>}
    </div>
  );
}

const box = "h-(--control) [--control:2rem] pointer-coarse:[--control:2.25rem] w-full min-w-0 rounded-md border border-input bg-background px-2.5 text-base outline-ring transition-colors sm:text-sm";
// 16px text on phones stops iOS from zooming in when the input is focused.
const text = "text-base placeholder:text-muted-foreground sm:text-sm";
const plain = cn(
  "hover:enabled:border-ring/30 focus-visible:outline-2 focus-visible:-outline-offset-1",
  "file:-ms-2 file:me-3 file:my-1 file:h-5.5 file:cursor-pointer file:rounded-sm file:border-0 file:bg-secondary file:px-2.5 file:text-xs file:font-medium",
  "disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:outline-destructive",
);

function Side({ children }: { children: ReactNode }) {
  return <span className={cn("flex shrink-0 items-center select-none", typeof children === "string" && "self-baseline")}>{children}</span>;
}

/** The whole box works like the input, except for a button inside it. */
function focusInput(event: MouseEvent<HTMLDivElement>) {
  if ((event.target as HTMLElement).closest("input, button, a")) return;
  event.preventDefault();
  const input = event.currentTarget.querySelector("input");
  input?.focus();
  // Typing goes on after the value. Some types, such as email, have no position and give null.
  if (input?.selectionStart != null) input.setSelectionRange(input.value.length, input.value.length);
}
