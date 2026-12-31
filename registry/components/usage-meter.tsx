"use client";

import { Meter } from "@base-ui/react/meter";
import { type ComponentProps, type ReactNode, useState } from "react";
import { cn } from "@/lib/utils";

export interface UsagePart {
  label: string;
  value: number;
}

export interface UsageMeterProps extends Omit<ComponentProps<"div">, "children"> {
  /** What is being used, such as "Storage". */
  label: string;
  /** What fills it, in the order you want. More than five are added up as "Other". */
  parts: UsagePart[];
  limit: number;
  /** From which share it says that it is almost full. */
  near?: number;
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  /** lg makes the used amount the largest thing, for a card or page that is about it. */
  size?: "default" | "lg";
  /** A button, such as the one to get more. */
  action?: ReactNode;
}

/** Shades of one color, from strong to pale. The gaps and the list tell the parts apart too. */
const looks = ["bg-chart-1", "bg-chart-1/75", "bg-chart-1/55", "bg-chart-1/40", "bg-chart-1/25"];

export function UsageMeter({ label, parts, limit, near = 0.8, format, locale = "en-US", size = "default", action, className, ...props }: UsageMeterProps) {
  const [active, setActive] = useState<number>();

  const safe = parts.map((part) => ({ ...part, value: Math.max(part.value || 0, 0) }));
  const rest = safe.slice(looks.length - 1);
  const shown =
    safe.length > looks.length ? [...safe.slice(0, looks.length - 1), { label: "Other", value: rest.reduce((sum, { value }) => sum + value, 0) }] : safe;

  // Rounded, so 0.1 + 0.2 is not over a limit of 0.3.
  const total = Number(safe.reduce((sum, { value }) => sum + value, 0).toPrecision(12));
  const over = total > limit;
  const scale = Math.max(total, limit) || 1;
  const write = new Intl.NumberFormat(locale, { maximumFractionDigits: 1, ...format }).format;
  const amount = `${write(total)} of ${write(limit)}`;
  const isNear = !over && total >= limit * near;
  const words = over ? `${write(total - limit)} over the limit` : total === limit ? "Full" : isNear ? `Almost full, ${write(limit - total)} left` : `${write(limit - total)} left`;

  const large = size === "lg";

  return (
    <div data-slot="usage-meter" data-state={over ? "over" : isNear ? "near" : undefined} className={cn("w-full min-w-0 text-sm", className)} {...props}>
      <Meter.Root value={Math.min(total, limit)} max={limit || 1} getAriaValueText={() => `${amount} used. ${words}.`}>
        <div className={cn("flex gap-x-4", large ? "flex-col gap-y-2" : "flex-wrap items-baseline justify-between")}>
          <Meter.Label className="font-semibold">{label}</Meter.Label>
          <span className={cn("text-muted-foreground tabular-nums", large && "text-base")}>
            <span className={cn("text-foreground", large ? "me-1 text-3xl leading-none font-semibold tracking-tight" : "font-medium")}>{write(total)}</span> of {write(limit)}
          </span>
        </div>
        <Meter.Track className={cn("relative flex gap-0.5", large ? "mt-4 h-4" : "mt-3 h-2.5")} onPointerLeave={() => setActive(undefined)}>
          {shown.map((part, index) => (
            <span
              key={part.label}
              onPointerEnter={() => setActive(index)}
              className={cn(
                "h-full rounded-[3px] transition-[flex-grow,opacity] first:rounded-l-full last:rounded-r-full duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                // A small part is still a visible one. An empty one leaves no gap.
                part.value > 0 ? "min-w-1" : "-mr-0.5 opacity-0",
                looks[index],
                active !== undefined && active !== index && "opacity-30",
              )}
              style={{ flex: `${(part.value / scale) * 100} 1 0px` }}
            />
          ))}
          {total < limit && (
            <span
              className="h-full rounded-[3px] rounded-r-full bg-secondary transition-[flex-grow] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
              style={{ flex: `${((limit - total) / scale) * 100} 1 0px` }}
            />
          )}
          {over && (
            <span className="pointer-events-none absolute -inset-y-1.5 right-0 border-l-2 border-foreground" style={{ left: `${(limit / scale) * 100}%` }}>
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-destructive" />
            </span>
          )}
        </Meter.Track>
      </Meter.Root>

      <div className={cn("flex min-h-5 flex-wrap items-center justify-between gap-x-4 gap-y-3", large ? "mt-3.5" : "mt-2.5")}>
        <p className={cn(
            "flex items-center gap-1.5 text-muted-foreground tabular-nums",
            (isNear || over) && "rounded-full py-0.5 pr-2.5 pl-2 font-medium",
            isNear && "bg-yellow-soft text-yellow-ink",
            over && "bg-red-soft text-red-ink",
          )}>
          {(isNear || over) && (
            <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={over ? "M8.2 2.8h7.6l5.4 5.4v7.6l-5.4 5.4H8.2l-5.4-5.4V8.2zM12 7.5v5M12 16h.01" : "M12 4 2.8 19.5h18.4zM12 10v4M12 17h.01"} />
            </svg>
          )}
          {words}
        </p>
        {action}
      </div>

      {shown.length > 1 && (
        <ul className={cn("divide-y border-t", large ? "mt-5" : "mt-4")} onPointerLeave={() => setActive(undefined)}>
          {shown.map((part, index) => (
            <li
              key={part.label}
              onPointerEnter={() => setActive(index)}
              className={cn("flex items-center gap-3 transition-opacity duration-200 last:pb-0 motion-reduce:transition-none", large ? "py-2.5" : "py-2", active !== undefined && active !== index && "opacity-50")}
            >
              <span aria-hidden="true" className={cn("size-2.5 shrink-0 rounded-[3px]", looks[index])} />
              <span className="min-w-0 flex-1 truncate">{part.label}</span>
              <span className={cn("tabular-nums", large ? "font-medium" : "text-muted-foreground")}>{write(part.value)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
