"use client";

import { type ComponentProps, type KeyboardEvent, type PointerEvent, useId, useState } from "react";
import { getTicks, hasName, smallestStep } from "@/components/presets/chart-math";
import { cn } from "@/lib/utils";

export interface LineChartPoint {
  /** The day, week or month, such as "Jan". */
  label: string;
  /** Use null when there is no number yet. The line stops there. */
  value: number | null;
  /** The same moment in an earlier period. Draws a second, dashed line. */
  previous?: number | null;
}

export interface LineChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "Revenue by month". Screen readers say it. */
  label: string;
  data: LineChartPoint[];
  /** The names of the two lines. They show when the data has previous numbers. */
  names?: { value: string; previous: string };
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

/** Starting at zero is the honest default. It is only left out when the values are close together and far above it. */
function lowest(numbers: number[]) {
  const low = Math.min(...numbers);
  return low > Math.max(...numbers, 0) * 0.8 ? low : Math.min(low, 0);
}

export function LineChart({
  label,
  data,
  names = { value: "Now", previous: "Before" },
  format,
  locale = "en-US",
  className,
  ...props
}: LineChartProps) {
  const [active, setActive] = useState<number>();
  const fade = useId();
  const numbers = data.flatMap(({ value, previous }) => [value, previous]).filter((number) => typeof number === "number");
  if (numbers.length === 0) {
    return (
      <figure data-slot="line-chart" className={cn("grid h-64 place-items-center text-sm text-muted-foreground", className)} {...props}>
        No numbers yet
      </figure>
    );
  }

  const ticks = getTicks(lowest(numbers), Math.max(...numbers, 0), 4, smallestStep(locale, format));
  const [bottom, top] = [ticks[0], ticks[ticks.length - 1]];
  const write = new Intl.NumberFormat(locale, format).format;
  const short = ticks.map(new Intl.NumberFormat(locale, { ...format, notation: "compact", maximumFractionDigits: 2 }).format);
  // Short numbers such as $40K, unless two lines of the scale would then read the same.
  const useShort = Math.max(top, -bottom) >= 10_000 && new Set(short).size === ticks.length;
  const x = (index: number) => (data.length === 1 ? 50 : (index / (data.length - 1)) * 100);
  const y = (number: number) => 100 - ((number - bottom) / (top - bottom)) * 100;

  const hasPrevious = data.some(({ previous }) => typeof previous === "number");
  const lines = [
    ...(hasPrevious ? [{ name: names.previous, key: "previous" as const, line: "stroke-muted-foreground", dot: "bg-muted-foreground", dash: "4 4" }] : []),
    { name: names.value, key: "value" as const, line: "stroke-chart-1", dot: "bg-chart-1", dash: undefined },
  ];
  const newestFirst = [...lines].reverse();

  /** One line for each stretch of numbers, so it stops where a number is missing. */
  function stretches(key: "value" | "previous") {
    const found: string[][] = [[]];
    data.forEach((point, index) => {
      const number = point[key];
      if (typeof number === "number") found[found.length - 1].push(`${x(index)},${y(number)}`);
      else if (found[found.length - 1].length) found.push([]);
    });
    return found.filter((points) => points.length);
  }

  const read = (point: LineChartPoint, key: "value" | "previous") => {
    const number = point[key];
    return typeof number === "number" ? write(number) : "No number";
  };
  const describe = (point: LineChartPoint) =>
    `${point.label}: ${newestFirst.map(({ name, key }) => (hasPrevious ? `${name} ${read(point, key)}` : read(point, key))).join(", ")}`;

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const index = Math.round(((event.clientX - box.left) / box.width) * (data.length - 1));
    setActive(Math.min(Math.max(index, 0), data.length - 1));
  }
  function move(event: KeyboardEvent) {
    const last = data.length - 1;
    const now = active ?? last;
    const next = { ArrowRight: now + 1, ArrowUp: now + 1, ArrowLeft: now - 1, ArrowDown: now - 1, Home: 0, End: last }[event.key];
    if (event.key === "Escape") setActive(undefined);
    if (next === undefined) return;
    event.preventDefault();
    setActive(Math.min(Math.max(next, 0), last));
  }

  const shown = active === undefined ? undefined : data[active];
  const usual = Math.ceil(data.length / 8);
  // A little further apart when the steps from the first to the last name are then all the same.
  const every = Array.from({ length: usual }, (_, more) => usual + more).find((step) => (data.length - 1) % step === 0) ?? usual;
  // Very narrow charts show the first, the last and, when the names are short, the one closest to the middle.
  const off = (index: number) => Math.abs(index - (data.length - 1) / 2);
  const middle = data.some(({ label }) => label.length > 7) ? 0 : data.reduce((best, _, index) => (hasName(index, data.length - 1, every) && off(index) < off(best) ? index : best), 0);

  return (
    <figure data-slot="line-chart" className={cn("@container relative flex h-64 w-full flex-col text-xs", className)} {...props}>
      {hasPrevious && (
        <div aria-hidden="true" className="mb-5 flex flex-wrap gap-x-5 gap-y-1 text-muted-foreground">
          {newestFirst.map(({ name, line, dash }) => (
            <span key={name} className="flex items-center gap-2">
              <svg className="h-0.5 w-4 overflow-visible">
                <line x2="16" y1="1" y2="1" strokeWidth="2" strokeDasharray={dash} className={line} />
              </svg>
              {name}
            </span>
          ))}
        </div>
      )}
      <div className="flex min-h-0 flex-1 gap-3 pt-2">
        <div aria-hidden="true" className="flex flex-col-reverse justify-between text-right text-muted-foreground tabular-nums">
          {ticks.map((tick, index) => (
            <span key={tick} className="flex h-0 items-center justify-end">
              {useShort ? short[index] : write(tick)}
            </span>
          ))}
        </div>
        {/* A slider is the control people already know for moving through points with the arrow keys. */}
        <div
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={1}
          aria-valuemax={data.length}
          aria-valuenow={(active ?? data.length - 1) + 1}
          aria-valuetext={describe(data[active ?? data.length - 1])}
          onPointerDown={point}
          onPointerMove={point}
          onPointerLeave={() => setActive(undefined)}
          onFocus={(event) => event.currentTarget.matches(":focus-visible") && setActive(data.length - 1)}
          onBlur={() => setActive(undefined)}
          onKeyDown={move}
          className="relative min-w-0 flex-1 cursor-crosshair touch-pan-y rounded-sm outline-ring select-none focus-visible:outline-2 focus-visible:outline-offset-8"
        >
          {ticks.map((tick) => (
            <span key={tick} className="absolute inset-x-0 h-px bg-border" style={{ top: `${y(tick)}%` }} />
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" fill="none" aria-hidden="true">
            <linearGradient id={fade} x2="0" y2="1" className="text-chart-1">
              <stop stopColor="currentColor" stopOpacity="0.28" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0.02" />
            </linearGradient>
            {/* The filled area starts at zero, so it is left out when the scale does not reach zero. */}
            {bottom <= 0 &&
              stretches("value").map((points) => (
                <polygon
                  key={points[0]}
                  points={`${points[0].split(",")[0]},${y(0)} ${points.join(" ")} ${points[points.length - 1].split(",")[0]},${y(0)}`}
                  fill={`url(#${fade})`}
                />
              ))}
            {lines.flatMap(({ key, line, dash }) =>
              stretches(key).map((points) => (
                <polyline
                  key={`${key} ${points[0]}`}
                  // A number with no neighbors is a dot: a line with no length and round ends.
                  points={points.length === 1 ? `${points[0]} ${points[0]}` : points.join(" ")}
                  strokeWidth={points.length === 1 ? 8 : 2}
                  strokeDasharray={points.length === 1 ? undefined : dash}
                  strokeLinecap={dash && points.length > 1 ? "butt" : "round"}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  className={line}
                />
              )),
            )}
          </svg>
          {active !== undefined && shown && (
            <>
              <span className="absolute inset-y-0 w-px bg-foreground/40" style={{ left: `${x(active)}%` }} />
              {lines.map(({ key, dot }) => {
                const number = shown[key];
                return (
                  typeof number === "number" && (
                    <span
                      key={key}
                      className={cn("absolute size-2.5 -translate-1/2 rounded-full ring-2 ring-background", dot)}
                      style={{ left: `${x(active)}%`, top: `${y(number)}%` }}
                    />
                  )
                );
              })}
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute top-0 z-10 min-w-28 rounded-lg border border-transparent bg-popover shadow-(--shadow-popup) px-3 py-2.5 text-popover-foreground",
                  x(active) > 50 ? "-translate-x-[calc(100%+0.75rem)]" : "translate-x-3",
                )}
                style={{ left: `${x(active)}%` }}
              >
                <p className="text-muted-foreground">{shown.label}</p>
                {newestFirst.map(({ key, name, line, dash }) => (
                  <p key={key} className="mt-1 flex items-center gap-2 whitespace-nowrap">
                    {hasPrevious && (
                      <svg className="h-0.5 w-3 shrink-0 overflow-visible">
                        <line x2="12" y1="1" y2="1" strokeWidth="2" strokeDasharray={dash} className={line} />
                      </svg>
                    )}
                    <span className="text-sm font-semibold tabular-nums">{read(shown, key)}</span>
                    {hasPrevious && <span className="text-muted-foreground">{name}</span>}
                  </p>
                ))}
              </div>
            </>
          )}
          <div aria-hidden="true" className="absolute inset-x-0 top-full h-0 text-muted-foreground">
            {data.map(
              ({ label: name }, index) =>
                hasName(index, data.length - 1, every) && (
                  <span
                    key={`${name} ${index}`}
                    className={cn(
                      "absolute top-3 whitespace-nowrap",
                      index === 0 && data.length > 1 ? "" : index === data.length - 1 && index > 0 ? "-translate-x-full" : "-translate-x-1/2",
                      // Narrow charts show every second name.
                      !hasName(index, data.length - 1, every * 2) && (index === middle ? "@min-2xs:@max-md:hidden" : "@max-md:hidden"),
                      index > 0 && index < data.length - 1 && index !== middle && "@max-2xs:hidden",
                    )}
                    style={{ left: `${x(index)}%` }}
                  >
                    {name}
                  </span>
                ),
            )}
          </div>
        </div>
      </div>
      <div className="h-7 shrink-0" />
      {/* The same numbers for screen readers. */}
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">Time</th>
              {newestFirst.map(({ key, name }) => (
                <th key={key} scope="col">
                  {hasPrevious ? name : label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => (
              <tr key={`${row.label} ${index}`}>
                <th scope="row">{row.label}</th>
                {newestFirst.map(({ key }) => (
                  <td key={key}>{read(row, key)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
