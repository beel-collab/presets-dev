"use client";

import { type ComponentProps, type PointerEvent, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { getTicks, smallestStep, writeTicks } from "@/components/presets/chart-math";
import { ChartTable, ChartTip, useScrub, useTween } from "@/components/presets/chart-parts";
import { cn } from "@/lib/utils";

export interface LiveChartPoint {
  /** When it was measured, in milliseconds, such as from Date.now(). */
  time: number;
  value: number;
}

export interface LiveChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What is measured, such as "Time to answer". Screen readers say it. */
  label: string;
  /** The newest last. Add new ones at the end, and drop those that are older than the chart shows. */
  points: LiveChartPoint[];
  /** How many seconds the chart shows. */
  seconds?: number;
  /** A number to stay under. The line above it turns red. */
  limit?: { value: number; label: string };
  /** Set it to false while the connection is lost. */
  connected?: boolean;
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

interface View {
  points: LiveChartPoint[];
  /** The time at the right side. */
  edge: number;
}

/** The usual time between two points. */
function usualStep(points: LiveChartPoint[]) {
  const steps = points
    .slice(-20)
    .flatMap(({ time }, index, all) => (index ? time - all[index - 1].time : []))
    .sort((a, b) => a - b);
  return steps[Math.floor(steps.length / 2)] ?? 1000;
}

/** Cuts the points where some are missing, so no line is drawn over a time nobody knows. */
function getStretches(points: LiveChartPoint[], step: number) {
  const found: LiveChartPoint[][] = [];
  points.forEach((point, index) => {
    if (index === 0 || point.time - points[index - 1].time > step * 2.5) found.push([]);
    found[found.length - 1].push(point);
  });
  return found;
}

export function LiveChart({ label, points, seconds = 60, limit, connected = true, format, locale = "en-US", className, ...props }: LiveChartProps) {
  const fade = useId();
  const [paused, setPaused] = useState(false);
  const [kept, setKept] = useState<View>();
  const layer = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const edge = useRef<number>(undefined);
  const lead = useRef<number>(undefined);

  const span = seconds * 1000;
  const newest = points[points.length - 1];
  const [reading, setReading] = useState(false);
  // While people read a value or have paused, the chart shows what it had then.
  const still = (paused || reading) && kept ? kept : undefined;
  const all = still?.points ?? points;
  const base = all[all.length - 1]?.time ?? 0;
  const end = still?.edge ?? base;
  const visible = all.filter(({ time }) => time >= end - span && time <= end);
  const step = usualStep(all);

  const values = [...all.filter(({ time }) => time >= end - span * 1.05).map(({ value }) => value), ...(limit ? [limit.value] : [])];
  const [low, high] = [Math.min(...values), Math.max(...values)];
  const ticks = getTicks(low > high * 0.8 ? low : Math.min(low, 0), high || 1, 4, smallestStep(locale, format));
  const scale = useTween({ bottom: ticks[0], top: ticks[ticks.length - 1] }, 400);
  const x = (time: number) => 100 + ((time - base) / span) * 100;
  const y = (value: number) => 100 - ((value - scale.bottom) / (scale.top - scale.bottom)) * 100;

  const write = new Intl.NumberFormat(locale, format).format;
  const ago = (time: number) => new Intl.NumberFormat(locale, { style: "unit", unit: "second", maximumFractionDigits: 0 }).format((end - time) / 1000);
  const when = (time: number) => (end - time < 500 ? "Now" : `${ago(time)} ago`);
  const over = (value: number) => limit !== undefined && value > limit.value;
  const { active, setActive, slider } = useScrub({
    label,
    count: visible.length,
    start: visible.length - 1,
    describe: (index) => (visible[index] ? `${when(visible[index].time)}: ${write(visible[index].value)}${over(visible[index].value) ? ", over the limit" : ""}` : ""),
  });

  // What the next frame draws. It moves two elements itself, because drawing everything again 60 times a second is too much.
  const latest = useRef<() => void>(undefined);
  useLayoutEffect(() => {
    latest.current = () => {
      if (edge.current === undefined || !layer.current || !dot.current || !all.length) return;
      const at = still?.edge ?? edge.current;
      layer.current.style.transform = `translateX(${((base - at) / span) * 100}%)`;
      // The dot rides on the line at the right side. Where the line stops, it stays at the last known point.
      const next = all.findIndex(({ time }) => time > at);
      const from = all[next === -1 ? all.length - 1 : Math.max(next - 1, 0)];
      const to = next > 0 && all[next].time - from.time <= step * 2.5 ? all[next] : undefined;
      const time = to ? at : Math.min(from.time, at);
      const value = to ? from.value + ((to.value - from.value) * (at - from.time)) / (to.time - from.time) : from.value;
      dot.current.style.transform = `translate(${100 + ((time - at) / span) * 100}cqw, ${y(value)}cqh)`;
      dot.current.style.opacity = time < at - span ? "0" : "1";
    };
    latest.current();
  });

  const newestTime = newest?.time;
  useEffect(() => {
    if (newestTime === undefined) return;
    // The clock of the server may differ. The quickest point tells by how much, and slow ones change it only a little.
    const late = Date.now() - newestTime;
    lead.current = lead.current === undefined || late < lead.current ? late : lead.current + (late - lead.current) * 0.05;
  }, [newestTime]);

  const empty = points.length === 0;
  useEffect(() => {
    if (still || empty) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Without motion the chart takes one step for each new point.
      edge.current = newestTime;
      latest.current?.();
      return;
    }
    let before = performance.now();
    let frame = requestAnimationFrame(function move(now) {
      // One step behind, so the next point is there before the line needs it.
      const target = Date.now() - (lead.current ?? 0) - Math.min(step, 3000);
      const from = edge.current ?? target;
      edge.current = target - (target - from) * Math.exp(-(now - before) / 120);
      before = now;
      latest.current?.();
      frame = requestAnimationFrame(move);
    });
    return () => cancelAnimationFrame(frame);
    // With motion only the frames move the chart, so a new point does not start them again.
  }, [still, empty, newestTime, step]);

  if (!newest) {
    return (
      <figure data-slot="live-chart" className={cn("grid h-72 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        {connected ? "Waiting for the first value" : "Connection lost"}
      </figure>
    );
  }

  /** Keeps the chart as it is now. */
  function hold() {
    if (still) return still;
    const view = { points, edge: edge.current ?? newest.time };
    setKept(view);
    return view;
  }
  function point(event: PointerEvent<HTMLDivElement>) {
    const view = hold();
    const box = event.currentTarget.getBoundingClientRect();
    const time = view.edge - span + ((event.clientX - box.left) / box.width) * span;
    const seen = view.points.filter((item) => item.time >= view.edge - span && item.time <= view.edge);
    setReading(true);
    setActive(seen.reduce((best, item, index) => (Math.abs(item.time - time) < Math.abs(seen[best].time - time) ? index : best), 0));
  }

  const stretches = getStretches(all, step);
  const shown = active === undefined ? undefined : visible[active];
  const shownX = shown ? 100 - ((end - shown.time) / span) * 100 : 0;
  const now = paused ? all[all.length - 1] : newest;
  const state = !connected ? "Connection lost, this is the last value" : paused ? "Paused" : over(now.value) ? "Over the limit" : "";
  const line = stretches.map((stretch) => stretch.map(({ time, value }) => `${x(time)},${y(value)}`));

  return (
    <figure data-slot="live-chart" className={cn("flex h-72 w-full flex-col text-xs", className)} {...props}>
      <div className="mb-2 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className={cn("text-3xl leading-none font-semibold tracking-tight tabular-nums transition-colors", !connected ? "text-muted-foreground" : over(now.value) && "text-destructive")}>{write(now.value)}</p>
          <p role="status" className="mt-2 min-h-5 text-sm text-muted-foreground">
            {state}
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            if (!paused) hold();
            setPaused(!paused);
          }}
        >
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            {paused ? <path d="M4.5 2.8v10.4c0 .5.6.8 1 .5l8-5.2a.6.6 0 0 0 0-1l-8-5.2c-.4-.3-1 0-1 .5Z" /> : <path d="M4 2.5h2.5v11H4zM9.5 2.5H12v11H9.5z" />}
          </svg>
          {paused ? "Resume" : "Pause"}
        </Button>
      </div>
      <div className="flex min-h-0 flex-1 gap-3 pe-1.5">
        <div aria-hidden="true" className="grid text-right text-muted-foreground tabular-nums">
          {writeTicks(ticks, locale, format).map((tick, index) => (
            <span key={tick} className="relative flex h-0 items-center justify-end [grid-area:1/1]" style={{ top: `${y(ticks[index])}%` }}>
              {tick}
            </span>
          ))}
        </div>
        <div
          {...slider}
          onPointerDown={point}
          onPointerMove={point}
          onPointerLeave={(event) => {
            slider.onPointerLeave(event);
            if (event.pointerType === "mouse") setReading(false);
          }}
          onPointerCancel={() => {
            slider.onPointerCancel();
            setReading(false);
          }}
          onFocus={(event) => {
            if (!event.currentTarget.matches(":focus-visible")) return;
            hold();
            setReading(true);
            slider.onFocus(event);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") setReading(false);
            else if (/^(Arrow(Left|Right|Up|Down)|Home|End)$/.test(event.key)) {
              hold();
              setReading(true);
            }
            slider.onKeyDown(event);
          }}
          onBlur={() => {
            slider.onBlur();
            setReading(false);
          }}
          className="relative min-w-0 flex-1 cursor-crosshair touch-pan-y rounded-sm outline-ring select-none [container-type:size] focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          {ticks.map((tick) => (
            <span key={tick} className="absolute inset-x-0 h-px bg-border" style={{ top: `${y(tick)}%` }} />
          ))}
          <div aria-hidden="true" className="absolute inset-0 overflow-x-clip">
            <div ref={layer} className="absolute inset-0 will-change-transform">
              {[...stretches.slice(1).map((stretch, index) => ({ from: stretches[index].at(-1)!.time, to: stretch[0].time })), ...(connected || still ? [] : [{ from: base, to: base + span * 2 }])].map(({ from, to }) => (
                <span key={from} className="absolute inset-y-0 @container flex items-end justify-center bg-muted pb-2 text-muted-foreground" style={{ left: `${x(from)}%`, width: `${((to - from) / span) * 100}%` }}>
                  {/* Where the gap is too narrow for the words, they stand above it. */}
                  {to <= base && <span className="whitespace-nowrap @max-[1.1rem]:hidden @max-[3.25rem]:absolute @max-[3.25rem]:bottom-full @max-[3.25rem]:left-1/2 @max-[3.25rem]:-translate-x-1/2 @max-[3.25rem]:pb-1">No data</span>}
                </span>
              ))}
              {/* Twice the same line: once below the limit, and once in red above it. */}
              {[false, true].map(
                (above) =>
                  (limit || !above) && (
                    <svg
                      key={String(above)}
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className={cn("absolute inset-0 size-full overflow-visible", above ? "text-destructive" : "text-chart-1")}
                      style={limit && { clipPath: above ? `inset(-10px -100% ${100 - y(limit.value)}% -200%)` : `inset(${y(limit.value)}% -100% -10px -200%)` }}
                      fill="none"
                    >
                      <linearGradient id={`${fade}${above}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="100">
                        <stop stopColor="currentColor" stopOpacity="0.28" />
                        <stop offset="1" stopColor="currentColor" stopOpacity="0.02" />
                      </linearGradient>
                      {line.map((spots) => (
                        <g key={spots[0].split(",")[0]}>
                          {ticks[0] <= 0 && spots.length > 1 && <polygon points={`${spots[0].split(",")[0]},${y(0)} ${spots.join(" ")} ${spots.at(-1)!.split(",")[0]},${y(0)}`} fill={`url(#${fade}${above})`} />}
                          <polyline points={spots.length === 1 ? `${spots[0]} ${spots[0]}` : spots.join(" ")} stroke="currentColor" strokeWidth={spots.length === 1 ? 6 : 2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                        </g>
                      ))}
                    </svg>
                  ),
              )}
            </div>
          </div>
          {limit && <span aria-hidden="true" className="absolute inset-x-0 border-b border-dashed border-destructive" style={{ top: `${y(limit.value)}%` }} />}
          {/* The server draws it at the newest point, and from then on every frame moves it. */}
          <span ref={dot} aria-hidden="true" className="pointer-events-none absolute top-0 left-0" style={{ transform: `translate(100cqw, ${y(newest.value)}cqh)` }}>
            <span className={cn("absolute size-3 -translate-1/2 rounded-full ring-2 ring-background", !connected ? "bg-muted-foreground" : over(now.value) ? "bg-destructive" : "bg-chart-1", shown && "opacity-0")} />
          </span>
          {shown && (
            <>
              <span className="absolute inset-y-0 w-px bg-foreground/40" style={{ left: `${shownX}%` }} />
              <span className={cn("absolute size-2.5 -translate-1/2 rounded-full ring-2 ring-background", over(shown.value) ? "bg-destructive" : "bg-chart-1")} style={{ left: `${shownX}%`, top: `${y(shown.value)}%` }} />
              <ChartTip title={when(shown.time)} rows={[{ value: write(shown.value), name: over(shown.value) ? "Over the limit" : undefined }]} transform={`translate(calc(${shownX}cqw ${shownX > 50 ? "- 100% - 12px" : "+ 12px"}), 0)`} />
            </>
          )}
        </div>
      </div>
      <div aria-hidden="true" className="flex shrink-0 gap-3 pt-3 whitespace-nowrap text-muted-foreground tabular-nums">
        {/* Repeats the scale without showing it, so the words start where the drawing starts. */}
        <div className="invisible grid h-0">
          {writeTicks(ticks, locale, format).map((tick) => (
            <span key={tick} className="h-0">
              {tick}
            </span>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 justify-between gap-3">
          <span>{ago(end - span)} ago</span>
          {/* The name of the limit stands here, because the chart moves and would run behind it. */}
          {limit && (
            <span className="flex items-center gap-2 text-foreground">
              <span className="w-4 border-b border-dashed border-destructive" />
              {`${limit.label} ${write(limit.value)}`}
            </span>
          )}
          <span>{paused ? "Paused" : "Now"}</span>
        </div>
      </div>
      <ChartTable caption={label} head={["Time", "Value"]} rows={visible.map(({ time, value }) => [when(time), write(value)])} />
    </figure>
  );
}
