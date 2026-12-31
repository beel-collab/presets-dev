"use client";

import { type KeyboardEvent, useId, useRef, useState } from "react";
import { ChartTip } from "@/components/presets/chart-parts";
import { type MapShapes, nextRegion } from "@/components/presets/region-map-layout";
import { colorOf, Letter, type MapProps } from "@/components/presets/region-map-tiles";
import { cn } from "@/lib/utils";

/** The map with real borders. */
export function Shapes({ label, map, regions, steps, measure, onlyStep, picked, pointed, onPoint, onPick, write }: MapProps & { map: MapShapes }) {
  const [stop, setStop] = useState(map.regions[0]?.code);
  const drawing = useRef<SVGSVGElement>(null);
  const stripes = useId();
  const find = (code?: string) => map.regions.find((region) => region.code === code);
  const shown = find(pointed);
  const last = find(stop) ? stop : map.regions[0]?.code;

  /** One stop for the Tab key. The arrow keys go to the neighbors. */
  function onKeyDown(event: KeyboardEvent, code: string) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onPick(code);
    }
    const from = find(code);
    if (!from || !event.key.startsWith("Arrow")) return;
    event.preventDefault();
    const next = nextRegion(map.regions, from, event.key);
    if (next) drawing.current?.querySelector<SVGElement>(`[data-region="${CSS.escape(next.code)}"]`)?.focus();
  }

  return (
    <div className="@container relative" onPointerLeave={() => onPoint(undefined)}>
      <svg ref={drawing} role="group" aria-label={label} viewBox={`0 0 ${map.width} ${map.height}`} className="block w-full overflow-hidden" strokeLinejoin="round">
        <pattern id={stripes} width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="24" height="24" className="fill-secondary" />
          <rect width="8" height="24" className="fill-muted-foreground/25" />
        </pattern>
        {map.land && <path d={map.land} className="fill-secondary" />}
        {map.regions.map(({ code, d }) => {
          const region = regions.get(code);
          const step = region?.step ?? -1;
          return (
            <path
              key={code}
              d={d}
              role="button"
              data-region={code}
              aria-label={`${region?.name ?? code}, ${write(region?.value ?? null)}`}
              aria-pressed={picked.includes(code)}
              aria-disabled={!region || undefined}
              tabIndex={code === last ? 0 : -1}
              onKeyDown={(event) => onKeyDown(event, code)}
              onFocus={(event) => {
                setStop(code);
                if (event.currentTarget.matches(":focus-visible")) onPoint(code);
              }}
              onBlur={() => onPoint(undefined)}
              onPointerEnter={() => onPoint(code)}
              onClick={() => onPick(code)}
              vectorEffect="non-scaling-stroke"
              className={cn("cursor-pointer stroke-card stroke-1 outline-none transition-[opacity,fill] duration-200 motion-reduce:transition-none", onlyStep !== undefined && step !== onlyStep && "opacity-20")}
              style={{ fill: colorOf(step, steps, "shapes") ?? `url(#${stripes})` }}
            />
          );
        })}
        {/* The lines come last, so no neighbor covers them. The one people point at also shows where the keyboard is. */}
        {[...picked, ...(pointed && !picked.includes(pointed) ? [pointed] : [])].map((code) => (
          <path key={code} d={find(code)?.d} vectorEffect="non-scaling-stroke" className={cn("pointer-events-none fill-none stroke-foreground", code === pointed ? "stroke-[2.5]" : "stroke-2")} />
        ))}
      </svg>
      {picked.map((code, place) => {
        const region = find(code);
        return region && <Letter key={code} place={place} className="pointer-events-none absolute -translate-1/2" style={{ left: `${(region.x / map.width) * 100}%`, top: `${(region.y / map.height) * 100}%` }} />;
      })}
      {shown && (
        <ChartTip
          title={regions.get(shown.code)?.name ?? shown.code}
          rows={[{ value: write(regions.get(shown.code)?.value ?? null), name: measure }]}
          // Above the middle of the region, or below it at the top of the map. It never leaves the map at the sides.
          transform={`translate(calc(${(shown.x / map.width) * 100}cqw - ${(shown.x / map.width) * 100}%), calc(${(shown.y / map.width) * 100}cqw ${shown.y > map.height * 0.25 ? "- 100% - 18px" : "+ 18px"}))`}
        />
      )}
    </div>
  );
}
