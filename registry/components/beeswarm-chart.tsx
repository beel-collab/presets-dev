"use client";

import { type ComponentProps, memo, type PointerEvent, useMemo, useState } from "react";
import { packRows } from "@/components/presets/beeswarm-layout";
import { writeTicks } from "@/components/presets/chart-math";
import { ChartTable, ChartTip, seriesLine, useScrub, useTween } from "@/components/presets/chart-parts";
import { getScale, placeNames, useSize } from "@/components/presets/chart-scale";
import { cn } from "@/lib/utils";

export interface BeeswarmChartItem {
  /** What this one is, such as "Order 4183". People read it when they point at it. */
  label: string;
  value: number;
  /** Items of the same group have one color. */
  group?: string;
  /** Writes the name beside the dot. Keep it for the odd ones that matter. */
  named?: boolean;
}

export interface BeeswarmChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "Delivery time of each order". Screen readers say it. */
  label: string;
  /** Every single one, in any order. */
  data: BeeswarmChartItem[];
  /** What the scale measures, and the word for the middle value. */
  names: { value: string; middle?: string };
  /** All groups, in the order of their colors. Without it, the order of the data decides. */
  groups?: string[];
  /** Gives each group a row of its own, with its middle value. */
  apart?: boolean;
  /** Every step of the scale is ten times the one before. For numbers that go from small to very large. */
  log?: boolean;
  /** Lines to compare with, such as a promise or a limit. */
  lines?: { value: number; label: string }[];
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

interface Dot {
  key: string;
  at: number;
  y: number;
  color: number;
}

const percent = (share: number) => `${(share * 100).toFixed(2)}%`;

/** Groups differ by how the dot is filled, not only by color: full, ring, with a hole. Very small dots are all full, because a ring would hide their color. */
function Bee({ color, r, full, active }: { color: number; r: number; full: boolean; active?: boolean }) {
  const { tone, fill } = seriesLine(color);
  const kind = full ? 0 : color % 3;
  return (
    <>
      <circle r={kind === 1 ? r - 0.75 : r} strokeWidth="1.5" fillOpacity={kind === 1 ? 0.2 : 1} className={cn(fill, kind === 1 && tone)} />
      {kind === 2 && <circle r={r * 0.4} className="fill-background" />}
      {active && <circle r={r + 2} strokeWidth="2" className="fill-none stroke-foreground" />}
    </>
  );
}

/** All dots. It only draws again when they move, so pointing at one stays quick with many. */
const Swarm = memo(function Swarm({ dots, r, full }: { dots: Dot[]; r: number; full: boolean }) {
  const now = useTween(Object.fromEntries(dots.flatMap(({ key, at, y }) => [[`x ${key}`, at], [`y ${key}`, y]])), 450);
  return (
    <svg className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
      {dots.map(({ key, color }) => (
        <svg key={key} x={percent(now[`x ${key}`])} y={now[`y ${key}`].toFixed(1)} className="overflow-visible">
          <Bee color={color} r={r} full={full} />
        </svg>
      ))}
    </svg>
  );
});

/** The scale ends a little past the first and the last dot, not at the next round number, so the dots get the room. */
function fitScale(low: number, high: number, parts: number, log: boolean) {
  const whole = getScale(low, high, parts, log);
  if (log) return whole;
  const [from, to] = [Math.max(whole.place(low) - 0.05, 0), Math.min(whole.place(high) + 0.05, 1)];
  return { ticks: whole.ticks.filter((tick) => whole.place(tick) >= from && whole.place(tick) <= to), place: (value: number) => (whole.place(value) - from) / (to - from) };
}

const middleOf = (sorted: number[]) => (sorted[Math.floor((sorted.length - 1) / 2)] + sorted[Math.ceil((sorted.length - 1) / 2)]) / 2;

export function BeeswarmChart({ label, data, names, groups, apart = false, log = false, lines = [], format, locale = "en-US", className, ...props }: BeeswarmChartProps) {
  const [hidden, setHidden] = useState<string[]>([]);
  const { width, height, ref } = useSize({ width: 640, height: 240 });

  const found = groups ?? [...new Set(data.map(({ group }) => group ?? ""))];
  const order = found.join("\n");
  const rows = apart && found.length > 1;
  const reach = [...data, ...lines].map(({ value }) => value);
  const [low, high] = data.length ? [Math.min(...reach), Math.max(...reach)] : [0, 1];
  const parts = Math.min(Math.max(Math.floor(width / 64), 3), 6);
  const closed = rows ? "" : hidden.join("\n");
  // Above the dots of a row stands its name.
  const head = rows ? 22 : 0;
  const band = height / (rows ? found.length : 1);

  const { items, r } = useMemo(() => {
    const names = order.split("\n");
    const { place } = fitScale(low, high, parts, log);
    const seen = new Map<string, number>();
    const all = data
      .map((item) => {
        const name = `${item.group} ${item.label}`;
        seen.set(name, (seen.get(name) ?? 0) + 1);
        return { ...item, key: `${name} ${seen.get(name)}`, at: place(item.value), color: Math.max(names.indexOf(item.group ?? ""), 0) };
      })
      .filter(({ group }) => !closed.split("\n").includes(group || "\n"))
      .sort((a, b) => (rows ? a.color - b.color : 0) || a.value - b.value);
    const split = rows ? names.map((_, color) => all.filter((item) => item.color === color)) : [all];
    const { r, packed } = packRows(split.map((row) => row.map(({ at }) => at * width)), band - head - 6);
    return { r, items: split.flatMap((row, at) => row.map((item, index) => ({ ...item, y: band * at + head + (band - head) / 2 + packed[at][index] }))) };
  }, [data, order, low, high, parts, log, rows, closed, width, band, head]);
  const full = r < 4;

  const write = new Intl.NumberFormat(locale, format).format;
  const share = new Intl.NumberFormat(locale, { style: "percent" }).format;
  /** Where one stands in the crowd, which is what people want to know about a single dot. */
  const rank = (value: number) => `higher than ${share(Math.floor((items.filter((other) => other.value < value).length / items.length) * 100) / 100)} of all`;
  const { active, setActive, slider } = useScrub({
    label,
    count: items.length,
    describe: (index) => (items[index] ? `${items[index].label}${items[index].group ? `, ${items[index].group}` : ""}: ${write(items[index].value)}, ${rank(items[index].value)}` : ""),
  });

  if (data.length === 0) {
    return (
      <figure data-slot="beeswarm-chart" className={cn("grid h-80 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        No numbers yet
      </figure>
    );
  }

  const { ticks, place } = fitScale(low, high, parts, log);
  const middles = (rows ? found.map((_, color) => items.filter((item) => item.color === color)) : [items]).map((row) => (row.length ? middleOf(row.map(({ value }) => value).sort((a, b) => a - b)) : undefined));
  const standing = items.filter(({ named }) => named);
  const places = placeNames(
    standing.map(({ at, y, label: text }) => ({ x: at * width, y, r, text })),
    // A name beside other dots would read as one of them, so it keeps away.
    items.map(({ at, y, named }) => {
      const room = named ? r : r + 4;
      return { x: at * width - room, y: y - r, width: room * 2, height: r * 2 };
    }),
    { width, height },
  );
  const shown = active === undefined ? undefined : items[active];

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const away = items.map(({ at, y }) => Math.hypot(event.clientX - box.left - at * box.width, event.clientY - box.top - y));
    const best = away.indexOf(Math.min(...away));
    // A finger may land further away than a mouse.
    setActive(away[best] < (event.pointerType === "mouse" ? 24 : 48) ? best : undefined);
  }

  return (
    <figure data-slot="beeswarm-chart" className={cn("relative flex h-80 w-full flex-col text-xs", className)} {...props}>
      {found.length > 1 && !rows && (
        <div className="-mx-2 mb-1 flex flex-wrap items-center gap-1">
          {found.map((name, index) => {
            const off = hidden.includes(name);
            return (
              <button
                key={name}
                type="button"
                aria-pressed={!off}
                onClick={() => setHidden(off ? hidden.filter((other) => other !== name) : [...hidden, name])}
                className={cn(
                  "flex h-7 cursor-pointer items-center gap-2 rounded-(--radius-button) px-2 text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2",
                  off && "line-through [&>:first-child]:opacity-30",
                )}
              >
                <svg viewBox="-6 -6 12 12" className="size-3 shrink-0" aria-hidden="true">
                  <Bee color={index} r={5} full={full} />
                </svg>
                {name}
              </button>
            );
          })}
        </div>
      )}
      <div
        {...slider}
        ref={ref}
        onPointerDown={point}
        onPointerMove={point}
        className={cn("relative min-h-0 flex-1 touch-pan-y border-b border-foreground/30 outline-ring select-none [container-type:size] focus-visible:outline-2 focus-visible:outline-offset-4", lines.length > 0 && !rows && "mt-5", lines.length > 0 && rows && "mt-7")}
      >
        {ticks.map((tick) => (
          <span key={tick} className="absolute inset-y-0 w-px bg-border" style={{ left: percent(place(tick)) }} />
        ))}
        {rows &&
          found.map((name, row) => (
            <p key={name} aria-hidden="true" className={cn("absolute inset-x-0 flex items-center gap-2 pt-1 leading-5", row > 0 && "border-t")} style={{ top: band * row }}>
              <svg viewBox="-6 -6 12 12" className="size-3 shrink-0">
                <Bee color={row} r={5} full={full} />
              </svg>
              <span className="truncate font-medium">{name}</span>
              <span className="text-muted-foreground tabular-nums">{items.filter(({ color }) => color === row).length}</span>
              {middles[row] !== undefined && (
                <span className="ms-auto whitespace-nowrap text-muted-foreground">
                  {names.middle ?? "Middle"} <span className="font-medium text-foreground tabular-nums">{write(middles[row])}</span>
                </span>
              )}
            </p>
          ))}
        {lines.map(({ value, label: name }) => (
          <span key={name} aria-hidden="true" className="absolute -top-5 bottom-0 border-s border-dashed border-foreground/60 ps-1.5 leading-4 whitespace-nowrap" style={{ left: percent(place(value)) }}>
            {name}
          </span>
        ))}
        {/* The key starts it again after a change of size, so the dots only travel when the data changes. */}
        <Swarm key={`${width} ${height}`} dots={items} r={r} full={full} />
        {rows &&
          middles.map((middle, row) => middle !== undefined && <span key={found[row]} className="absolute w-0.5 -translate-x-1/2 rounded-full bg-foreground" style={{ left: percent(place(middle)), top: band * row + head + 4, height: band - head - 8 }} />)}
        {standing.map((item, index) => {
          const spot = places[index];
          // Before its dot, a name ends right at it, whatever its real width is.
          const before = spot && spot.dx < 0 && spot.dy === -8;
          return (
            spot && (
              <span key={item.key} aria-hidden="true" className="pointer-events-none absolute leading-4 font-medium whitespace-nowrap" style={{ left: `calc(${percent(item.at)} + ${(before ? -r - 5 : spot.dx).toFixed(1)}px)`, top: item.y + spot.dy, transform: before ? "translateX(-100%)" : undefined }}>
                {item.label}
              </span>
            )
          );
        })}
        {items.length === 0 && <p className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">Pick a group to show</p>}
        {shown && (
          <>
            <svg className="absolute overflow-visible" style={{ left: percent(shown.at), top: shown.y }} width="1" height="1" aria-hidden="true">
              <Bee color={shown.color} r={r + 1} full={full} active />
            </svg>
            <ChartTip
              title={shown.label}
              // Inside the chart, and never on top of the dot itself.
              transform={`translate(clamp(0px, ${(shown.at * 100).toFixed(2)}cqw ${shown.at > 0.5 ? "- 100% -" : "+"} 12px, 100cqw - 100%), calc(${shown.y.toFixed(1)}px ${shown.y > height / 2 ? "- 100% -" : "+"} ${r + 8}px))`}
              rows={[{ value: write(shown.value), name: shown.group }]}
              note={rank(shown.value).replace(/^h/, "H")}
            />
          </>
        )}
      </div>
      <div aria-hidden="true" className="relative shrink-0 pt-7 text-end text-muted-foreground tabular-nums">
        {writeTicks(ticks, locale, format).map((tick, index) => {
          const at = place(ticks[index]);
          return (
            <span key={tick} className={cn("absolute top-2.5 whitespace-nowrap", at > 0.95 ? "-translate-x-full" : at > 0.05 && "-translate-x-1/2")} style={{ left: percent(at) }}>
              {tick}
            </span>
          );
        })}
        {names.value}
      </div>
      <ChartTable
        caption={label}
        head={["Name", ...(found.length > 1 ? ["Group"] : []), names.value]}
        rows={data.map((item) => [item.label, ...(found.length > 1 ? [item.group ?? ""] : []), write(item.value)])}
      />
    </figure>
  );
}
