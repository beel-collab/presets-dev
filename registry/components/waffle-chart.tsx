"use client";

import type { ComponentProps, PointerEvent } from "react";
import { getShares, writeShare } from "@/components/presets/chart-math";
import { ChartTable, seriesLine, useScrub } from "@/components/presets/chart-parts";
import { cn } from "@/lib/utils";

export interface WaffleChartPart {
  label: string;
  value: number;
}

export interface WaffleChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "Spending in November". Screen readers say it. */
  label: string;
  /** The parts, in the order to draw them. Large to small reads best. Up to six. */
  data: WaffleChartPart[];
  /** The whole, when the parts do not fill it. What is left stays empty. */
  total?: number;
  /** The word for what is left, and for the whole. */
  names?: { rest: string; total: string };
  /** What one of the hundred looks like. Use a person when the parts are people. */
  shape?: "square" | "person";
  /** How many stand in one row. With 20 or 25 the chart is wide and low. */
  columns?: 10 | 20 | 25;
  /** How to write the amounts, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  /** Writes the amount beside the share. */
  amounts?: boolean;
  locale?: string;
}

const person = "M10 0a4.5 4.5 0 1 1 0 9a4.5 4.5 0 1 1 0-9M10 10.5c4.2 0 6.5 2.6 6.5 6.4V21c0 1.7-1.3 3-3 3h-7c-1.7 0-3-1.3-3-3v-4.1c0-3.8 2.3-6.4 6.5-6.4";

/** One of the hundred. A part without a number is what is left. */
function Piece({ part, shape, className }: { part?: number; shape: "square" | "person"; className?: string }) {
  const color = part === undefined ? "fill-input" : seriesLine(part).fill;
  return (
    <svg viewBox={shape === "person" ? "2 0 16 24" : "0 0 20 20"} className={cn("block", color, className)} aria-hidden="true">
      {shape === "person" ? <path d={person} /> : <rect width="20" height="20" rx="4" />}
    </svg>
  );
}

export function WaffleChart({ label, data, total, names = { rest: "Left", total: "Total" }, shape = "square", columns = 10, format, amounts = true, locale = "en-US", className, ...props }: WaffleChartProps) {
  const parts = data.filter(({ value }) => value > 0);
  const filled = parts.reduce((sum, { value }) => sum + value, 0);
  const rest = Math.max((total ?? 0) - filled, 0);
  const shares = getShares([...parts.map(({ value }) => value), rest]);
  const write = new Intl.NumberFormat(locale, format).format;
  const items = parts.map((part, index) => ({ ...part, amount: write(part.value), share: writeShare(shares[index], part.value, locale) }));
  // The number of the part each of the hundred belongs to. A part under half a percent has none, and still has its name in the list.
  const squares = shares.flatMap((share, index) => Array.from({ length: share }, () => index));

  const { active, setActive, slider } = useScrub({
    label,
    count: items.length,
    describe: (index) => (items[index] ? `${items[index].label}: ${items[index].share}${amounts ? `, ${items[index].amount}` : ""}` : ""),
    down: columns === 10,
  });

  if (items.length === 0) {
    return (
      <figure data-slot="waffle-chart" className={cn("grid h-60 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        No numbers yet
      </figure>
    );
  }

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const [x, y] = [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height];
    const part = squares[Math.min(Math.floor(y * (100 / columns)), 100 / columns - 1) * columns + Math.min(Math.floor(x * columns), columns - 1)];
    setActive(part < items.length ? part : undefined);
  }

  const wide = columns > 10;
  const fade = (index: number) => active !== undefined && active !== index;

  return (
    <figure data-slot="waffle-chart" className={cn("@container w-full text-sm", className)} {...props}>
      <div className={cn("flex flex-col gap-6", !wide && "items-center @md:flex-row @md:gap-10")}>
        <div
          {...slider}
          onPointerDown={point}
          onPointerMove={point}
          className={cn("grid w-full shrink-0 touch-pan-y rounded-sm outline-ring select-none focus-visible:outline-2 focus-visible:outline-offset-6", wide ? "gap-[3px] @md:gap-1.5" : "max-w-60 gap-1 @max-sm:max-w-none")}
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {squares.map((part, index) => (
            <Piece
              key={index}
              part={part < items.length ? part : undefined}
              shape={shape}
              className={cn("w-full transition-[fill,opacity] duration-200 motion-reduce:transition-none", fade(part) && "opacity-25")}
            />
          ))}
        </div>
        <div aria-hidden="true" className={cn("min-w-0", wide ? "flex flex-wrap gap-x-8 gap-y-3" : "w-full @md:flex-1")}>
          {[...items, ...(rest > 0 ? [{ label: names.rest, amount: write(rest), share: writeShare(shares[items.length], rest, locale) }] : [])].map(({ label: name, share, amount }, index) => (
            <p
              key={name}
              onPointerEnter={() => setActive(index < items.length ? index : undefined)}
              onPointerLeave={() => setActive(undefined)}
              className={cn("flex min-w-0 items-center gap-2.5 transition-opacity motion-reduce:transition-none", !wide && "border-b py-2.5 first:pt-0 last:border-0 last:pb-0", fade(index) && "opacity-40")}
            >
              <Piece part={index < items.length ? index : undefined} shape={shape} className={shape === "person" ? "h-4.5 w-3 shrink-0" : "size-3.5 shrink-0"} />
              <span className="min-w-0 flex-1 truncate">{name}</span>
              {amounts && <span className="text-muted-foreground tabular-nums">{amount}</span>}
              <span className={cn("text-end text-base font-semibold tabular-nums", !wide && "min-w-12")}>{share}</span>
            </p>
          ))}
        </div>
      </div>
      <ChartTable
        caption={label}
        head={["Part", "Amount", "Share"]}
        rows={[
          ...items.map(({ label: name, amount, share }) => [name, amount, share]),
          ...(rest > 0 ? [[names.rest, write(rest), writeShare(shares[shares.length - 1], rest, locale)]] : []),
          [names.total, write(filled + rest), writeShare(100, filled + rest, locale)],
        ]}
      />
    </figure>
  );
}
