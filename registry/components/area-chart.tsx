"use client";

import { type ComponentProps, type PointerEvent, useRef, useState } from "react";
import { AreaChartZoom, type View } from "@/components/presets/area-chart-zoom";
import { getTicks, smallestStep, writeTicks } from "@/components/presets/chart-math";
import { ChartTable, ChartTip, LineMark, seriesFill, seriesLine, Swatch, useScrub, useTween } from "@/components/presets/chart-parts";
import { cn } from "@/lib/utils";

export interface AreaChartPoint {
  /** The day, week or month, such as "Mar 4". */
  label: string;
  /** One number for each series. Use null when there is no number. The area stops there. */
  values: (number | null)[];
}

export interface AreaChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "Visits by source". Screen readers say it. */
  label: string;
  /** The moments, oldest first. */
  data: AreaChartPoint[];
  /** The names of the series, in the same order as the numbers. */
  series: string[];
  /** Puts the series on top of each other. Use it when they add up to a whole. */
  stacked?: boolean;
  /** Adds a strip below the chart to look at a part of the time. */
  zoom?: boolean;
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

function Mark({ index, stacked }: { index: number; stacked: boolean }) {
  return stacked ? <Swatch index={index} /> : <LineMark index={index} />;
}

export function AreaChart({ label, data, series, stacked = false, zoom = false, format, locale = "en-US", className, ...props }: AreaChartProps) {
  const [hidden, setHidden] = useState<string[]>([]);
  const [chosen, setChosen] = useState<View>();
  const [held, setHeld] = useState(false);
  const plot = useRef<HTMLDivElement>(null);

  const last = Math.max(data.length - 1, 0);
  const smallest = Math.min(4, last);
  const to = Math.min(chosen?.[1] ?? last, last);
  const view: View = [Math.max(Math.min(chosen?.[0] ?? 0, to - smallest), 0), to];
  const [first, end] = [Math.ceil(view[0]), Math.floor(view[1])];

  const visible = series.map((name) => !hidden.includes(name));
  const write = new Intl.NumberFormat(locale, format).format;
  const read = (value?: number | null) => (typeof value === "number" ? write(value) : "No number");
  const total = ({ values }: AreaChartPoint) => write(values.reduce<number>((sum, value, index) => sum + (visible[index] ? (value ?? 0) : 0), 0));
  /** The height of each series at one moment. In a stacked chart that includes the ones below it. */
  function heights(values: (number | null | undefined)[], weights: number[]) {
    let below = 0;
    return series.map((_, index) => {
      const value = values[index];
      if (typeof value !== "number") return null;
      const from = stacked ? below : 0;
      const size = value * (stacked ? weights[index] : 1);
      if (stacked) below += size;
      return { from, to: from + size };
    });
  }
  const highest = (points: AreaChartPoint[]) =>
    Math.max(0, ...points.flatMap(({ values }) => heights(values, visible.map(Number)).map((height, index) => (height && visible[index] ? height.to : 0))));
  const ticks = getTicks(0, highest(data.slice(first, end + 1)), 4, smallestStep(locale, format));

  const target: Record<string, number> = { top: ticks[ticks.length - 1], start: view[0], end: view[1] };
  series.forEach((name, index) => (target[`on ${name}`] = Number(visible[index])));
  data.forEach(({ values }, moment) => values.forEach((value, index) => typeof value === "number" && (target[`${series[index]} ${moment}`] = value)));
  const now = useTween(target, held ? 0 : 300);
  const [start, stop] = held ? view : [now.start, now.end];

  const { active, setActive, slider } = useScrub({
    label,
    count: end - first + 1,
    start: end - first,
    describe: (index) => {
      const point = data[first + index];
      if (!point) return "";
      const parts = series.flatMap((name, at) => (visible[at] ? [`${name} ${read(point.values[at])}`] : []));
      if (stacked && parts.length > 1) parts.push(`total ${total(point)}`);
      return `${point.label}: ${parts.join(", ")}`;
    },
  });

  if (!data.some(({ values }) => values.some((value) => typeof value === "number"))) {
    return (
      <figure data-slot="area-chart" className={cn("grid h-72 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        No numbers yet
      </figure>
    );
  }

  const x = (moment: number) => (last === 0 ? 50 : ((moment - start) / (stop - start || 1)) * 100);
  const y = (number: number) => 100 - (number / now.top) * 100;
  const weights = series.map((name) => now[`on ${name}`]);
  // Only what can be seen is drawn, with one moment more on each side.
  const [low, high] = [Math.max(Math.floor(start) - 1, 0), Math.min(Math.ceil(stop) + 1, last)];

  /** For each series, one shape for each stretch of moments that have a number. */
  const stretches = series.map(() => [[]] as { x: number; from: number; to: number }[][]);
  for (let moment = low; moment <= high; moment++) {
    const values = series.map((name, index) => (typeof data[moment].values[index] === "number" ? now[`${name} ${moment}`] : null));
    heights(values, weights).forEach((height, index) => {
      const found = stretches[index];
      if (height) found[found.length - 1].push({ x: x(moment), from: y(height.from), to: y(height.to) });
      else if (found[found.length - 1].length) found.push([]);
    });
  }

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const moment = Math.round(view[0] + ((event.clientX - box.left) / box.width) * (view[1] - view[0]));
    setActive(Math.min(Math.max(moment, first), end) - first);
  }

  const moment = active === undefined ? undefined : first + active;
  const every = Math.max(Math.ceil((view[1] - view[0]) / 6), 1);
  // In a stacked chart the names and the box start with the top part, as it is drawn.
  const names = series.map((_, at) => (stacked ? series.length - 1 - at : at)).map((index) => ({ name: series[index], index }));
  const listed = names.map(({ index }) => index).filter((index) => visible[index]);

  // The strip has its own scale, from its lowest to its highest number, so changes stay visible in so little height.
  const overview = listed.map((index) => ({ index, points: data.map(({ values }) => heights(values, visible.map(Number))[index]?.to) }));
  const known = overview.flatMap(({ points }) => points.filter((height) => height !== undefined));
  const [floor, ceiling] = [Math.min(...known), Math.max(...known)];

  // The names and the strip start where the drawing starts. For that they repeat the scale without showing it.
  const scale = (
    <div aria-hidden="true" className="invisible grid h-0 text-right tabular-nums">
      {writeTicks(ticks, locale, format).map((tick) => (
        <span key={tick} className="h-0">
          {tick}
        </span>
      ))}
    </div>
  );

  return (
    <figure data-slot="area-chart" className={cn("@container relative flex h-72 w-full flex-col text-xs", className)} {...props}>
      <div className="mb-3 flex min-h-7 flex-wrap items-center gap-x-1 gap-y-1">
        {names.map(({ name, index }) => (
          <button
            key={name}
            type="button"
            aria-pressed={visible[index]}
            onClick={() => setHidden(visible[index] ? [...hidden, name] : hidden.filter((other) => other !== name))}
            className={cn(
              "flex h-7 cursor-pointer items-center gap-2 rounded-(--radius-button) px-2 text-muted-foreground outline-ring transition-colors first:-ml-2 hover:bg-accent hover:text-foreground focus-visible:outline-2",
              !visible[index] && "line-through [&>:first-child]:opacity-30",
            )}
          >
            <Mark index={index} stacked={stacked} />
            {name}
          </button>
        ))}
        {chosen && end - first < last && (
          <button
            type="button"
            onClick={() => {
              setChosen(undefined);
              // This button goes away, so the keyboard continues at the chart.
              plot.current?.focus({ preventScroll: true });
            }}
            className="ml-auto h-7 cursor-pointer rounded-(--radius-button) px-2 text-foreground outline-ring transition-colors hover:bg-accent focus-visible:outline-2"
          >
            Show all
          </button>
        )}
      </div>
      <div className="flex min-h-0 flex-1 gap-3 pt-2">
        <div aria-hidden="true" className={cn("grid text-right text-muted-foreground tabular-nums", listed.length === 0 && "invisible")}>
          {writeTicks(ticks, locale, format).map((tick, index) => (
            <span key={ticks[index]} className="relative flex h-0 items-center justify-end [grid-area:1/1]" style={{ top: `${y(ticks[index])}%` }}>
              {tick}
            </span>
          ))}
        </div>
        <div
          {...slider}
          ref={plot}
          onPointerDown={point}
          onPointerMove={point}
          className="relative min-w-0 flex-1 cursor-crosshair touch-pan-y rounded-sm outline-ring select-none [container-type:size] focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          {ticks.map((tick) => (
            <span key={tick} className="absolute inset-x-0 h-px bg-border" style={{ top: `${y(tick)}%` }} />
          ))}
          <div className="absolute inset-0 overflow-x-clip" aria-hidden="true">
            {stretches.map((found, index) =>
              found
                .filter((points) => points.length > 1)
                .map((points, at) => (
                  <div
                    key={`${series[index]} ${at}`}
                    className={cn("absolute inset-0", seriesFill(index))}
                    style={{
                      opacity: weights[index] * (stacked ? 0.25 : 0.2),
                      maskImage: stacked ? undefined : "linear-gradient(black, transparent)",
                      clipPath: `polygon(${[...points.map((p) => `${p.x}% ${p.to}%`), ...points.toReversed().map((p) => `${p.x}% ${p.from}%`)].join()})`,
                    }}
                  />
                )),
            )}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" fill="none">
              {stretches.map((found, index) =>
                found
                  .filter((points) => points.length)
                  .map((points, at) => (
                    <polyline
                      key={`${series[index]} ${at}`}
                      // A number with no neighbors is a dot: a line with no length and round ends.
                      points={(points.length === 1 ? [points[0], points[0]] : points).map((p) => `${p.x},${p.to}`).join(" ")}
                      strokeWidth={points.length === 1 ? 6 : stop - start > 100 ? 1.5 : 2}
                      strokeDasharray={points.length === 1 || stacked ? undefined : seriesLine(index).dash}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                      className={seriesLine(index).tone}
                      opacity={weights[index]}
                    />
                  )),
              )}
            </svg>
          </div>
          {listed.length === 0 && <p className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">Pick a series to show</p>}
          {moment !== undefined && listed.length > 0 && (
            <>
              <span className="absolute inset-y-0 w-px bg-foreground/40" style={{ left: `${x(moment)}%` }} />
              {heights(data[moment].values, visible.map(Number)).map(
                (height, index) =>
                  height &&
                  visible[index] && (
                    <span key={series[index]} className={cn("absolute size-2.5 -translate-1/2 rounded-full ring-2 ring-background", seriesFill(index))} style={{ left: `${x(moment)}%`, top: `${y(height.to)}%` }} />
                  ),
              )}
              <ChartTip
                title={data[moment].label}
                transform={`translate(calc(${x(moment)}cqw ${x(moment) > 50 ? "- 100% - 12px" : "+ 12px"}), 0)`}
                rows={[
                  ...listed.map((index) => ({ value: read(data[moment].values[index]), name: series[index], mark: <Mark index={index} stacked={stacked} /> })),
                  ...(stacked && listed.length > 1 ? [{ value: total(data[moment]), name: "Total" }] : []),
                ]}
              />
            </>
          )}
        </div>
      </div>
      <div aria-hidden="true" className="flex h-8 shrink-0 gap-3 text-muted-foreground">
        {scale}
        <div className="relative flex-1">
          {data.map(({ label: name }, index) => {
            const place = x(index);
            if (index % every !== 0 || place < -0.01 || place > 100.01) return null;
            // Names near the sides slide inward, so they never stick out.
            const shift = last === 0 ? 50 : place < 8 ? place * 6.25 : place > 92 ? 100 - (100 - place) * 6.25 : 50;
            return (
              <span
                key={`${name} ${index}`}
                className={cn("absolute top-3 whitespace-nowrap", (index / every) % 2 === 1 && "@max-md:hidden")}
                style={{ left: `${place}%`, transform: `translateX(-${shift}%)` }}
              >
                {name}
              </span>
            );
          })}
        </div>
      </div>
      {zoom && last > 4 && (
        <div className="mt-2 flex shrink-0 gap-3">
          {scale}
          <AreaChartZoom
            names={data.map(({ label: name }) => name)}
            view={view}
            smallest={smallest}
            onViewChange={(next, moving) => {
              setChosen(next);
              setHeld(moving);
            }}
            lines={overview.map(({ index, points }) => ({
              tone: seriesLine(index).tone,
              points: points.flatMap((height, at) => (height === undefined ? [] : `${(at / last) * 100},${100 - ((height - floor) / (ceiling - floor || 1)) * 100}`)).join(" "),
            }))}
          />
        </div>
      )}
      <ChartTable
        caption={label}
        head={["Time", ...series, ...(stacked ? ["Total"] : [])]}
        rows={data.map((row) => [row.label, ...series.map((_, index) => read(row.values[index])), ...(stacked ? [total(row)] : [])])}
      />
    </figure>
  );
}
