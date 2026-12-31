"use client";

import type { ComponentProps, PointerEvent } from "react";
import { ringPoints } from "@/components/presets/chart-math";
import { seriesLine, Swatch } from "@/components/presets/chart-parts";
import { SplitBar as Bar, useParts } from "@/components/presets/split-bar";
import { cn } from "@/lib/utils";

export interface DonutChartPart {
  label: string;
  value: number;
}

export interface DonutChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "Costs by team". Screen readers say it. */
  label: string;
  /** The parts, in the order to draw them. Large to small reads best. */
  data: DonutChartPart[];
  /** The most parts to draw. The smallest ones are added up as one last part. */
  most?: number;
  /** The words for the added up parts and for the whole. */
  names?: { other: string; total: string };
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

const size = 208;
const inner = 37.5;

/** Puts the names beside the ring at the height of their part, and moves them apart where they would touch. */
function placeNames(slices: { start: number; end: number }[]) {
  const placed = slices.map(({ start, end }, index) => {
    const angle = (start + end) * Math.PI;
    return { index, x: 0, right: Math.sin(angle) >= 0, edge: [Math.sin(angle) * (size / 2 + 3), -Math.cos(angle) * (size / 2 + 3)], y: -Math.cos(angle) * (size / 2 + 14) };
  });
  for (const side of [true, false]) {
    const names = placed.filter(({ right }) => right === side).sort((a, b) => a.y - b.y);
    // A name is 40 high. With many names on one side they stand closer.
    const gap = Math.min(50, 244 / (names.length - 1));
    // Names that are too close push each other up and down by the same amount, so each stays near its part.
    for (let round = 0; round < 60; round++) {
      names.forEach((name, at) => {
        const above = names[at - 1];
        const missing = above ? gap - (name.y - above.y) : 0;
        if (missing > 0) [above.y, name.y] = [above.y - missing / 2, name.y + missing / 2];
      });
      names.forEach((name) => (name.y = Math.min(Math.max(name.y, -122), 122)));
    }
    // Beside the ring where it is wide, and closer in above and below it.
    names.forEach((name) => (name.x = Math.max(Math.sqrt(Math.max((size / 2 + 18) ** 2 - Math.max(Math.abs(name.y) - 20, 0) ** 2, 0)), 48)));
  }
  return placed;
}

export function DonutChart({ label, data, most, names, format, locale, className, ...props }: DonutChartProps) {
  const { active, setActive, slider, slices, whole, table } = useParts({ label, data, most, names, format, locale });

  if (slices.length === 0) {
    return (
      <figure data-slot="donut-chart" className={cn("grid h-68 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        <div className="grid size-52 place-items-center rounded-full border-[26px] border-muted">No numbers yet</div>
      </figure>
    );
  }

  const shown = active === undefined ? undefined : slices[active];
  const places = placeNames(slices);
  // One side has room for six names.
  const around = Math.max(places.filter(({ right }) => right).length, places.filter(({ right }) => !right).length) <= 6;
  const fade = (index: number) => active !== undefined && active !== index;

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const [x, y] = [event.clientX - box.left - box.width / 2, event.clientY - box.top - box.height / 2];
    const away = Math.hypot(x, y) / box.width;
    const turn = (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1;
    // A little past the ring still counts. In the middle and in the corners the total comes back.
    setActive(away > inner / 100 - 0.06 && away < 0.54 ? slices.findIndex(({ end }) => turn <= end) : undefined);
  }

  return (
    <figure data-slot="donut-chart" className={cn("@container w-full text-xs", className)} {...props}>
      <div className={cn("flex flex-col items-center gap-6 @sm:flex-row @sm:justify-center @sm:gap-8", around && "@lg:h-68")}>
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <div {...slider} onPointerDown={point} onPointerMove={point} className="absolute inset-0 touch-pan-y rounded-full outline-ring select-none focus-visible:outline-2 focus-visible:outline-offset-4">
            <svg viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
              {slices.map(({ index, from, to }) => (
                <polygon
                  key={index}
                  points={ringPoints(from * 360, to * 360, inner, 50, slices.length > 1 ? 1 : 0).join(" ")}
                  className={cn("origin-center transition-[opacity,scale] duration-150 motion-reduce:transition-none", seriesLine(index).fill, fade(index) && "opacity-30", active === index && "scale-[1.03]")}
                />
              ))}
            </svg>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 px-10 text-center">
              <span className="text-2xl leading-none font-semibold tracking-tight">
                {(shown ?? whole).fitting}
              </span>
              <span className="flex max-w-full gap-1 text-sm">
                <span className="truncate">{(shown ?? whole).label}</span>
                {shown && <span className="text-muted-foreground tabular-nums">{shown.share}</span>}
              </span>
            </div>
          </div>
          {/* With enough room the names stand around the ring. */}
          <div aria-hidden="true" className={cn("hidden", around && "@lg:block")}>
            <svg className="pointer-events-none absolute top-1/2 left-1/2 overflow-visible" width="1" height="1" fill="none">
              {places.map(({ index, right, edge, x, y }) => (
                <path key={index} d={`M${edge[0].toFixed(1)} ${edge[1].toFixed(1)}L${(right ? x : -x).toFixed(1)} ${y.toFixed(1)}`} className={cn("stroke-foreground/30 transition-opacity", fade(index) && "opacity-30")} />
              ))}
            </svg>
            {places.map(({ index, right, x, y }) => (
              <span
                key={index}
                onPointerEnter={() => setActive(index)}
                onPointerLeave={() => setActive(undefined)}
                className={cn("absolute flex w-28 flex-col justify-center transition-opacity @xl:w-36", !right && "items-end", fade(index) && "opacity-40")}
                style={{ top: `calc(50% + ${y.toFixed(1)}px - 1.25rem)`, height: "2.5rem", [right ? "left" : "right"]: `calc(50% + ${(x + 8).toFixed(1)}px)` }}
              >
                <span className="max-w-full truncate text-sm font-medium">{slices[index].label}</span>
                <span className="flex items-baseline gap-2 text-sm text-muted-foreground tabular-nums">
                  {slices[index].share}
                  <span className="text-xs">{slices[index].fitting}</span>
                </span>
              </span>
            ))}
          </div>
        </div>
        {/* Without that room, a list says the same. */}
        <div aria-hidden="true" className={cn("w-full max-w-72 min-w-0 @sm:flex-1", around && "@lg:hidden")}>
          {slices.map(({ index, label: name, share, fitting }) => (
            <p
              key={index}
              onPointerEnter={() => setActive(index)}
              onPointerLeave={() => setActive(undefined)}
              className={cn("flex items-center gap-2.5 py-1.5 text-sm transition-opacity", fade(index) && "opacity-40")}
            >
              <Swatch index={index} />
              <span className="min-w-0 flex-1 truncate">{name}</span>
              {/* Beside a ring with little room, the name needs the place. */}
              <span className="text-muted-foreground tabular-nums @sm:hidden @lg:inline">{fitting}</span>
              <span className="min-w-9 text-end font-medium tabular-nums">{share}</span>
            </p>
          ))}
        </div>
      </div>
      {table}
    </figure>
  );
}

/** The same data as one thin bar. It needs less height and compares close shares better. */
export function SplitBar(props: DonutChartProps) {
  return <Bar size="sm" {...props} />;
}
