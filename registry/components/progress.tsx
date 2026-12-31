"use client";

import { Progress as BaseProgress } from "@base-ui/react/progress";
import { type ComponentProps, type ReactNode, useState } from "react";
import { cn } from "@/lib/utils";

const styles = `
@keyframes progress-glide { from { translate: -100% } to { translate: 260% } }
@keyframes progress-turn { to { rotate: 360deg } }
`;

export interface ProgressProps extends Omit<ComponentProps<"div">, "children"> {
  /** How much is done. Use null while you do not know how much there is. */
  value: number | null;
  max?: number;
  /** What is being done. Without it, pass aria-label. */
  label?: ReactNode;
  /** Text for the amount, such as "12 of 48 files". It is a percentage without it. */
  valueText?: string;
  /** One more line, such as the time that is left. */
  description?: ReactNode;
  /** Text that takes the place of the amount at the end. */
  done?: string;
  /** Why it stopped. The bar turns red and stays where it was. */
  error?: ReactNode;
  shape?: "bar" | "ring";
  /** Width of the ring in pixels. */
  size?: number;
  locale?: string;
}

export function Progress({
  value,
  max = 100,
  label,
  valueText,
  description,
  done = "Done",
  error,
  shape = "bar",
  size = 44,
  locale = "en-US",
  className,
  "aria-label": ariaLabel,
  ...props
}: ProgressProps) {
  const given = value === null || !Number.isFinite(value) || max <= 0 ? null : Math.min(Math.max(value / max, 0), 1);
  // A late answer or a growing total must not pull the bar back. Only 0 or null starts over.
  const [share, setShare] = useState(given);
  if (given !== share && (given === null || share === null || given === 0 || given > share)) setShare(given);

  const failed = Boolean(error);
  const complete = share === 1 && !failed;
  const [startedComplete] = useState(complete);
  const draws = !startedComplete;
  const amount = complete
    ? done
    : // Rounded down, so it never says 100% too early.
      (valueText ?? (share === null ? "" : new Intl.NumberFormat(locale, { style: "percent" }).format(Math.floor(share * 100) / 100)));
  const tone = failed ? "text-destructive" : complete ? "text-success" : "text-primary";
  const check = (
    <path
      d="M5.5 12 10 16.5 19 7"
      pathLength={1}
      strokeDasharray="1 2"
      className={cn(
        "transition-[stroke-dashoffset,opacity] motion-reduce:transition-none",
        complete ? "[stroke-dashoffset:0]" : "opacity-0 [stroke-dashoffset:1]",
        complete && draws && "delay-250 duration-300",
      )}
    />
  );
  const icon = "shrink-0 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round]";

  const text = (
    <>
      {label && <BaseProgress.Label className="min-w-0 truncate font-medium">{label}</BaseProgress.Label>}
      <span className={cn("flex shrink-0 items-center gap-1 text-muted-foreground tabular-nums", complete && "text-foreground")}>
        {shape === "bar" && complete && (
          <svg viewBox="0 0 24 24" className={cn(icon, "size-4 stroke-2 text-success", draws && "starting:**:[stroke-dashoffset:1]")} aria-hidden="true">
            {check}
          </svg>
        )}
        {amount}
      </span>
    </>
  );

  return (
    <div data-slot="progress" data-shape={shape} className={cn("min-w-0 text-sm", shape === "bar" ? "w-full" : "w-fit max-w-full", className)} {...props}>
      <style href="presets-progress" precedence="default">
        {styles}
      </style>
      <BaseProgress.Root
        value={share === null ? null : share * 100}
        aria-label={ariaLabel}
        getAriaValueText={() => amount || "Working"}
        className={shape === "ring" ? "flex items-center gap-3" : undefined}
      >
        {shape === "ring" ? (
          <>
            <Ring share={share} size={size} failed={failed} tone={tone}>
              <svg viewBox="0 0 24 24" className={cn(icon, "absolute inset-0 m-auto size-1/2 stroke-[2.5]")} aria-hidden="true">
                {check}
              </svg>
            </Ring>
            {(label || amount) && <div className="flex min-w-0 flex-col leading-5">{text}</div>}
          </>
        ) : (
          <>
            <div className="flex min-h-5 items-center justify-between gap-4 leading-5">{text}</div>
            <BaseProgress.Track className={cn("relative h-2 overflow-hidden rounded-full bg-secondary transition-colors duration-300", (label || amount) && "mt-2", tone)}>
              <span
                className={cn(
                  "absolute inset-y-0 left-0 w-2/5 animate-[progress-glide_1.8s_cubic-bezier(0.45,0,0.55,1)_infinite] rounded-full bg-current transition-opacity duration-300 motion-reduce:w-full motion-reduce:animate-pulse",
                  (share !== null || failed) && "opacity-0 [animation-play-state:paused]",
                )}
              />
              <BaseProgress.Indicator
                className="absolute inset-0 rounded-full bg-current transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                style={{ width: "100%", transform: `translateX(${((share ?? 0) - 1) * 100}%)` }}
              />
            </BaseProgress.Track>
          </>
        )}
      </BaseProgress.Root>
      {(error || description) && !complete && (
        <div className={cn("mt-2 text-xs text-pretty text-muted-foreground", failed && "text-destructive")}>{error || description}</div>
      )}
      <span role="status" className="sr-only">
        {complete && draws && (
          <>
            {label ?? ariaLabel}: {done}
          </>
        )}
        {error}
      </span>
    </div>
  );
}

function Ring({ share, size, failed, tone, children }: { share: number | null; size: number; failed: boolean; tone: string; children: ReactNode }) {
  const width = Math.max(size * 0.085, 2.5);
  const circle = { cx: size / 2, cy: size / 2, r: (size - width) / 2, strokeWidth: width, pathLength: 100, strokeLinecap: "round" as const };
  return (
    <BaseProgress.Track className={cn("relative shrink-0 transition-colors duration-300", tone)} style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="size-full -rotate-90 fill-none stroke-current" aria-hidden="true">
        <circle {...circle} className="stroke-secondary" />
        <circle
          {...circle}
          strokeDasharray="25 100"
          className={cn(
            "origin-center animate-[progress-turn_1.4s_linear_infinite] transition-opacity duration-300 motion-reduce:animate-pulse",
            (share !== null || failed) && "opacity-0 [animation-play-state:paused]",
          )}
        />
        <circle
          {...circle}
          strokeDasharray="100 200"
          strokeDashoffset={100 - (share ?? 0) * 100}
          className={cn(
            "transition-[stroke-dashoffset,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
            // The round end would leave a dot at zero.
            !share && "opacity-0",
          )}
        />
      </svg>
      {children}
    </BaseProgress.Track>
  );
}
