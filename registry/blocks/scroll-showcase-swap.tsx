import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface StepSwapProps {
  step: number;
  /** Moves further, for a large part of the picture. */
  far?: boolean;
  className?: string;
  /** One for each step, in the same order. */
  children: ReactNode[];
}

/** Shows one of its children, the one for this step. The others wait above or below, so scrolling back looks like going back. */
export function StepSwap({ step, far = false, className, children }: StepSwapProps) {
  return (
    <div className={cn("grid", className)}>
      {children.map((child, index) => (
        <div
          key={index}
          className={cn(
            "min-h-0 min-w-0 [grid-area:1/1] transition-[opacity,translate,visibility] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
            index !== step && "invisible opacity-0 duration-150",
            index < step && (far ? "-translate-y-6" : "-translate-y-1.5"),
            index > step && (far ? "translate-y-6" : "translate-y-1.5"),
          )}
        >
          {child}
        </div>
      ))}
    </div>
  );
}
