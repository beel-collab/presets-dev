import { type ComponentProps, type ReactNode, useId } from "react";
import { cn } from "@/lib/utils";

const words = { online: "Online", away: "Away", busy: "Busy", offline: "Offline", working: "Working" };

export type Status = keyof typeof words;

const colors: Record<Status, string> = {
  online: "text-success",
  away: "text-warning",
  busy: "text-destructive",
  offline: "text-muted-foreground",
  working: "text-info",
};

const styles = `
@keyframes status-dot-turn { to { transform: rotate(360deg) } }
[data-slot=status-dot] mask * { transform-origin: 8px 8px; transition: transform 260ms cubic-bezier(0.16, 1, 0.3, 1); }
[data-slot=status-dot] [data-gap] { animation: status-dot-turn 1.6s linear infinite; }
@media (prefers-reduced-motion: reduce) {
  [data-slot=status-dot] mask * { transition: none; }
  [data-slot=status-dot] [data-gap] { animation: none; }
}
`;

export interface StatusDotProps extends Omit<ComponentProps<"span">, "children"> {
  status: Status;
  /** Other words than the name of the status, such as "Back at 2 PM". */
  label?: ReactNode;
  /** Shows only the dot. Screen readers still say the label. */
  hideLabel?: boolean;
}

/** One circle with a part taken away: a moon, a bar, a hole, or a gap that turns. Changing the status moves those parts. */
export function StatusDot({ status, label, hideLabel = false, className, ...props }: StatusDotProps) {
  const mask = useId();
  const hollow = status === "offline" || status === "working";
  return (
    <span data-slot="status-dot" data-status={status} className={cn("inline-flex max-w-full items-center gap-2 text-sm", className)} {...props}>
      <style href="presets-status-dot" precedence="default">
        {styles}
      </style>
      <svg viewBox="0 0 16 16" className={cn("size-3 shrink-0 transition-colors", colors[status])} aria-hidden="true">
        <mask id={mask}>
          <circle cx="8" cy="8" r="8" fill="white" />
          <circle cx="4" cy="4.5" r="6.5" style={{ transform: status === "away" ? "none" : "translate(-11px, -11px)" }} />
          <rect x="3.5" y="6.5" width="9" height="3" rx="1" style={{ transform: status === "busy" ? "none" : "scaleX(0)" }} />
          <circle cx="8" cy="8" r="5.5" style={{ transform: hollow ? "none" : "scale(0)" }} />
          {status === "working" && <path data-gap="" d="M8 8V-2h10V8z" />}
          <circle cx="8" cy="8" r="2.5" fill="white" style={{ transform: status === "working" ? "none" : "scale(0)" }} />
        </mask>
        <rect width="16" height="16" fill="currentColor" mask={`url(#${mask})`} />
      </svg>
      <span className={hideLabel ? "sr-only" : "min-w-0 truncate"}>{label ?? words[status]}</span>
    </span>
  );
}
