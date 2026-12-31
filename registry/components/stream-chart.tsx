"use client";

import { type ComponentProps, type MouseEvent, type PointerEvent, useState } from "react";
import { getTicks, smallestStep, writeTicks } from "@/components/presets/chart-math";
import { ChartTable, ChartTip, seriesLine, Swatch, useScrub, useTween } from "@/components/presets/chart-parts";
import { moveApart, textWidth, useSize } from "@/components/presets/chart-scale";
import { cn } from "@/lib/utils";

export interface StreamChartPoint {
  /** The day, week or month, such as "Mar 2026". */
  label: string;
  /** One number for each series, 0 or more. */
  values: number[];
}

export interface StreamChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "Support questions by topic". Screen readers say it. */
  label: string;
  /** The moments, oldest first. */
  data: StreamChartPoint[];
  /** The names of the layers from top to bottom, in the same order as the numbers. Up to six. */
  series: string[];
  /** The layer that is in focus first. */
  defaultFocus?: string;
  onFocusChange?: (series: string | undefined) => void;
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

/** Joins points with a soft line. At every top and bottom it is level, so it never goes above or below the real numbers. */
function curve(points: [number, number][]) {
  const steps = points.slice(1).map(([x, y], index) => (y - points[index][1]) / (x - points[index][0]));
  const slopes = points.map((_, index) => {
    const [before, after] = [steps[index - 1] ?? steps[index] ?? 0, steps[index] ?? steps[index - 1] ?? 0];
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
  return points
    .map(([x, y], index) => {
      if (index === 0) return `${x.toFixed(2)} ${y.toFixed(2)}`;
      const [fromX, fromY] = points[index - 1];
      const third = (x - fromX) / 3;
      return `C${[fromX + third, fromY + slopes[index - 1] * third, x - third, y - slopes[index] * third, x, y].map((number) => number.toFixed(2)).join(" ")}`;
    })
    .join("");
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export function StreamChart({ label, data, series, defaultFocus, onFocusChange, format, locale = "en-US", className, ...props }: StreamChartProps) {
  const [focus, setFocus] = useState(defaultFocus);
  const { width, height, ref } = useSize({ width: 640, height: 260 });
  const chosen = focus === undefined ? -1 : series.indexOf(focus);
  const last = data.length - 1;

  const amounts = data.map(({ values }) => series.map((_, index) => Math.max(values[index] ?? 0, 0)));
  const most = Math.max(...amounts.map(sum), 0) || 1;
  const ticks = getTicks(0, chosen < 0 ? most : Math.max(...amounts.map((row) => row[chosen]), 0) || 1, 4, smallestStep(locale, format));
  const top = ticks[ticks.length - 1];
  /** The upper and lower side of every layer at one moment, in percent of the height. */
  function layers(row: number[]) {
    if (chosen < 0) {
      // Around the middle, so the whole gets thicker and thinner and no layer is pushed only one way.
      let at = 50 - (sum(row) / most) * 48;
      return row.map((amount) => [at, (at += (amount / most) * 96)]);
    }
    // The one in focus stands on the ground line and fills the height. The others move up and out.
    const sides: number[][] = [];
    let at = 100 - (row[chosen] / top) * 100;
    sides[chosen] = [at, 100];
    for (const index of [...row.keys()].reverse()) {
      if (index === chosen) continue;
      sides[index] = [at - (row[index] / top) * 100, at];
      at = sides[index][0];
    }
    return sides;
  }
  const target: Record<string, number> = {};
  const goal = amounts.map(layers);
  goal.forEach((sides, moment) => sides.forEach(([from, to], index) => Object.assign(target, { [`${index} ${moment} a`]: from, [`${index} ${moment} b`]: to })));
  const now = useTween(target, 450);

  const x = (moment: number) => (last < 1 ? 50 : (moment / last) * 100);
  const write = new Intl.NumberFormat(locale, format).format;
  const share = new Intl.NumberFormat(locale, { style: "percent" }).format;
  const { active, setActive, slider } = useScrub({
    label,
    count: data.length,
    start: last,
    describe: (index) => (data[index] ? `${data[index].label}: ${series.map((name, at) => `${name} ${write(amounts[index][at])}`).join(", ")}, total ${write(sum(amounts[index]))}` : ""),
  });

  if (!amounts.some((row) => sum(row) > 0)) {
    return (
      <figure data-slot="stream-chart" className={cn("grid h-80 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        No numbers yet
      </figure>
    );
  }

  function pick(index: number) {
    const next = index === chosen ? undefined : series[index];
    setFocus(next);
    onFocusChange?.(next);
  }

  /** The place where a name has the most room inside its layer. */
  const names = series.map((name, index) => {
    const reach = (textWidth(name) / 2 + 8) / (width / Math.max(last, 1));
    let best = { room: 0, moment: 0, y: 0 };
    for (let moment = Math.ceil(reach); moment <= last - reach; moment++) {
      const under = goal.slice(Math.floor(moment - reach), Math.ceil(moment + reach) + 1).map((sides) => sides[index]);
      const [from, to] = [Math.max(...under.map(([side]) => side)), Math.min(...under.map(([, side]) => side))];
      if (to - from > best.room) best = { room: to - from, moment, y: (from + to) / 2 };
    }
    return (best.room / 100) * height >= 16 ? best : undefined;
  });

  function find(event: PointerEvent<HTMLDivElement> | MouseEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const moment = Math.min(Math.max(Math.round(((event.clientX - box.left) / box.width) * last), 0), last);
    const y = ((event.clientY - box.top) / box.height) * 100;
    return { moment, layer: goal[moment].findIndex(([from, to]) => y >= from && y <= to) };
  }

  // With room, the names and the last amounts stand beside the ends of their layers. On a small screen they are a list above.
  const amountWidth = Math.max(...amounts[last].map((amount) => textWidth(write(amount)))) + 2;
  const isWide = width >= 520;
  const side = isWide ? Math.max(...series.map(textWidth)) + amountWidth + 46 : 0;
  const plotWidth = width - side;
  /** Above the numbers beside the chart stands the moment they are from. */
  const heading = 24;
  const ends = moveApart(series.map((_, index) => ((now[`${index} ${last} a`] + now[`${index} ${last} b`]) / 200) * height - heading), 24, height - heading).map((at) => at + heading);

  // Steps that people know from the calendar, such as every sixth month. The last moment has its name too when there is room.
  const space = Math.max(...data.map(({ label: name }) => textWidth(name))) * 1.3 + 8;
  const every = [1, 2, 3, 4, 6, 12, 24, 36, 48, 60, 120].find((step) => (step / Math.max(last, 1)) * plotWidth >= space) ?? Math.max(last, 1);
  const isNamed = (index: number) => (index === last ? last % every === 0 || ((last % every) / last) * plotWidth >= space : index % every === 0);
  const button = (name: string, index: number, amount: string) => (
    <button
      key={name}
      type="button"
      aria-pressed={index === chosen}
      onClick={() => pick(index)}
      style={isWide ? { top: ends[index] } : undefined}
      className={cn(
        "flex cursor-pointer items-center gap-2 rounded-(--radius-button) px-2 text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2",
        isWide ? "absolute inset-x-0 h-6 -translate-y-1/2" : "h-7",
        index === chosen && "bg-secondary font-medium text-foreground hover:bg-secondary",
      )}
    >
      <Swatch index={index} />
      {name}
      <span aria-hidden="true" className="ms-auto font-medium text-foreground tabular-nums">
        {amount}
      </span>
    </button>
  );
  const order = chosen < 0 ? [...series.keys()] : [chosen, ...[...series.keys()].filter((index) => index !== chosen)];

  return (
    <figure data-slot="stream-chart" className={cn("relative flex h-80 w-full flex-col text-xs", className)} {...props}>
      {!isWide && (
        <div className="mb-4">
          <p aria-hidden="true" className="mb-1 text-muted-foreground">
            {data[last].label}
          </p>
          <div role="group" aria-label="Focus" className="-mx-2 grid grid-cols-2 gap-x-3">
            {series.map((name, index) => button(name, index, write(amounts[last][index])))}
          </div>
        </div>
      )}
      <div ref={ref} className="flex min-h-0 flex-1">
        <div
          {...slider}
          onPointerDown={(event) => setActive(find(event).moment)}
          onPointerMove={(event) => setActive(find(event).moment)}
          onClick={(event) => {
            const { layer } = find(event);
            // A tap reads the numbers. With a finger, the names above bring a layer into focus.
            if (layer >= 0 && (event.nativeEvent as globalThis.PointerEvent).pointerType === "mouse") pick(layer);
          }}
          className="relative min-w-0 flex-1 cursor-pointer touch-pan-y rounded-sm outline-ring select-none [container-type:size] focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-hidden" aria-hidden="true">
            {/* The first series has the main color and is the strongest. */}
            {series.map((name, index) => {
              const side = (end: "a" | "b") => data.map((_, moment): [number, number] => [x(moment), now[`${index} ${moment} ${end}`]]);
              const [upper, lower] = [side("a"), side("b")];
              return (
                <g key={name} className={cn("transition-opacity duration-300 motion-reduce:transition-none", chosen >= 0 && index !== chosen && "opacity-0")}>
                  <path d={`M${curve(upper)}L${curve(lower.reverse())}Z`} fillOpacity={index === 0 ? 0.48 : 0.24} className={seriesLine(index).fill} />
                  <path d={`M${curve(upper)}`} fill="none" strokeWidth="1.5" vectorEffect="non-scaling-stroke" className={seriesLine(index).tone} />
                </g>
              );
            })}
          </svg>
          {/* Only the one in focus stands on a ground line, so only then a scale means something. */}
          {chosen >= 0 &&
            writeTicks(ticks, locale, format).map((tick, index) => (
              <span key={tick} aria-hidden="true" className="pointer-events-none absolute inset-x-0 border-b border-foreground/15 leading-4 text-muted-foreground tabular-nums starting:opacity-0 transition-opacity duration-300" style={{ bottom: `${(ticks[index] / top) * 100}%` }}>
                {index > 0 && index < ticks.length - 1 && tick}
              </span>
            ))}
          {chosen < 0 &&
            !isWide &&
            names.map(
              (place, index) =>
                place && (
                  <span
                    key={series[index]}
                    aria-hidden="true"
                    className={cn("pointer-events-none absolute -translate-1/2 font-medium whitespace-nowrap transition-opacity duration-300 starting:opacity-0", active !== undefined && "opacity-0")}
                    style={{ left: `${x(place.moment)}%`, top: `${place.y}%` }}
                  >
                    {series[index]}
                  </span>
                ),
            )}
          {active !== undefined && (
            <>
              <span className="absolute inset-y-0 w-px bg-foreground/50" style={{ left: `${x(active)}%` }} />
              <ChartTip
                title={data[active].label}
                transform={`translate(clamp(0px, ${x(active)}cqw ${x(active) > 50 ? "- 100% - 12px" : "+ 12px"}, 100cqw - 100%), 0)`}
                rows={order.slice(0, chosen < 0 ? undefined : 1).map((index) => ({ value: write(amounts[active][index]), name: series[index], mark: <Swatch index={index} /> }))}
                note={chosen < 0 ? `${write(sum(amounts[active]))} in total` : `${share(amounts[active][chosen] / (sum(amounts[active]) || 1))} of ${write(sum(amounts[active]))}`}
              />
            </>
          )}
        </div>
        {isWide && (
          <div role="group" aria-label="Focus" className="relative -me-2 ms-2 shrink-0" style={{ width: side }}>
            <p aria-hidden="true" className="absolute inset-x-2 top-0 leading-4 text-muted-foreground">
              {data[last].label}
            </p>
            {series.map((name, index) => button(name, index, write(amounts[last][index])))}
          </div>
        )}
      </div>
      <div aria-hidden="true" className="relative h-7 shrink-0 text-muted-foreground" style={{ marginInlineEnd: side }}>
        {data.map(({ label: name }, index) => {
          if (!isNamed(index)) return null;
          const place = x(index);
          return (
            <span key={`${name} ${index}`} className="absolute top-3 whitespace-nowrap" style={{ left: `${place}%`, transform: `translateX(-${place}%)` }}>
              {name}
            </span>
          );
        })}
      </div>
      <ChartTable caption={label} head={["Time", ...series, "Total"]} rows={data.map((row, index) => [row.label, ...amounts[index].map(write), write(sum(amounts[index]))])} />
    </figure>
  );
}
