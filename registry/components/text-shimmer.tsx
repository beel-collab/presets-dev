import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export interface TextShimmerProps extends ComponentProps<"span"> {
  /** Turn it off when the work is done. The light goes and the words stay. */
  active?: boolean;
  /** Seconds between two passes of the light. By default longer text gets more time. */
  duration?: number;
}

export function TextShimmer({ active = true, duration, className, style, children, ...props }: TextShimmerProps) {
  const seconds = duration ?? 1.8 + (typeof children === "string" ? Math.min(children.length, 80) * 0.02 : 0.6);
  return (
    <span
      data-slot="text-shimmer"
      data-active={active || undefined}
      className={cn(
        "text-muted-foreground",
        // The words keep their own color. The light is a wide band of the main color behind see-through letters.
        "data-active:[--rest:color-mix(in_oklab,currentColor_85%,transparent)] data-active:bg-[linear-gradient(100deg,var(--rest)_calc(50%-5em),var(--primary)_calc(50%-1.5em),var(--primary)_calc(50%+1.5em),var(--rest)_calc(50%+5em))]",
        "data-active:bg-clip-text data-active:[background-position:50%_0] data-active:[background-size:calc(200%+10em)_100%] data-active:bg-no-repeat data-active:[-webkit-text-fill-color:transparent] data-active:box-decoration-clone",
        "motion-safe:data-active:[animation:text-shimmer_var(--shimmer)_linear_infinite] rtl:[animation-direction:reverse]",
        "motion-reduce:data-active:[-webkit-text-fill-color:currentColor] motion-reduce:data-active:bg-none",
        // High contrast modes drop backgrounds, and the letters with them.
        "forced-colors:data-active:[-webkit-text-fill-color:CanvasText]",
        className,
      )}
      style={{ "--shimmer": `${seconds}s`, ...style } as TextShimmerProps["style"]}
      {...props}
    >
      <style href="text-shimmer" precedence="default">
        {"@keyframes text-shimmer { from { background-position: 100% 0 } 92%, to { background-position: 0 0 } }"}
      </style>
      {children}
    </span>
  );
}
