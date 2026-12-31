import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

// Base UI adds invisible spans next to an open menu's button. The rules below skip them,
// so a button keeps its outer corners while its menu is open.
const joined = {
  horizontal: [
    "flex-row",
    "[&>:not(span)~:not(span)]:rounded-s-none [&>:not(span):has(~:not(span))]:rounded-e-none",
    // Two borders become one line. Filled buttons get a line in the color of their text, so it shows on any background.
    "[&>.border~.border]:-ms-px [&>:not(span)~:not(.border,span)]:before:inset-y-0 [&>:not(span)~:not(.border,span)]:before:start-0 [&>:not(span)~:not(.border,span)]:before:w-px",
  ],
  vertical: [
    "flex-col",
    "[&>:not(span)~:not(span)]:rounded-t-none [&>:not(span):has(~:not(span))]:rounded-b-none",
    "[&>.border~.border]:-mt-px [&>:not(span)~:not(.border,span)]:before:inset-x-0 [&>:not(span)~:not(.border,span)]:before:top-0 [&>:not(span)~:not(.border,span)]:before:h-px",
  ],
};

export interface ButtonGroupProps extends ComponentProps<"div"> {
  orientation?: "horizontal" | "vertical";
}

/** Joins related buttons. Give it an aria-label that names the group. */
export function ButtonGroup({ orientation = "horizontal", className, ...props }: ButtonGroupProps) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(
        "inline-flex w-fit max-w-full items-stretch",
        joined[orientation],
        "[&>*]:relative [&>*]:focus-visible:z-10 [&>:not(span)~:not(.border,span)]:before:absolute [&>:not(span)~:not(.border,span)]:before:bg-current/25",
        // A single part that shrinks would tear away from its neighbors, so a press dims it instead.
        "[&>*]:active:scale-100! [&>button:not([data-disabled])]:active:opacity-80",
        className,
      )}
      {...props}
    />
  );
}
