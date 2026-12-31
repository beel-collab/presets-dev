"use client";

import type { ComponentProps, PointerEvent } from "react";
import { getShares, writeShare } from "@/components/presets/chart-math";
import { ChartTable, ChartTip, seriesFill, Swatch, useScrub, useTween } from "@/components/presets/chart-parts";
import { textWidth, useSize } from "@/components/presets/chart-scale";
import { cn } from "@/lib/utils";

export interface SplitBarPart {
  label: string;
  value: number;
}

export interface SplitBarProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the bar shows, such as "Power by use". Screen readers say it. */
  label: string;
  /** The parts, in the order to draw them. Large to small reads best. */
  data: SplitBarPart[];
  /** sm is a thin bar with the names in a line below, for a card with little room. */
  size?: "default" | "sm";
  /** The most parts to draw. The smallest ones are added up as one last part. */
  most?: number;
  /** The words for the added up parts and for the whole. */
  names?: { other: string; total: string };
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

const tones = ["bg-blue-soft text-blue-ink", "bg-orange-soft text-orange-ink", "bg-purple-soft text-purple-ink", "bg-green-soft text-green-ink", "bg-pink-soft text-pink-ink", "bg-teal-soft text-teal-ink"];

/** Everything the bar and the ring of the donut chart have in common. */
export function useParts({ label, data, most = 6, names = { other: "Other", total: "Total" }, format, locale = "en-US" }: SplitBarProps) {
  const known = data.filter(({ value }) => value > 0);
  const kept = known.length > most ? new Set([...known].sort((a, b) => b.value - a.value).slice(0, most - 1)) : new Set(known);
  const rest = known.filter((part) => !kept.has(part));
  const parts = known.filter((part) => kept.has(part));
  if (rest.length) parts.push({ label: names.other, value: rest.reduce((sum, { value }) => sum + value, 0) });

  const total = parts.reduce((sum, { value }) => sum + value, 0);
  const shares = getShares(parts.map(({ value }) => value));
  const write = new Intl.NumberFormat(locale, format).format;
  const short = new Intl.NumberFormat(locale, { ...format, notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 }).format;
  /** The amount, short when it would not fit in the ring. */
  const fit = (value: number) => (write(value).length > 9 ? short(value) : write(value));
  const slices = parts.map((part, index) => {
    const start = parts.slice(0, index).reduce((sum, { value }) => sum + value, 0) / total;
    return { ...part, index, start, end: index === parts.length - 1 ? 1 : start + part.value / total, amount: write(part.value), fitting: fit(part.value), share: writeShare(shares[index], part.value, locale) };
  });

  const target: Record<string, number> = {};
  slices.forEach(({ index, start, end }) => Object.assign(target, { [`${index} start`]: start, [`${index} end`]: end }));
  const now = useTween(target);
  const scrub = useScrub({ label, count: slices.length, describe: (index) => (slices[index] ? `${slices[index].label}: ${slices[index].amount}, ${slices[index].share}` : "") });

  return {
    ...scrub,
    slices: slices.map((slice) => ({ ...slice, from: now[`${slice.index} start`], to: now[`${slice.index} end`] })),
    whole: { label: names.total, fitting: fit(total) },
    table: <ChartTable caption={label} head={["Part", "Amount", "Share"]} rows={[...slices.map(({ label: name, amount, share }) => [name, amount, share]), [names.total, write(total), writeShare(100, total, locale)]]} />,
  };
}

export function SplitBar({ size = "default", ...props }: SplitBarProps) {
  return size === "sm" ? <SmallBar {...props} /> : <LargeBar {...props} />;
}

function LargeBar({ label, data, most, names, format, locale, className, ...props }: SplitBarProps) {
  const { active, setActive, slider, slices, table } = useParts({ label, data, most, names, format, locale });
  const { width, ref } = useSize({ width: 640, height: 48 });

  if (slices.length === 0) {
    return (
      <figure data-slot="split-bar" className={cn("w-full text-sm text-muted-foreground", className)} {...props}>
        <div className="mb-3 h-12 rounded-[min(var(--radius),0.25rem)] bg-muted" />
        No numbers yet
      </figure>
    );
  }

  function point(event: PointerEvent<HTMLDivElement>) {
    const part = (event.target as Element).closest<HTMLElement>("[data-part]");
    if (part) setActive(Number(part.dataset.part));
  }
  const fade = (index: number) => active !== undefined && active !== index;

  return (
    <figure data-slot="split-bar" className={cn("@container w-full text-sm", className)} {...props}>
      <div {...slider} onPointerDown={point} onPointerMove={point} className="touch-pan-y rounded-[min(var(--radius),0.25rem)] outline-ring select-none focus-visible:outline-2 focus-visible:outline-offset-2">
        <div ref={ref} aria-hidden="true" className="flex h-12 gap-0.5 overflow-hidden rounded-[min(var(--radius),0.25rem)]">
          {slices.map(({ index, label: name, share, from, to }) => {
            const room = (to - from) * width - 24;
            const inside = [`${name} ${share}`, share].find((words) => textWidth(words) * 1.2 <= room);
            return (
              // A very small part is still wide enough to see and to point at.
              <span
                key={index}
                data-part={index}
                className={cn("relative flex min-w-3 basis-0 items-center overflow-hidden whitespace-nowrap transition-opacity duration-150 motion-reduce:transition-none", tones[index % tones.length], fade(index) && "opacity-40")}
                style={{ flexGrow: to - from }}
              >
                {/* The same color as in the list below. */}
                <span className={cn("absolute inset-x-0 bottom-0 h-1.5", seriesFill(index))} />
                {inside && (
                  // Space at the sides belongs to the words. On the part itself it would make its share look larger.
                  <span className="flex gap-1.5 px-3 pb-1.5">
                    {inside !== share && <span className="font-medium">{name}</span>}
                    <span className="tabular-nums">{share}</span>
                  </span>
                )}
              </span>
            );
          })}
        </div>
      </div>
      <div aria-hidden="true" className="mt-3 gap-x-8 @md:columns-2 @3xl:columns-3">
        {slices.map(({ index, label: name, share, amount }) => (
          <p key={index} onPointerEnter={() => setActive(index)} onPointerLeave={() => setActive(undefined)} className={cn("flex break-inside-avoid items-center gap-2.5 py-1.5 transition-opacity motion-reduce:transition-none", fade(index) && "opacity-40")}>
            <Swatch index={index} />
            <span className="min-w-0 flex-1 truncate">{name}</span>
            <span className="text-muted-foreground tabular-nums">{amount}</span>
            <span className="min-w-9 text-end font-medium tabular-nums">{share}</span>
          </p>
        ))}
      </div>
      {table}
    </figure>
  );
}

function SmallBar({ label, data, most, names, format, locale, className, ...props }: SplitBarProps) {
  const { active, setActive, slider, slices, table } = useParts({ label, data, most, names, format, locale });

  if (slices.length === 0) {
    return (
      <figure data-slot="split-bar" className={cn("w-full text-sm text-muted-foreground", className)} {...props}>
        <div className="mb-3 h-3 rounded-full bg-muted" />
        No numbers yet
      </figure>
    );
  }

  const shown = active === undefined ? undefined : slices[active];
  const middle = shown ? (shown.start + shown.end) * 50 : 0;

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const place = (event.clientX - box.left) / box.width;
    setActive(Math.max(slices.findIndex(({ end }) => place <= end), 0));
  }

  return (
    <figure data-slot="split-bar" className={cn("@container w-full text-sm", className)} {...props}>
      <div {...slider} onPointerDown={point} onPointerMove={point} className="relative h-7 touch-pan-y rounded-md outline-ring select-none focus-visible:outline-2">
        <div className="absolute inset-x-0 inset-y-2 overflow-hidden rounded-full">
          {slices.map(({ index, from, to }) => (
            <span
              key={index}
              className={cn("absolute inset-0 transition-opacity duration-150 motion-reduce:transition-none", seriesFill(index), active !== undefined && active !== index && "opacity-30")}
              style={{ clipPath: `inset(0 min(${((1 - to) * 100).toFixed(3)}%, ${((1 - from) * 100).toFixed(3)}% - 3px) 0 calc(${(from * 100).toFixed(3)}% + ${index ? 2 : 0}px) round 2px)` }}
            />
          ))}
        </div>
        {shown && <ChartTip title={shown.label} rows={[{ value: shown.amount, name: shown.share }]} transform={`translate(calc(${middle}cqw - ${middle}%), calc(-100% + 2px))`} />}
      </div>
      <div aria-hidden="true" className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5">
        {slices.map(({ index, label: name, share }) => (
          <span
            key={index}
            onPointerEnter={() => setActive(index)}
            onPointerLeave={() => setActive(undefined)}
            className={cn("flex min-w-0 items-center gap-2 transition-opacity", active !== undefined && active !== index && "opacity-40")}
          >
            <Swatch index={index} />
            <span className="truncate text-muted-foreground">{name}</span>
            <span className="tabular-nums">{share}</span>
          </span>
        ))}
      </div>
      {table}
    </figure>
  );
}
