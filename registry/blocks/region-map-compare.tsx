"use client";

import { Button } from "@/components/presets/button";
import type { Measure, Region } from "@/components/presets/region-map-layout";
import { Letter } from "@/components/presets/region-map-tiles";
import { cn } from "@/lib/utils";

interface CompareProps {
  /** None, one or two. */
  picked: Region[];
  regions: Region[];
  measures: Measure[];
  onClear: () => void;
  locale: string;
}

/** All numbers of the regions people chose. With two of them it says how far they are apart. */
export function Compare({ picked, regions, measures, onClear, locale }: CompareProps) {
  const [a, b] = picked;
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format;
  const times = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format;

  /** Where a region stands. Equal numbers share a place. */
  function placeOf(measure: number, value: number) {
    const all = regions.map(({ values }) => values[measure]).filter((one) => one != null);
    return `Number ${all.filter((one) => one > value).length + 1} of ${all.length}`;
  }

  function apart(measure: number) {
    const [one, two] = [a?.values[measure], b?.values[measure]];
    if (one == null || (b && two == null)) return "Nothing to compare";
    if (!b || two == null) return placeOf(measure, one);
    if (one === two) return `${a.name} and ${b.name} are the same`;
    const [high, low, more, less] = one > two ? [a, b, one, two] : [b, a, two, one];
    const amount = less <= 0 ? "" : more / less >= 2 ? `${times(more / less)} times` : percent((more - less) / less);
    return `${high.name} ${(measures[measure].apart ?? "is {amount} higher than").replace("{amount}", amount)} ${low.name}`.replace(/ +/g, " ");
  }

  return (
    <section aria-label="Compare" className="border-t p-4 @lg:p-5 @3xl:order-last @3xl:col-span-2">
      <div className="flex min-h-8 items-center justify-between gap-4">
        <h3 className="min-w-0 font-semibold">
          <span role="status" className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {a ? (
            <>
              <span className="flex min-w-0 items-center gap-2">
                <Letter place={0} />
                {a.name}
              </span>
              {b ? (
                <>
                  <span className="font-normal text-muted-foreground">and</span>
                  <span className="flex min-w-0 items-center gap-2">
                    <Letter place={1} />
                    {b.name}
                  </span>
                </>
              ) : (
                <span className="font-normal text-muted-foreground">Choose another one to compare</span>
              )}
            </>
          ) : (
            "Choose two regions to compare"
          )}
          </span>
        </h3>
        {a && (
          <Button variant="secondary" size="sm" onClick={onClear}>
            Clear
          </Button>
        )}
      </div>
      {a && (
        <dl className="mt-4 grid gap-x-6 gap-y-6 text-sm @2xl:auto-cols-fr @2xl:grid-flow-col">
          {measures.map(({ name, format, max }, measure) => {
            const write = new Intl.NumberFormat(locale, format).format;
            const largest = Math.max(max ?? 0, ...picked.map(({ values }) => values[measure] ?? 0)) || 1;
            return (
              <div key={name} className="min-w-0">
                <dt className="text-muted-foreground">{name}</dt>
                {picked.map(({ code, values }, place) => {
                  const value = values[measure] ?? null;
                  return (
                    <dd key={code} className="mt-2 grid grid-cols-[1.25rem_minmax(0,1fr)_auto] items-center gap-2.5">
                      <span aria-hidden="true">
                        <Letter place={place} />
                      </span>
                      <span aria-hidden="true" className="h-3 overflow-hidden rounded-[4px] bg-muted">
                        <span
                          className={cn(
                            "block h-full rounded-[4px] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                            place ? "border-2 border-chart-1 bg-[repeating-linear-gradient(135deg,var(--chart-1)_0_2px,transparent_2px_5px)]" : "bg-chart-1",
                          )}
                          style={{ transform: `translateX(${(Math.max(value ?? 0, 0) / largest) * 100 - 100}%)` }}
                        />
                      </span>
                      <span className="min-w-12 text-right font-medium tabular-nums">
                        <span className="sr-only">{picked[place].name} </span>
                        {value === null ? "None" : write(value)}
                      </span>
                    </dd>
                  );
                })}
                <dd className="mt-2 text-xs text-pretty text-muted-foreground">{apart(measure)}</dd>
              </div>
            );
          })}
        </dl>
      )}
    </section>
  );
}
