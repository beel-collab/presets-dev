"use client";

import { cn } from "@/lib/utils";

/** A number is a limit, null means there is no limit. */
type Value = boolean | number | null;

export interface PlanFeature {
  label: string;
  /** What each plan has, by the id of the plan. */
  values: Record<string, Value>;
  /** How much of a limit is used now. */
  used?: number;
  /** What happens when more is used than the new plan allows, such as "5 people can no longer sign in." */
  tooMany?: (count: number) => string;
}

const size = (value: Value) => (value === null ? Infinity : Number(value));

export function PlanChanges({ features, from, to, locale }: { features: PlanFeature[]; from: string; to: string; locale: string }) {
  const write = (value: Value) => (value === null ? "no limit" : new Intl.NumberFormat(locale).format(Number(value)));
  const same = features.filter(({ values }) => values[from] === values[to] && values[to] !== false);

  return (
    <div className="flex flex-col">
      {/* Every line keeps its place, so going from one plan to another shows exactly which ones turn around. */}
      <ul>
        {features.map(({ label, values, used, tooMany }) => {
          const [before, after] = [values[from], values[to]];
          const isSame = before === after;
          const isMore = size(after) > size(before);
          const extra = used !== undefined && typeof after === "number" ? used - after : 0;
          return (
            <li
              key={label}
              inert={isSame}
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                isSame ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr]",
              )}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="flex gap-3 py-2.5">
                  <Mark isMore={isMore} />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-col gap-x-4 @lg:flex-row @lg:justify-between">
                      <span>
                        <span className="sr-only">{isMore ? "You get: " : "You lose: "}</span>
                        <span className={cn(!isMore && typeof after === "boolean" && "text-muted-foreground line-through")}>{label}</span>
                      </span>
                      {typeof after !== "boolean" && (
                        <span className="shrink-0 tabular-nums">
                          <span className="text-muted-foreground">{write(before)}</span>
                          <span className="sr-only"> becomes </span>
                          <svg viewBox="0 0 24 24" className="mx-1.5 inline size-3.5 align-[-0.125em] text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M4 12h16m-6-6 6 6-6 6" />
                          </svg>
                          <span className="font-medium">{write(after)}</span>
                        </span>
                      )}
                    </p>
                    {extra > 0 && tooMany && (
                      <p className="mt-1.5 w-fit rounded-sm bg-orange-soft px-2.5 py-1 font-medium text-pretty text-orange-ink">
                        You use {write(used!)}. {tooMany(extra)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {same.length > 0 && (
        // A word with a hyphen stays whole at the end of a line.
        <p className="mt-3 text-pretty text-muted-foreground">
          The same as now: {new Intl.ListFormat(locale).format(same.map(({ label }) => (label.charAt(0).toLocaleLowerCase(locale) + label.slice(1)).replaceAll("-", "\u2011")))}.
        </p>
      )}
    </div>
  );
}

/** A plus on green, or a minus on red. The upright line folds away between the two. */
function Mark({ isMore }: { isMore: boolean }) {
  const motion = "transition-[fill,stroke,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";
  return (
    <svg viewBox="0 0 20 20" className="size-5 shrink-0" fill="none" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
      <circle cx="10" cy="10" r="9" className={cn(motion, isMore ? "fill-green-soft stroke-green-soft" : "fill-red-soft stroke-red-soft")} />
      <g className={cn(motion, isMore ? "stroke-green-ink" : "stroke-red-ink")}>
        <path d="M6.5 10h7" />
        <path d="M10 6.5v7" className={cn(motion, "origin-center", !isMore && "scale-y-0")} style={{ transformBox: "fill-box" }} />
      </g>
    </svg>
  );
}
