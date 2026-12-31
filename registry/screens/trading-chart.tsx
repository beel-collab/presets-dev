"use client";

import { type KeyboardEvent, type PointerEvent, type ReactNode, useRef } from "react";
import { Candles, VolumeBars } from "@/components/presets/candlestick-chart-marks";
import { groupCandles, pickUnit } from "@/components/presets/candlestick-chart-math";
import { getTicks, writeTicks } from "@/components/presets/chart-math";
import { useScrub } from "@/components/presets/chart-parts";
import { useSize } from "@/components/presets/chart-scale";
import { Change, money } from "@/components/presets/trading-lists";
import { currency, locale, type Moment, toCandles } from "@/components/presets/trading-math";
import { cn } from "@/lib/utils";

const date = new Intl.DateTimeFormat(locale, { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
const clock = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
const shortHour = new Intl.DateTimeFormat(locale, { hour: "numeric", timeZone: "UTC" });
const shortDay = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" });
const amount = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });
const shortMonth = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });

const instant = ({ at }: Moment) => new Date(`${at}Z`);

export interface ChartLine {
  label: string;
  price: number;
}

export interface TradingChartProps {
  name: string;
  moments: Moment[];
  /** The changes are compared with this price. */
  from: number;
  /** Such as "today". */
  rangeName: string;
  isShort: boolean;
  look: "line" | "candles";
  /** Prices that matter to the reader, such as what they paid. */
  lines: ChartLine[];
  /** The order people are writing. Its line can be dragged. */
  order?: ChartLine;
  onOrderPrice: (price: number) => void;
  /** Goes beside the price. */
  children?: ReactNode;
}

const fadeIn = "transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0";

/** The price over time. The order that people write is a line in it, which they can drag to the price they want. */
export function TradingChart({ name, moments, from, rangeName, isShort, look, lines, order, onOrderPrice, children }: TradingChartProps) {
  const plot = useRef<HTMLDivElement>(null);
  const last = moments.length - 1;
  const prices = moments.map(({ price }) => price);
  const { width, height, ref: measure } = useSize({ width: 640, height: 320 });
  const candles = toCandles(moments);
  // Too many candles become one for each hour or week, so they never turn into a blur.
  const unit = candles && pickUnit(candles, width / candles.length);
  const groups = candles && unit ? groupCandles(candles, unit) : [];
  const isCandles = look === "candles" && groups.length > 0;
  // The same for the line and the candles, so nothing jumps when people switch.
  const [lowest, highest] = [Math.min(...prices, ...groups.map(({ low }) => low)), Math.max(...prices, ...groups.map(({ high }) => high))];
  // Some room above and below, so there is a place for the order.
  const room = Math.max((highest - lowest) * 0.18, highest * 0.012);
  const [low, high] = [Math.max(lowest - room, 0), highest + room];
  const y = (price: number) => ((high - price) / (high - low)) * 100;
  const x = (index: number) => ((index + 0.5) / moments.length) * 100;
  const fits = (price: number) => price >= low && price <= high;

  // In one format, browsers and servers would not agree on the word between the day and the time.
  const writeAt = (moment: Moment) => !moment.at ? "Now" : `${date.format(instant(moment))}${isShort ? `, ${clock.format(instant(moment))}` : ""}`;
  // People go from candle to candle, or from price to price.
  const stops = isCandles ? groups.map(({ from, to }) => ({ from, to })) : moments.map((_, index) => ({ from: index, to: index }));
  const writeStop = (stop: number) => {
    const moment = moments[stops[stop].from];
    const more = stops[stop].from < stops[stop].to;
    return more && unit === "week" ? `Week of ${shortDay.format(instant(moment))}` : writeAt(moment);
  };
  const { active, setActive, slider } = useScrub({
    label: `Price of ${name}`,
    count: stops.length,
    start: stops.length - 1,
    describe: (stop) => {
      if (!stops[stop]) return "";
      const facts = isCandles ? `, open ${money(groups[stop].open)}, high ${money(groups[stop].high)}, low ${money(groups[stop].low)}` : "";
      return `${writeStop(stop)}, ${money(prices[stops[stop].to])}${facts}`;
    },
  });
  const at = active === undefined ? last : stops[active].to;
  const shown = active === undefined ? undefined : isCandles ? groups[active] : groups.find(({ from, to }) => from <= at && at <= to);
  // Without a finger or a mouse on the chart, these are the numbers of the whole time in view.
  const seen = shown ? [shown] : groups;
  const mostVolume = Math.max(...groups.map(({ volume = 0 }) => volume), 0);
  const facts = groups.length
    ? [
        { name: "Open", value: money(seen[0].open) },
        { name: "High", value: money(Math.max(...seen.map(({ high }) => high))) },
        { name: "Low", value: money(Math.min(...seen.map(({ low }) => low))) },
        ...(mostVolume ? [{ name: "Volume", value: amount.format(seen.reduce((sum, { volume = 0 }) => sum + volume, 0)) }] : []),
      ]
    : [];
  const marks = groups.map((group) => ({ ...group, left: (group.from / moments.length) * width, right: ((group.to + 1) / moments.length) * width }));

  const all = getTicks(low / 100, high / 100, 4);
  const ticks = all.filter((tick) => tick * 100 > low + (high - low) * 0.03 && tick * 100 < high - (high - low) * 0.03);
  // Two prices on the right never lie on each other. The order comes first, then the price of now, then the lines.
  const near = (one: number, other: number) => Math.abs(y(one) - y(other)) < 7;
  const isLastHidden = order !== undefined && Math.abs(y(order.price) - y(prices[last])) < 9;
  const priced = lines.filter(({ price }) => fits(price) && !near(price, prices[last]) && !(order && Math.abs(y(price) - y(order.price)) < 9)).map(({ price }) => price);
  /** All names start at the left edge. Only one that would lie on another name moves to the right. */
  const placeOf = (price: number, index: number) => [...(order ? [order.price] : []), ...lines.slice(0, index).map((line) => line.price)].filter((other) => fits(other) && near(price, other)).length;
  const tickWords = writeTicks(ticks, locale, { style: "currency", currency });
  const path = prices.map((price, index) => `${index ? "L" : "M"}${x(index).toFixed(2)} ${y(price).toFixed(2)}`).join("");

  // A word below the chart wherever a new hour, day or month starts, but never too many.
  const part = (moment: Moment) => (last < 60 && isShort ? moment.at.slice(0, 13) : isShort || last < 40 ? moment.at.slice(0, 10) : moment.at.slice(0, 7));
  const starts = moments.flatMap((moment, index) => (index > 0 && part(moment) !== part(moments[index - 1]) ? [index] : []));
  const every = Math.ceil(starts.length / 6);
  const words = last < 60 && isShort ? shortHour : isShort || last < 40 ? shortDay : shortMonth;
  const labels = starts.filter((index, place) => place % every === 0 && x(index) > 4 && x(index) < 94);

  function follow(event: PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const index = ((event.clientX - box.left) / box.width) * moments.length;
    const stop = stops.findIndex(({ to }) => index < to + 1);
    setActive(stop < 0 ? stops.length - 1 : stop);
  }

  return (
    <figure className="min-w-0 @3xl/trading:flex @3xl/trading:flex-1 @3xl/trading:flex-col">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 px-4">
        <p className="flex flex-wrap items-baseline gap-x-2.5">
          <span data-price className="text-3xl font-semibold tracking-tight tabular-nums">
            {money(prices[at])}
          </span>
          <span className="flex flex-wrap items-center gap-x-1.5 text-sm">
            <Change amount={prices[at] - from} share={from ? prices[at] / from - 1 : 0} />
            <span className="text-muted-foreground">{active === undefined ? rangeName : writeStop(active)}</span>
          </span>
        </p>
        {children}
      </div>
      {facts.length > 0 && (
        <dl className="mt-3 grid auto-cols-fr grid-flow-col gap-x-2 px-4 text-xs tabular-nums @xl/desk:mt-2 @xl/desk:flex @xl/desk:gap-x-5">
          {facts.map((fact) => (
            <div key={fact.name} className="@xl/desk:flex @xl/desk:gap-1.5">
              <dt className="text-muted-foreground">{fact.name}</dt>
              <dd className="font-medium">{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-3 pr-18 @3xl/trading:flex @3xl/trading:flex-1 @3xl/trading:flex-col @3xl/trading:pl-4">
        <div ref={plot} className="relative h-64 @3xl/trading:h-auto @3xl/trading:min-h-64 @3xl/trading:flex-1">
          {ticks.map((tick, index) => (
            <div key={tick} aria-hidden="true" className="absolute inset-x-0 border-t border-border/60" style={{ top: `${y(tick * 100)}%` }}>
              <span hidden={[prices[last], ...priced].some((price) => near(tick * 100, price))} className="absolute left-full -translate-y-1/2 pl-2 text-xs whitespace-nowrap text-muted-foreground tabular-nums">{tickWords[index]}</span>
            </div>
          ))}
          <div
            {...slider}
            onPointerDown={follow}
            onPointerMove={follow}
            className="absolute inset-0 cursor-crosshair touch-pan-y outline-ring focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {isCandles && active !== undefined && <span aria-hidden="true" className="absolute inset-y-0 bg-foreground/8" style={{ left: `${(stops[active].from / moments.length) * 100}%`, width: `${((stops[active].to - stops[active].from + 1) / moments.length) * 100}%` }} />}
            <div ref={measure} aria-hidden="true" className="absolute inset-0">
              {isCandles && (
                <svg key={`${name} ${rangeName}`} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className={cn("size-full overflow-visible *:opacity-75", fadeIn)}>
                  <Candles candles={marks} y={(price) => (y(price) / 100) * height} />
                </svg>
              )}
            </div>
            {!isCandles && (
              <svg key={`${name} ${rangeName}`} viewBox="0 0 100 100" preserveAspectRatio="none" className={cn("size-full overflow-visible text-chart-1", fadeIn)} aria-hidden="true">
                <path d={`${path}L${x(last)} 100L${x(0)} 100Z`} fill="currentColor" fillOpacity="0.08" />
                <path d={path} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              </svg>
            )}
            {!isCandles && active !== undefined && <span aria-hidden="true" className="absolute inset-y-0 w-px bg-primary/40" style={{ left: `${x(at)}%` }} />}
            {!isCandles && <span aria-hidden="true" className="absolute size-3 -translate-1/2 rounded-full bg-foreground ring-2 ring-card" style={{ left: `${x(at)}%`, top: `${y(prices[at])}%` }} />}
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 border-t border-dotted border-muted-foreground" style={{ top: `${y(prices[last])}%` }}>
            {/* The tag of the order says nearly the same when it is this close. */}
            <span hidden={isLastHidden} className="absolute left-full ml-0.5 -translate-y-1/2 rounded-sm bg-secondary px-1 py-0.5 text-xs font-medium whitespace-nowrap text-secondary-foreground tabular-nums">{money(prices[last])}</span>
          </div>
          {lines.map(({ label, price }, index) =>
            fits(price) ? (
              <div key={`${label} ${price}`} className="pointer-events-none absolute inset-x-0 z-20 border-t border-dashed border-muted-foreground/60" style={{ top: `${y(price)}%` }}>
                {/* Above its line, so it does not lie on the first candles. */}
                <span className="absolute bottom-px rounded-sm bg-card/80 px-1.5 py-0.5 text-xs font-medium whitespace-nowrap tabular-nums" style={{ left: `${placeOf(price, index) * 6.5}rem` }}>
                  {label}
                </span>
                {priced.includes(price) && <span className="absolute left-full -translate-y-1/2 pl-2 text-xs font-medium whitespace-nowrap tabular-nums">{money(price)}</span>}
              </div>
            ) : null,
          )}
          {order && <OrderLine {...order} low={low} high={high} plot={plot} onPrice={onOrderPrice} />}
        </div>
        {mostVolume > 0 && (
          <div aria-hidden="true" onPointerDown={follow} onPointerMove={follow} onPointerLeave={slider.onPointerLeave} className="relative mt-3 h-10 shrink-0 cursor-crosshair touch-pan-y">
            <svg viewBox={`0 0 ${width} 40`} preserveAspectRatio="none" className="size-full">
              <VolumeBars candles={marks} bottom={40} y={(value) => 40 - (value / mostVolume) * 36} className="*:fill-foreground/15" />
            </svg>
          </div>
        )}
        <div aria-hidden="true" className="relative mt-2 h-4 text-xs text-muted-foreground">
          {labels.map((index) => (
            <span key={index} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${x(index)}%` }}>
              {words.format(instant(moments[index]))}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}

interface OrderLineProps extends ChartLine {
  low: number;
  high: number;
  plot: React.RefObject<HTMLDivElement | null>;
  onPrice: (price: number) => void;
}

function OrderLine({ label, price, low, high, plot, onPrice }: OrderLineProps) {
  const shown = Math.min(Math.max(price, low), high);
  /** Round prices, about as fine as the hand can be. */
  const step = [1, 5, 10, 25, 50, 100, 500, 1000].findLast((size) => size <= Math.max((high - low) / 150, 1)) ?? 1;

  function drag(event: PointerEvent<HTMLElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId) || !plot.current) return;
    const { top, height } = plot.current.getBoundingClientRect();
    const place = Math.min(Math.max((event.clientY - top) / height, 0), 1);
    onPrice(Math.max(Math.round((high - place * (high - low)) / step) * step, 1));
  }

  function onKeyDown(event: KeyboardEvent) {
    const steps = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[event.key];
    if (!steps) return;
    event.preventDefault();
    onPrice(Math.max(price + steps * step, 1));
  }

  return (
    <div className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-primary" style={{ top: `${((high - shown) / (high - low)) * 100}%` }}>
      <span className="absolute bottom-0 left-0 rounded-sm bg-primary px-1.5 py-0.5 text-xs font-medium whitespace-nowrap text-primary-foreground tabular-nums">{label}</span>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Price of the order"
        aria-orientation="vertical"
        aria-valuemin={1}
        aria-valuemax={Math.round(Math.max(high, price))}
        aria-valuenow={price}
        aria-valuetext={money(price)}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
        onPointerMove={drag}
        // The whole line can be taken, not only the price at its end.
        className="group pointer-events-auto absolute -inset-y-3 left-0 -right-18 cursor-ns-resize touch-none outline-none"
      >
        <span
          className={cn(
            "absolute top-1/2 right-6 flex h-6 -translate-y-1/2 items-center gap-1 rounded-sm bg-primary px-1.5 text-xs font-medium text-primary-foreground tabular-nums outline-ring transition-[scale]",
            "group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-active:scale-105 motion-reduce:transition-none",
          )}
        >
          <svg viewBox="0 0 8 12" className="h-3 w-2 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m1.5 4 2.5-2.5L6.5 4M1.5 8 4 10.5 6.5 8" />
          </svg>
          {money(price)}
        </span>
      </div>
    </div>
  );
}
