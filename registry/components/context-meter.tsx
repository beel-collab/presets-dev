"use client";

import { type ComponentProps, type ReactNode, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/presets/popover";
import { cn } from "@/lib/utils";

export interface ContextPart {
  /** What takes the room, such as "Files". */
  name: string;
  /** How many tokens it takes. */
  value: number;
}

export interface ContextMeterProps extends Omit<ComponentProps<"div">, "children"> {
  /** How many tokens the model can keep in mind. */
  limit: number;
  /** What fills it, in a fixed order. Six at most stay easy to tell apart. */
  parts: ContextPart[];
  label?: string;
  /** A bar, or a grid of 200 squares that people can watch fill up. */
  view?: "bar" | "grid";
  /** From this share on it counts as nearly full, and shows the warning and the children. */
  warnAt?: number;
  warning?: ReactNode;
  locale?: string;
  /** What people can do about it, such as a button that shortens the chat. Shows when it is nearly full. */
  children?: ReactNode;
}

const fills = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5", "bg-chart-6"];

// Shades of one color, so many squares next to each other stay calm.
const shades = [
  "bg-[color-mix(in_oklab,var(--chart-1)_55%,var(--foreground))]",
  "bg-chart-1",
  "bg-[color-mix(in_oklab,var(--chart-1)_74%,var(--card))]",
  "bg-[color-mix(in_oklab,var(--chart-1)_52%,var(--card))]",
  "bg-[color-mix(in_oklab,var(--chart-1)_36%,var(--card))]",
  "bg-[color-mix(in_oklab,var(--chart-1)_78%,var(--foreground))]",
];
const squares = 200;

/** Which part each square belongs to. A part with something in it gets at least one. */
function fillSquares(parts: ContextPart[], size: number) {
  const cells: number[] = [];
  let sum = 0;
  parts.forEach(({ value }, index) => {
    if (value <= 0) return;
    sum += value;
    const end = Math.max(Math.round((sum / size) * squares), cells.length + 1);
    while (cells.length < end) cells.push(index);
  });
  return Array.from({ length: squares }, (_, at) => cells[at]);
}

function measure(parts: ContextPart[], limit: number) {
  const used = parts.reduce((sum, { value }) => sum + Math.max(value, 0), 0);
  // It never says 100% too early, or 0% when something is in it.
  const share = limit > 0 ? used / limit : 0;
  return { used, share, percent: share >= 1 ? 100 : used > 0 ? Math.max(Math.floor(share * 100), 1) : 0 };
}

export function ContextMeter({
  limit,
  parts,
  label = "Memory",
  view = "bar",
  warnAt = 0.8,
  warning,
  locale = "en-US",
  className,
  children,
  ref,
  ...props
}: ContextMeterProps) {
  const [active, setActive] = useState<string>();
  const { used, share, percent } = measure(parts, limit);
  const short = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format;
  const long = new Intl.NumberFormat(locale).format;
  const nearlyFull = share >= warnAt;

  // The button that made room goes away. If it had the focus, the meter takes it.
  const root = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  const hadFocus = useRef(false);
  useEffect(() => {
    if (!nearlyFull && hadFocus.current) root.current?.focus();
  }, [nearlyFull]);

  // Too much still has to fit in the bar, and the smallest part has to be visible.
  const size = Math.max(limit, used, 1);
  const widths = parts.map(({ value }) => (value > 0 ? Math.max((value / size) * 100, 1) : 0));
  const scale = Math.min(1, 100 / Math.max(widths.reduce((sum, width) => sum + width, 0), 1));
  const cells = view === "grid" ? fillSquares(parts, size) : [];
  const looks = view === "grid" ? shades : fills;
  // New squares come in one after the other, from where it ended before.
  const filled = cells.filter((cell) => cell !== undefined).length;
  const [last, setLast] = useState({ now: filled, before: filled });
  if (last.now !== filled) setLast({ now: filled, before: last.now });
  const starts = widths.map((_, index) => widths.slice(0, index).reduce((sum, width) => sum + width, 0) * scale);

  return (
    <div ref={root} data-slot="context-meter" tabIndex={-1} className={cn("@container w-full rounded-sm text-sm outline-ring focus-visible:outline-2", className)} {...props}>
      <div className="flex items-baseline justify-between gap-4">
        <p className="min-w-0 truncate">
          <span className="font-semibold">{label}</span>
          <span className="ml-2 text-muted-foreground tabular-nums">
            {short(used)} of {short(limit)} tokens
          </span>
        </p>
        <p className={cn("shrink-0 font-medium tabular-nums", nearlyFull && "rounded-full px-2", nearlyFull && (share >= 1 ? "bg-red-soft text-red-ink" : "bg-yellow-soft text-yellow-ink"))}>{new Intl.NumberFormat(locale, { style: "percent" }).format(percent / 100)}</p>
      </div>

      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${long(used)} of ${long(limit)} tokens, ${percent}%`}
        className={view === "grid" ? "mt-3.5 grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[3px] @sm:grid-cols-[repeat(25,minmax(0,1fr))]" : "relative mt-3 h-2.5 overflow-hidden rounded-full bg-secondary"}
      >
        {cells.map((cell, at) => {
          const away = last.now > last.before ? at - last.before : last.before - at;
          return (
            <span key={at} aria-hidden="true" onPointerEnter={() => setActive(parts[cell]?.name)} onPointerLeave={() => setActive(undefined)} className="aspect-square rounded-[3px] bg-secondary">
              <span
                className={cn(
                  "block size-full rounded-[3px] transition-[opacity,scale,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                  cell === undefined ? "scale-50 opacity-0" : looks[cell % looks.length],
                  active && cell !== undefined && active !== parts[cell].name && "opacity-30",
                )}
                style={{ transitionDelay: active === undefined && away > 0 ? `${Math.min(away * 8, 400)}ms` : undefined }}
              />
            </span>
          );
        })}
        {view === "bar" && parts.map(({ name }, index) => (
          <span
            key={name}
            onPointerEnter={() => setActive(name)}
            onPointerLeave={() => setActive(undefined)}
            className={cn(
              "absolute inset-0 transition-[clip-path,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
              fills[index % fills.length],
              active && active !== name && "opacity-40",
            )}
            style={{
              clipPath: `inset(0 calc(${100 - starts[index] - widths[index] * scale}% + ${widths[index] ? 2 : 0}px) 0 ${starts[index]}%)`,
            }}
          />
        ))}
      </div>

      <ul className={cn("mt-3 -mb-1", view === "grid" && "grid gap-x-8 @sm:grid-cols-2")}>
        {parts.map(({ name, value }, index) => (
          <li
            key={name}
            onPointerEnter={() => setActive(name)}
            onPointerLeave={() => setActive(undefined)}
            className={cn("flex items-center gap-2.5 py-1 transition-colors", active === name ? "text-foreground" : "text-muted-foreground")}
          >
            <span aria-hidden="true" className={cn("size-2.5 shrink-0 rounded-[3px]", looks[index % looks.length])} />
            <span className="min-w-0 flex-1 truncate">{name}</span>
            <span className="shrink-0 tabular-nums">{short(value)}</span>
          </li>
        ))}
      </ul>

      <div
        inert={!nearlyFull}
        onFocus={() => (hadFocus.current = true)}
        onBlur={() => (hadFocus.current = false)}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
          nearlyFull ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className={cn("min-h-0", !nearlyFull && "overflow-hidden")}>
          <div className={cn("mt-4 rounded-lg p-3 [--secondary:color-mix(in_oklab,currentColor_14%,transparent)]", share >= 1 ? "bg-red-soft text-red-ink" : "bg-yellow-soft text-yellow-ink")}>
            <p role="status" className="text-pretty">
              {nearlyFull && (warning ?? (share >= 1 ? "It is full. The oldest messages are left out." : "It is nearly full. Soon the oldest messages are left out."))}
            </p>
            {children && <div className="mt-3 flex flex-wrap gap-2">{children}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

/** A small ring with the share. It opens the whole meter. Fits in the bar of a prompt field. */
export function ContextMeterButton({ className, ...props }: ContextMeterProps) {
  const { label = "Memory", warnAt = 0.8, parts, limit, locale = "en-US" } = props;
  const { share, percent } = measure(parts, limit);
  const nearlyFull = share >= warnAt;
  const written = new Intl.NumberFormat(locale, { style: "percent" }).format(percent / 100);
  return (
    <Popover>
      <PopoverTrigger
        data-slot="context-meter-button"
        aria-label={`${label}: ${written} full`}
        className={cn(
          "flex h-8 cursor-pointer items-center gap-2 rounded-(--radius-button) px-2 text-xs tabular-nums outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 data-popup-open:bg-accent data-popup-open:text-foreground",
          nearlyFull ? "font-medium text-foreground" : "text-muted-foreground",
          className,
        )}
      >
        <svg viewBox="0 0 20 20" className="size-4 -rotate-90" fill="none" strokeWidth={nearlyFull ? 4 : 3} aria-hidden="true">
          <circle cx="10" cy="10" r="7.5" stroke="currentColor" className="opacity-25" />
          <circle
            cx="10"
            cy="10"
            r="7.5"
            stroke="currentColor"
            pathLength="100"
            strokeDasharray="100 100"
            strokeDashoffset={100 - percent}
            className={cn(
              "transition-[stroke-dashoffset] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
              share >= 1 ? "text-destructive" : nearlyFull ? "text-yellow-ink" : "text-chart-1",
            )}
          />
        </svg>
        {written}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <PopoverTitle className="sr-only">{label}</PopoverTitle>
        <ContextMeter {...props} />
      </PopoverContent>
    </Popover>
  );
}
