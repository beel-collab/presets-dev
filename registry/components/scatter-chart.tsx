"use client";

import { type ComponentProps, type PointerEvent, useRef, useState } from "react";
import { ChartTable, ChartTip, seriesLine, useScrub, useTween, useWhenSeen } from "@/components/presets/chart-parts";
import { stepTime, usePlay } from "@/components/presets/chart-play";
import { getScale, groupShape, placeNames, textWidth, useSize } from "@/components/presets/chart-scale";
import { writeTicks } from "@/components/presets/chart-math";
import { cn } from "@/lib/utils";

export interface ScatterChartPoint {
  /** What this point is, such as "Cancel a plan". People read it when they point at it. */
  label: string;
  x: number;
  y: number;
  /** Points of the same group have one color and shape. */
  group?: string;
  /** A third number, shown as the area of the point. */
  size?: number;
  /** Writes the name beside the point. Keep it for the few that matter. */
  named?: boolean;
}

export interface ScatterChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "Visits and helpfulness of each article". Screen readers say it. */
  label: string;
  data: ScatterChartPoint[];
  /** What the two scales measure, and what the size of a point means. */
  names: { x: string; y: string; size?: string };
  /** All groups, in the order of their colors. Without it, the order of the data decides. */
  groups?: string[];
  /** Joins the points of each group in the order of the data, to show a way through time. */
  trail?: boolean;
  /** Draws the trail once when it comes into view, and again each time this number goes up. Without it the trail is just there. */
  run?: number;
  /** Lines to compare with, such as a goal. Give x for a standing line, or y for a lying one. */
  lines?: { x?: number; y?: number; label: string }[];
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: { x?: Intl.NumberFormatOptions; y?: Intl.NumberFormatOptions; size?: Intl.NumberFormatOptions };
  locale?: string;
}

/** How long a trail takes from the first point to the last, in milliseconds. */
const trailTime = 2600;

const percent = (share: number) => `${(share * 100).toFixed(2)}%`;

export function ScatterChart({ label, data, names, groups, trail = false, run, lines = [], format = {}, locale = "en-US", className, ...props }: ScatterChartProps) {
  const [hidden, setHidden] = useState<string[]>([]);
  const { width, height, ref } = useSize({ width: 640, height: 280 });

  const found = groups ?? [...new Set(data.map(({ group }) => group ?? ""))];
  const seen = new Map<string, number>();
  const all = data.map((point) => {
    const name = `${point.group} ${point.label}`;
    seen.set(name, (seen.get(name) ?? 0) + 1);
    return { ...point, key: `${name} ${seen.get(name)}`, color: Math.max(found.indexOf(point.group ?? ""), 0) };
  });
  // From left to right, so the arrow keys go where they point. A trail is read in its own order.
  const points = all.filter(({ group }) => !hidden.includes(group ?? "")).sort((a, b) => (trail ? a.color - b.color : a.x - b.x));

  const longest = Math.max(1, ...found.map((_, color) => all.filter((point) => point.color === color).length));
  const { at: time, isPlaying, play } = usePlay(longest, (stepTime * Math.max(longest - 1, 1)) / trailTime, true);
  const figure = useRef<HTMLElement>(null);
  useWhenSeen(figure, trail && data.length > 1 ? run : undefined, play);

  const largest = Math.max(...data.map(({ size }) => size ?? 0));
  // Hidden groups still count for the scale, so the points that stay do not move.
  const range = (key: "x" | "y") => {
    const values = [...data, ...lines].flatMap((item) => item[key] ?? []);
    const [low, high] = [Math.min(...values), Math.max(...values)];
    // Room for the large points at the sides.
    const room = largest > 0 ? (high - low) * 0.06 : 0;
    return [low >= 0 ? Math.max(low - room, 0) : low - room, high + room] as const;
  };
  const empty = data.length === 0;
  // As many numbers below as fit, because large steps would leave a large empty part at the end.
  const across = () => {
    for (let parts = 6; ; parts--) {
      const scale = getScale(...range("x"), parts);
      const room = Math.max(...writeTicks(scale.ticks, locale, format.x).map(textWidth)) + 10;
      if (parts <= 2 || width / (scale.ticks.length - 1) >= room) return scale;
    }
  };
  const [xs, ys] = empty ? [getScale(0, 1), getScale(0, 1)] : [across(), getScale(...range("y"), 4)];

  const now = useTween(Object.fromEntries(all.flatMap(({ key, x, y }) => [[`x ${key}`, xs.place(x)], [`y ${key}`, 1 - ys.place(y)]])), all.length > 400 ? 0 : 300);
  const drawn = points.map((point, index) => {
    const own = trail ? points.filter(({ color }) => color === point.color) : [];
    // How far the way to this point is drawn, from 0 to 1. The part to come stays pale.
    const reached = isPlaying && trail ? Math.min(Math.max((time / (longest - 1)) * (own.length - 1) - own.indexOf(point) + 1, 0), 1) : 1;
    const end = own.length > 0 && (own[0] === point || own[own.length - 1] === point);
    // The area says how much, so the radius grows with the root.
    const r = largest > 0 ? Math.max(Math.sqrt((point.size ?? 0) / largest) * Math.min(Math.max(width / 26, 14), 26), 3) : trail && !end ? 3.5 : point.named && !trail ? 7 : 5.5;
    return { ...point, index, r, reached, start: own.length > 1 && own[0] === point, named: point.named || end, at: now[`x ${point.key}`], down: now[`y ${point.key}`] };
  });

  const write = (key: "x" | "y" | "size", value: number) => new Intl.NumberFormat(locale, format[key]).format(value);
  const { active, setActive, slider } = useScrub({
    label,
    count: points.length,
    describe: (index) => {
      const point = points[index];
      if (!point) return "";
      const size = names.size && point.size !== undefined ? `, ${names.size} ${write("size", point.size)}` : "";
      return `${point.label}${point.group ? `, ${point.group}` : ""}: ${names.x} ${write("x", point.x)}, ${names.y} ${write("y", point.y)}${size}`;
    },
  });

  if (empty) {
    return (
      <figure data-slot="scatter-chart" className={cn("grid h-80 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        No numbers yet
      </figure>
    );
  }

  // Small points lie on top of large ones, so nothing is lost behind a bubble.
  const stack = largest > 0 ? drawn.toSorted((a, b) => b.r - a.r) : drawn;
  const standing = drawn.filter(({ named }) => named);
  // The points with a name are the ones that matter, so the others step back.
  const isCalm = !trail && largest === 0 && standing.length > 0;
  const spot = ({ x, y }: { x: number; y: number }) => [xs.place(x) * width, (1 - ys.place(y)) * height];
  const places = placeNames(
    standing.map((point) => ({ x: spot(point)[0], y: spot(point)[1], r: point.r, text: point.label })),
    [
      ...drawn.map((point) => ({ x: spot(point)[0] - point.r - 2, y: spot(point)[1] - point.r - 2, width: point.r * 2 + 4, height: point.r * 2 + 4 })),
      // Names also stay off the trail.
      ...drawn.flatMap((end, index) => {
        const start = drawn[index - 1];
        if (!trail || start?.color !== end.color) return [];
        const [[x, y], [toX, toY]] = [spot(start), spot(end)];
        const steps = Math.ceil(Math.hypot(toX - x, toY - y) / 6);
        return Array.from({ length: steps }, (_, step) => ({ x: x + ((toX - x) * step) / steps - 3, y: y + ((toY - y) * step) / steps - 3, width: 6, height: 6 }));
      }),
      ...lines.map(({ x, y, label: text }) => (y === undefined ? { x: xs.place(x ?? 0) * width - 2, y: 0, width: textWidth(text), height: 18 } : { x: width - textWidth(text), y: (1 - ys.place(y)) * height - 18, width: textWidth(text), height: 20 })),
    ],
    { width, height },
  );
  const shown = active === undefined ? undefined : drawn[active];
  // The last number stands under its true place, so the drawing ends half a number earlier.
  const end = textWidth(writeTicks(xs.ticks, locale, format.x).at(-1) ?? "") / 2;

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const away = drawn.map(({ at, down, r }) => {
      const far = Math.hypot(event.clientX - box.left - at * box.width, event.clientY - box.top - down * box.height);
      return { edge: Math.max(far - r, 0), far };
    });
    const best = away.reduce((a, b, index) => (b.edge < away[a].edge || (b.edge === away[a].edge && b.far < away[a].far) ? index : a), 0);
    // A finger may land further away than a mouse.
    setActive(away[best]?.edge < (event.pointerType === "mouse" ? 32 : 60) ? best : undefined);
  }

  return (
    <figure ref={figure} data-slot="scatter-chart" className={cn("@container relative flex h-80 w-full flex-col text-xs", className)} {...props}>
      {found.length > 1 && (
        <div className="-mx-2 mb-3 flex flex-wrap items-center gap-1 @max-sm:-mx-1.5 @max-sm:gap-x-0">
          {found.map((name, index) => {
              const off = hidden.includes(name);
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={!off}
                  onClick={() => setHidden(off ? hidden.filter((other) => other !== name) : [...hidden, name])}
                  className={cn(
                    "flex h-7 cursor-pointer items-center gap-2 rounded-(--radius-button) px-2 @max-sm:gap-1.5 @max-sm:px-1.5 text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2",
                    off && "line-through [&>:first-child]:opacity-30",
                  )}
                >
                  <svg viewBox="-7 -7 14 14" className={cn("size-3.5 shrink-0", seriesLine(index).fill)} aria-hidden="true">
                    <path d={groupShape(index, 5)} />
                  </svg>
                  {name}
                </button>
              );
            })}
        </div>
      )}
      <p aria-hidden="true" className="mb-2 flex justify-between gap-4 text-muted-foreground">
        {names.y}
        {names.size && <span>Size: {names.size}</span>}
      </p>
      <div className="flex min-h-0 flex-1 gap-3 pt-2" style={{ paddingInlineEnd: end }}>
        <div aria-hidden="true" className="grid text-right text-muted-foreground tabular-nums">
          {writeTicks(ys.ticks, locale, format.y).map((tick, index) => (
            <span key={tick} className="relative flex h-0 items-center justify-end [grid-area:1/1]" style={{ top: percent(1 - ys.place(ys.ticks[index])) }}>
              {tick}
            </span>
          ))}
        </div>
        <div
          {...slider}
          ref={ref}
          onPointerDown={point}
          onPointerMove={point}
          className="relative min-w-0 flex-1 touch-pan-y rounded-sm outline-ring select-none [container-type:size] focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          {ys.ticks.map((tick) => (
            <span key={tick} className="absolute inset-x-0 h-px bg-border" style={{ top: percent(1 - ys.place(tick)) }} />
          ))}
          {lines.map(({ x, y, label: name }) => (
            <span
              key={name}
              aria-hidden="true"
              className={cn("absolute border-foreground/50 whitespace-nowrap", y === undefined ? "inset-y-0 border-s border-dashed ps-1.5" : "inset-x-0 h-5 -translate-y-full border-b border-dashed text-end")}
              style={y === undefined ? { left: percent(xs.place(x ?? 0)) } : { top: percent(1 - ys.place(y)) }}
            >
              {name}
            </span>
          ))}
          {shown && (
            <>
              <span className="absolute left-0 h-px bg-foreground/40" style={{ width: percent(shown.at), top: percent(shown.down) }} />
              <span className="absolute bottom-0 w-px bg-foreground/40" style={{ left: percent(shown.at), top: percent(shown.down) }} />
            </>
          )}
          {trail && (
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
              {drawn.map((end, index) => {
                const start = drawn[index - 1];
                if (start?.color !== end.color) return null;
                const own = drawn.filter(({ color }) => color === end.color);
                // The line gets stronger towards the newest point, so the direction shows without arrows.
                const strength = 0.3 + (0.7 * own.indexOf(end)) / (own.length - 1);
                return (
                  <g key={end.key} strokeWidth="2" strokeLinecap="round" className={seriesLine(end.color).tone}>
                    {end.reached < 1 && <line x1={start.at * 100} y1={start.down * 100} x2={end.at * 100} y2={end.down * 100} vectorEffect="non-scaling-stroke" strokeOpacity="0.12" />}
                    {end.reached > 0 && (
                      <line x1={start.at * 100} y1={start.down * 100} x2={(start.at + (end.at - start.at) * end.reached) * 100} y2={(start.down + (end.down - start.down) * end.reached) * 100} vectorEffect="non-scaling-stroke" strokeOpacity={strength.toFixed(2)} />
                    )}
                  </g>
                );
              })}
            </svg>
          )}
          <svg className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
            {stack.map(({ key, at, down, r, color, start, index, named, reached }) => (
              <svg key={key} x={percent(at)} y={percent(down)} className={cn("overflow-visible transition-opacity duration-200 motion-reduce:transition-none", reached < 1 && "opacity-15")}>
                <path
                  d={groupShape(color, r)}
                  strokeWidth={largest > 0 || start ? 2 : 1.5}
                  strokeLinejoin="round"
                  fillOpacity={index === active ? 1 : largest > 0 ? 0.3 : isCalm && !named ? 0.65 : 1}
                  className={cn(
                    start ? "fill-background" : seriesLine(color).fill,
                    index === active ? "stroke-foreground" : largest > 0 || start ? seriesLine(color).tone : "stroke-background",
                  )}
                />
              </svg>
            ))}
          </svg>
          {standing.map((point, index) => {
            const place = places[index];
            return (
              place && (
                <span
                  key={point.key}
                  aria-hidden="true"
                  className={cn("pointer-events-none absolute leading-4 font-medium whitespace-nowrap [text-shadow:1px_0_1px_var(--card),-1px_0_1px_var(--card),0_1px_1px_var(--card),0_-1px_1px_var(--card),0_0_3px_var(--card),0_0_3px_var(--card)]", "transition-opacity duration-200 motion-reduce:transition-none", shown && shown.index !== point.index && "opacity-50", point.reached < 1 && "opacity-0")}
                  style={{ left: `calc(${percent(point.at)} + ${place.dx.toFixed(1)}px)`, top: `calc(${percent(point.down)} + ${place.dy.toFixed(1)}px)` }}
                >
                  {point.label}
                </span>
              )
            );
          })}
          {points.length === 0 && <p className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">Pick a group to show</p>}
          {shown && (
            <ChartTip
              title={shown.label}
              // Inside the chart, and never on top of the point itself.
              transform={`translate(clamp(0px, ${(shown.at * 100).toFixed(2)}cqw ${shown.at > 0.5 ? "- 100% -" : "+"} 12px, 100cqw - 100%), calc(${(shown.down * 100).toFixed(2)}cqh ${shown.down > 0.5 ? "- 100% -" : "+"} ${shown.r + 8}px))`}
              rows={[
                { value: write("x", shown.x), name: names.x },
                { value: write("y", shown.y), name: names.y },
                ...(names.size && shown.size !== undefined ? [{ value: write("size", shown.size), name: names.size }] : []),
              ]}
              note={shown.group}
            />
          )}
        </div>
      </div>
      <div aria-hidden="true" className="flex shrink-0 gap-3 text-muted-foreground tabular-nums" style={{ paddingInlineEnd: end }}>
        <div className="invisible grid h-0">
          {writeTicks(ys.ticks, locale, format.y).map((tick) => (
            <span key={tick} className="h-0">
              {tick}
            </span>
          ))}
        </div>
        <div className="relative flex-1 pt-7 text-end">
          {writeTicks(xs.ticks, locale, format.x).map((tick, index) => (
            <span key={tick} className="absolute top-2.5 whitespace-nowrap" style={{ left: percent(xs.place(xs.ticks[index])), transform: `translateX(${index ? -50 : 0}%)` }}>
              {tick}
            </span>
          ))}
          <span style={{ marginInlineEnd: -end }}>{names.x}</span>
        </div>
      </div>
      <ChartTable
        caption={label}
        head={["Name", ...(found.length > 1 ? ["Group"] : []), names.x, names.y, ...(names.size ? [names.size] : [])]}
        rows={data.map((row) => [row.label, ...(found.length > 1 ? [row.group ?? ""] : []), write("x", row.x), write("y", row.y), ...(names.size ? [row.size === undefined ? "No number" : write("size", row.size)] : [])])}
      />
    </figure>
  );
}
