"use client";

import { type ComponentProps, type KeyboardEvent, type PointerEvent, useRef } from "react";
import { AreaChartZoom } from "@/components/presets/area-chart-zoom";
import { type Candle, getAverage, getTimeMarks, groupCandles, pickUnit, writeTime } from "@/components/presets/candlestick-chart-math";
import { Candles, placeTip, VolumeBars } from "@/components/presets/candlestick-chart-marks";
import { useCandleView } from "@/components/presets/candlestick-chart-view";
import { getTicks, writeTicks } from "@/components/presets/chart-math";
import { ChartTable, ChartTip, LineMark, useScrub, useTween } from "@/components/presets/chart-parts";
import { textWidth, useSize } from "@/components/presets/chart-scale";
import { cn } from "@/lib/utils";

export type { Candle };

const words = { open: "Open", high: "High", low: "Low", close: "Close", volume: "Volume", time: "Time", reset: "Reset zoom", empty: "No prices yet", week: (day: string) => `Week of ${day}` };

export interface CandlestickChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "Share price of Alder Cloud". Screen readers say it. */
  label: string;
  /** The candles, oldest first. */
  data: Candle[];
  /** How many of the newest candles are in view. Without it, all are. A new number moves the chart there. */
  show?: number;
  /** Lets people look closer or further back, and adds a strip below the chart. */
  zoom?: boolean;
  /** A line with the average close of the last so many candles, and its name, such as "Average of 20 days". */
  average?: { count: number; name: string };
  /** How to write the prices, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  /** Your own words, such as for another language. */
  names?: Partial<typeof words>;
}

export function CandlestickChart({ label, data, show = data.length, zoom = false, average, format, locale = "en-US", names, className, ...props }: CandlestickChartProps) {
  const text = { ...words, ...names };
  const plot = useRef<HTMLDivElement>(null);
  const { width, height, ref: measure } = useSize({ width: 800, height: 320 });
  const { view, held, last, isMoved, change, zoom: zoomBy, move, follow, reset } = useCandleView({ count: data.length, show, smallest: 10, enabled: zoom, plot });

  // More candles than fit become one for each week or month, so they never turn into a blur.
  const unit = pickUnit(data, width / (view[1] - view[0] + 1));
  const all = groupCandles(data, unit);
  const inView = all.filter(({ from, to }) => to >= view[0] - 0.5 && from <= view[1] + 0.5);
  const averages = average ? getAverage(data, average.count) : [];
  const seen = averages.slice(Math.floor(view[0]), Math.ceil(view[1]) + 1).filter((value) => value !== undefined);
  const lowest = Math.min(...inView.map(({ low }) => low), ...seen);
  const highest = Math.max(...inView.map(({ high }) => high), ...seen);
  const room = (highest - lowest || highest || 1) * 0.05;
  const mostVolume = Math.max(...inView.map(({ volume = 0 }) => volume), 0);

  const place = useTween({ start: view[0], end: view[1] + 1 }, held ? 0 : 300);
  const scale = useTween({ low: lowest - room, high: highest + room, volume: mostVolume }, 200);
  const [start, end] = held ? [view[0], view[1] + 1] : [place.start, place.end];
  const x = (index: number) => ((index - start) / (end - start)) * width;
  // The amounts have the lowest part of the drawing for themselves.
  const floor = mostVolume > 0 ? height * 0.78 : height;
  const y = (price: number) => ((scale.high - price) / (scale.high - scale.low)) * floor;
  const drawn = all.filter(({ from, to }) => to >= start - 1 && from <= end + 1).map((group) => ({ ...group, left: x(group.from), right: x(group.to + 1) }));

  const write = new Intl.NumberFormat(locale, format).format;
  const day = (time: string) => new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${time.slice(0, 10)}T00:00Z`));
  const amount = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format;
  const when = (candle: Candle) => writeTime(candle, unit, locale, text.week);
  const parts = (candle: Candle) => [
    { value: write(candle.open), name: text.open },
    { value: write(candle.high), name: text.high },
    { value: write(candle.low), name: text.low },
    { value: write(candle.close), name: text.close },
    ...(candle.volume === undefined ? [] : [{ value: amount(candle.volume), name: text.volume }]),
  ];
  const { active, setActive, slider } = useScrub({
    label,
    count: inView.length,
    start: inView.length - 1,
    describe: (index) => (inView[index] ? `${when(inView[index])}: ${parts(inView[index]).map(({ name, value }) => `${name} ${value}`).join(", ")}` : ""),
  });

  if (data.length === 0) {
    return (
      <figure data-slot="candlestick-chart" className={cn("grid h-96 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        {text.empty}
      </figure>
    );
  }

  const ticks = getTicks(lowest, highest, 5).filter((tick) => tick > lowest - room && tick < highest + room);
  const tickWords = writeTicks(ticks, locale, format);
  // As many names as fit beside each other.
  const marks = [36, 48, 64]
    .map((each) => getTimeMarks(data, Math.max(Math.ceil(start), 0), Math.min(Math.floor(end), last), Math.floor(width / each), locale))
    .find((list, at) => at === 2 || list.every(({ index, name }, place) => place === 0 || x(index) - x(list[place - 1].index) > (textWidth(name) + textWidth(list[place - 1].name)) / 2 + 10))!;
  const newest = data[last];
  const isNewestShown = newest.close >= lowest - room && newest.close <= highest + room;
  const shown = active === undefined ? undefined : inView[active];
  const middle = shown ? Math.min(Math.max((x(shown.from) + x(shown.to + 1)) / 2, 0), width) : 0;
  const line = averages.flatMap((value, index) => (value !== undefined && index >= start - 1 && index <= end + 1 ? [`${x(index + 0.5).toFixed(1)},${y(value).toFixed(1)}`] : []));

  function point(event: PointerEvent<HTMLDivElement>) {
    if (follow(event)) return setActive(undefined);
    if (event.type !== "pointerdown" && event.type !== "pointermove") return;
    const box = event.currentTarget.getBoundingClientRect();
    const index = view[0] + ((event.clientX - box.left) / box.width) * (view[1] - view[0] + 1);
    const at = inView.findIndex(({ to }) => index < to + 1);
    setActive(at < 0 ? inView.length - 1 : at);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const at = shown ? ((shown.from + shown.to) / 2 - view[0]) / (view[1] - view[0] || 1) : 1;
    const isLook = zoom && ["+", "=", "-", "_"].includes(event.key) && !event.ctrlKey && !event.metaKey;
    // The arrows go on past the edge, and the chart comes along.
    const past = zoom && event.key === "ArrowLeft" && active === 0 && view[0] > 0 ? -1 : zoom && event.key === "ArrowRight" && active === inView.length - 1 && view[1] < last ? 1 : 0;
    if (!isLook && !past) return slider.onKeyDown(event);
    event.preventDefault();
    if (past) move(past * (shown ? shown.to - shown.from + 1 : 1));
    else {
      zoomBy(event.key === "-" || event.key === "_" ? 1.5 : 1 / 1.5, Math.min(Math.max(at, 0), 1));
      setActive(undefined);
    }
  }

  // The names and the strip end where the drawing ends. For that they repeat the prices without showing them.
  const side = (
    <div aria-hidden="true" className="invisible grid h-0 ps-2 tabular-nums">
      {[...tickWords, write(newest.close)].map((word, index) => (
        <span key={index} className="h-0 px-1.5">
          {word}
        </span>
      ))}
    </div>
  );

  return (
    <figure data-slot="candlestick-chart" className={cn("relative flex h-96 w-full flex-col text-xs", className)} {...props}>
      {(average || zoom) && (
        <div className="mb-2 flex min-h-7 flex-wrap items-center justify-between gap-x-4 text-muted-foreground">
          {average && (
            <span className="flex items-center gap-2">
              <LineMark index={0} />
              {average.name}
            </span>
          )}
          {isMoved && (
            <button
              type="button"
              onClick={() => {
                reset();
                // This button goes away, so the keyboard continues at the chart.
                plot.current?.focus({ preventScroll: true });
              }}
              className="ms-auto h-7 cursor-pointer rounded-(--radius-button) bg-secondary px-3 font-medium text-secondary-foreground outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {text.reset}
            </button>
          )}
        </div>
      )}
      {/* Time always goes from left to right. */}
      <div dir="ltr" className="flex min-h-0 flex-1">
        <div
          {...slider}
          ref={plot}
          onKeyDown={onKeyDown}
          onPointerDown={point}
          onPointerMove={point}
          onPointerUp={point}
          onPointerCancel={(event) => {
            follow(event);
            slider.onPointerCancel();
          }}
          className={cn(
            "relative min-w-0 flex-1 cursor-crosshair touch-pan-y rounded-sm outline-ring select-none [container-type:size] focus-visible:outline-2 focus-visible:outline-offset-4",
            zoom && view[1] - view[0] < last && "active:cursor-grabbing",
          )}
        >
          <div ref={measure} aria-hidden="true" className="absolute inset-0 overflow-clip">
            {ticks.map((tick) => (
              <span key={tick} className="absolute inset-x-0 h-px bg-border" style={{ top: `${(y(tick) / height) * 100}%` }} />
            ))}
            {shown && <span className="absolute inset-y-0 rounded-sm bg-foreground/8" style={{ left: `${(x(shown.from) / width) * 100}%`, width: `${((x(shown.to + 1) - x(shown.from)) / width) * 100}%` }} />}
            <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="absolute inset-0 size-full" fill="none">
              {mostVolume > 0 && <VolumeBars candles={drawn} bottom={height} y={(value) => height - (value / (scale.volume || 1)) * height * 0.16} />}
              {isNewestShown && <line x2={width} y1={Math.floor(y(newest.close)) + 0.5} y2={Math.floor(y(newest.close)) + 0.5} strokeDasharray="2 3" className="stroke-foreground/50" />}
              <Candles candles={drawn} y={y} />
              <polyline points={line.join(" ")} strokeWidth="1.5" strokeLinejoin="round" className="stroke-chart-1" />
            </svg>
            {mostVolume > 0 && <span className="absolute bottom-[16%] left-0 pb-0.5 text-[0.6875rem] leading-4 text-muted-foreground">{text.volume}</span>}
          </div>
          {shown && <ChartTip title={when(shown)} rows={parts(shown)} transform={placeTip({ candles: drawn, y }, middle, { width: 148, height: 38 + parts(shown).length * 24 }, { width, height: floor })} />}
        </div>
        <div aria-hidden="true" className="relative text-muted-foreground tabular-nums">
          {side}
          {ticks.map((tick, index) => (
            <span key={tick} hidden={isNewestShown && Math.abs(y(tick) - y(newest.close)) < 17} className="absolute start-2 -translate-y-1/2 px-1.5 whitespace-nowrap" style={{ top: `${(y(tick) / height) * 100}%` }}>
              {tickWords[index]}
            </span>
          ))}
          {isNewestShown && (
            <span className="absolute start-2 -translate-y-1/2 rounded-sm bg-primary px-1.5 py-0.5 font-medium whitespace-nowrap text-primary-foreground" style={{ top: `${(y(newest.close) / height) * 100}%` }}>
              {write(newest.close)}
            </span>
          )}
        </div>
      </div>
      <div dir="ltr" aria-hidden="true" className="flex h-7 shrink-0 text-muted-foreground">
        <div className="relative flex-1">
          {marks.map(({ index, name }) => {
            // Names near the sides slide inward, so they never stick out.
            const [at, half] = [x(index + 0.5), textWidth(name) / 2];
            return (
              <span key={index} className="absolute top-2.5 -translate-x-1/2 whitespace-nowrap" style={{ left: `${(Math.min(Math.max(at, half), width - half) / width) * 100}%` }}>
                {name}
              </span>
            );
          })}
        </div>
        {side}
      </div>
      {zoom && last > 10 && (
        <div dir="ltr" className="mt-3 flex shrink-0">
          <AreaChartZoom
            names={data.map((candle) => writeTime(candle, "one", locale, text.week))}
            view={view}
            smallest={9}
            onViewChange={change}
            lines={[{ tone: "stroke-muted-foreground", points: strip(data) }]}
          />
          {side}
        </div>
      )}
      {zoom && last > 10 && (
        <div dir="ltr" aria-hidden="true" className="flex h-6 shrink-0 text-muted-foreground">
          <div className="flex flex-1 items-end justify-between gap-3 whitespace-nowrap">
            <span>{day(data[0].time)}</span>
            <span>{day(newest.time)}</span>
          </div>
          {side}
        </div>
      )}
      <ChartTable caption={label} head={[text.time, ...parts({ ...newest, volume: newest.volume ?? data.find(({ volume }) => volume !== undefined)?.volume }).map(({ name }) => name)]} rows={inView.map((candle) => [when(candle), ...parts(candle).map(({ value }) => value)])} />
    </figure>
  );
}

/** The closing prices over the whole time, in a box of 100 by 100. */
function strip(data: Candle[]) {
  const closes = data.map(({ close }) => close);
  const [low, high] = [Math.min(...closes), Math.max(...closes)];
  return closes.map((close, index) => `${((index / (closes.length - 1)) * 100).toFixed(2)},${(100 - ((close - low) / (high - low || 1)) * 100).toFixed(1)}`).join(" ");
}
