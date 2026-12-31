"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { EmptyState } from "@/components/presets/empty-state";
import { Compare } from "@/components/presets/region-map-compare";
import { type MapShapes, type Measure, readMap, type Region, stepOf, stepsOf } from "@/components/presets/region-map-layout";
import { RegionList } from "@/components/presets/region-map-list";
import { Shapes } from "@/components/presets/region-map-shapes";
import { Scale, type Shown, Tiles } from "@/components/presets/region-map-tiles";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Skeleton } from "@/components/presets/skeleton";

export interface RegionMapProps {
  title: string;
  /** The map with its borders, such as usa or europe. Or a drawing of equal tiles in text: one line for each row, a code for each tile, and a dot for an empty place. */
  map: MapShapes | string;
  /** Leave it out while you load. */
  regions?: Region[];
  /** What the numbers of a region are. People switch between them. */
  measures: Measure[];
  /** The codes of up to two regions that are chosen at first. */
  picked?: string[];
  /** Shows the map in gray, also when the regions are missing. */
  loading?: boolean;
  /** Says that loading did not work. */
  failed?: boolean;
  onRetry?: () => void;
  locale?: string;
}

/** A high map stays narrower, so it fits on the screen with its scale. */
const widthOf = (map: MapShapes | string) => (typeof map === "string" ? "28rem" : `${((34 * map.width) / map.height).toFixed(1)}rem`);

export function RegionMap({ title, map, regions, measures, picked: first = [], loading, failed, onRetry, locale = "en-US" }: RegionMapProps) {
  const [chosen, setChosen] = useState("0");
  /** What people pressed. Before that, it is `picked`. */
  const [pressed, setPressed] = useState<string[]>();
  const picks = pressed ?? first.slice(0, 2);
  const [pointed, setPointed] = useState<string>();
  const [step, setOnly] = useState<number>();

  if (loading || failed || !regions?.length || measures.length === 0) return <Without title={title} map={map} loading={loading || (!regions && !failed)} failed={failed} onRetry={onRetry} />;

  const at = measures[Number(chosen)] ? Number(chosen) : 0;
  const measure = measures[at];
  const numbers = regions.map(({ values }) => values[at]).filter((value) => value != null);
  const steps = stepsOf(numbers).filter(({ count }) => count > 0);
  // New numbers can have fewer steps.
  const only = step !== undefined && steps[step] ? step : undefined;
  const shown: Shown[] = regions.map((region) => {
    const value = region.values[at] ?? null;
    return { ...region, value, step: value === null ? -1 : stepOf(steps, value), place: value === null ? 0 : numbers.filter((other) => other > value).length + 1 };
  });
  const byCode = new Map(shown.map((region) => [region.code, region]));
  const list = shown.filter(({ step }) => only === undefined || step === only).sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity) || a.name.localeCompare(b.name, locale));
  const picked = picks.filter((code) => byCode.has(code));

  const format = new Intl.NumberFormat(locale, measure.format).format;
  const write = (value: number | null) => (value === null ? "No number" : format(value));
  const short = new Intl.NumberFormat(locale, { notation: "compact", ...measure.format, maximumFractionDigits: 1, minimumFractionDigits: Math.min(measure.format?.minimumFractionDigits ?? 0, 1) }).format;

  /** The first one is A and the next one is B. After that A stays, and a new one takes the place of B. */
  function pick(code: string) {
    if (!byCode.has(code)) return;
    setPressed(picked.includes(code) ? picked.filter((one) => one !== code) : [...picked.slice(0, 1), code]);
  }

  const drawing = { label: `${measure.name} by region`, regions: byCode, measure: measure.name, onlyStep: only };
  const shared = { steps, picked, pointed, onPoint: setPointed, onPick: pick, write };

  return (
    <Card className="@container w-full max-w-5xl gap-0 overflow-clip p-0">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-4 @lg:px-5">
        <h2 className="text-lg leading-7 font-semibold">{title}</h2>
        {measures.length > 1 && (
          <SegmentedControl
            aria-label="Number on the map"
            value={String(at)}
            onValueChange={(value) => {
              setChosen(value);
              setOnly(undefined);
            }}
            options={measures.map(({ name }, index) => ({ value: String(index), label: name }))}
            className="@max-lg:w-full @max-xs:text-xs"
          />
        )}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] border-t @3xl:grid-cols-[minmax(0,1fr)_17rem] @4xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 p-4 @lg:p-5">
          <div className="mx-auto" style={{ maxWidth: widthOf(map) }}>
            {typeof map === "string" ? <Tiles {...readMap(map)} writeShort={short} {...drawing} {...shared} /> : <Shapes map={map} {...drawing} {...shared} />}
            <div className="mt-6">
              <Scale kind={typeof map === "string" ? "tiles" : "shapes"} steps={steps} only={only} onOnly={setOnly} hasGaps={shown.some(({ value }) => value === null)} write={write} writeShort={short} />
            </div>
            <p role="status" className="sr-only">
              {only !== undefined && `Only ${steps[only].count} regions from ${write(steps[only].from)} to ${write(steps[only].to)}`}
            </p>
          </div>
        </div>
        {/* On a phone the comparison comes right after the map, where people press. */}
        <Compare picked={picked.map((code) => byCode.get(code)!)} regions={regions} measures={measures} onClear={() => setPressed([])} locale={locale} />
        <div className="grid grid-cols-[minmax(0,1fr)] border-t @3xl:border-t-0 @3xl:border-l">
          <RegionList label={`Regions from high to low, ${measure.name}`} regions={list} measure={measure.name} most={measure.max ?? Math.max(...numbers, 0)} {...shared} />
        </div>
      </div>
    </Card>
  );
}

/** What shows while there are no numbers: the map in gray, a problem, or nothing yet. */
function Without({ title, map, loading, failed, onRetry }: Pick<RegionMapProps, "title" | "loading" | "failed" | "onRetry"> & Pick<RegionMapProps, "map">) {
  const { tiles, columns } = readMap(typeof map === "string" ? map : "");
  return (
    <Card aria-busy={loading} className="@container w-full max-w-5xl gap-0 p-0">
      <h2 className="p-4 text-lg leading-9 font-semibold @lg:px-5">{title}</h2>
      {loading ? (
        <div className="grid grid-cols-[minmax(0,1fr)] border-t @3xl:grid-cols-[minmax(0,1fr)_17rem] @4xl:grid-cols-[minmax(0,1fr)_20rem]">
          <span role="status" className="sr-only">
            Loading the numbers
          </span>
          <div className="p-4 @lg:p-5">
            {typeof map === "string" ? (
              <div className="mx-auto grid max-w-md auto-rows-fr gap-1.5" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
                {tiles.map(({ code, column, row }) => (
                  <Skeleton key={code} className="aspect-square h-auto" style={{ gridColumn: column + 1, gridRow: row + 1 }} />
                ))}
              </div>
            ) : (
              <svg viewBox={`0 0 ${map.width} ${map.height}`} aria-hidden="true" className="mx-auto block w-full animate-pulse fill-secondary stroke-card motion-reduce:animate-none" style={{ maxWidth: widthOf(map) }}>
                {map.regions.map(({ code, d }) => (
                  <path key={code} d={d} vectorEffect="non-scaling-stroke" />
                ))}
              </svg>
            )}
          </div>
          <div className="flex flex-col gap-5 p-4 @max-3xl:hidden">
            {[60, 48, 55, 40, 52, 44].map((width) => (
              <Skeleton key={width} style={{ width: `${width}%` }} />
            ))}
          </div>
        </div>
      ) : (
        <EmptyState
          className="border-t"
          kind={failed ? "error" : "first"}
          title={failed ? "The numbers did not load" : "No numbers yet"}
          description={failed ? "Check your connection and try again." : "The map fills up with the first numbers."}
          action={
            failed &&
            onRetry && (
              <Button variant="secondary" onClick={onRetry}>
                Try again
              </Button>
            )
          }
        />
      )}
    </Card>
  );
}
