"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { type ComponentProps, useState } from "react";
import { seriesLine, useTween } from "@/components/presets/chart-parts";
import { cn } from "@/lib/utils";

export interface ActivityGoal {
  /** What is done, such as "Walk". */
  label: string;
  /** How much is the goal of one day. */
  goal: number;
  /** A word after the numbers, such as "steps". Units that Intl knows, such as liter, go in format. */
  unit?: string;
  /** The same word for exactly one, such as "step". Without it, one stands alone: "1 left". */
  one?: string;
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
}

export interface ActivityDay {
  /** Short, such as "Mon". It stands below the small rings. */
  label: string;
  /** How much was done, in the order of the goals. Leave it out for a day that has not come yet. */
  values?: number[];
}

export interface ActivityRingsProps extends Omit<ComponentProps<"section">, "children"> {
  /** What the rings show, such as "Daily goals". Screen readers say it. */
  label: string;
  /** One to four goals, from the outer to the inner ring. */
  goals: ActivityGoal[];
  /** The days of the week in order, or only today. */
  days: ActivityDay[];
  /** The place of the chosen day in the list, starting at 0. Without it, the last day with numbers is chosen first. */
  day?: number;
  onDayChange?: (day: number) => void;
  locale?: string;
}

/** The rings alone, in a box of 100 by 100. Shares go from 0 to 1, and over 1 the ring starts a second round. */
function Rings({ shares, active, className }: { shares: number[]; active?: number; className?: string }) {
  const thick = shares.length > 3 ? 8 : 10;
  return (
    <svg viewBox="0 0 100 100" className={cn("block -rotate-90 overflow-visible fill-none", className)} strokeWidth={thick} strokeLinecap="round" aria-hidden="true">
      {shares.map((share, index) => {
        const { tone } = seriesLine(index);
        const ring = { cx: 50, cy: 50, r: 50 - thick / 2 - index * (thick + 2), pathLength: 1 };
        const over = Math.min(Math.max(share - 1, 0), 0.96);
        return (
          <g key={index} className={cn("transition-opacity duration-150 motion-reduce:transition-none", active !== undefined && active !== index && "opacity-30")}>
            <circle {...ring} className={cn(tone, "opacity-20")} />
            {share > 0 && <circle {...ring} strokeDasharray={share < 1 ? `${share.toFixed(4)} 2` : undefined} className={tone} />}
            {/* The end of a second round lies on top of the first one, with a thin edge around it. */}
            {over > 0 && (
              <>
                <circle {...ring} strokeWidth={thick + 3} strokeDasharray="0.0001 2" strokeDashoffset={-over} className="stroke-background" />
                <circle {...ring} strokeDasharray={`${Math.min(over, 0.1).toFixed(4)} 2`} strokeDashoffset={-Math.max(over - 0.1, 0)} className={tone} />
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function ActivityRings({ label, goals, days, day, onDayChange, locale = "en-US", className, ...props }: ActivityRingsProps) {
  const lastKnown = days.findLastIndex(({ values }) => values);
  const [picked, setPicked] = useState<number>();
  const [active, setActive] = useState<number>();
  const chosen = Math.min(Math.max(day ?? picked ?? lastKnown, 0), Math.max(days.length - 1, 0));

  const shareOf = (values: number[] | undefined, index: number) => Math.max(values?.[index] ?? 0, 0) / (goals[index].goal || 1);
  const values = days[chosen]?.values;
  const now = useTween(Object.fromEntries(goals.map((_, index) => [index, shareOf(values, index)])), 500);
  const doneOn = (day?: ActivityDay) => goals.filter((_, index) => day?.values && shareOf(day.values, index) >= 1).length;

  return (
    <section data-slot="activity-rings" aria-label={label} className={cn("@container w-full text-sm", className)} {...props}>
      <div className="flex flex-col items-center gap-6 @md:flex-row @md:gap-10">
        <div className="relative size-52 shrink-0">
          <Rings shares={goals.map((_, index) => now[index])} active={active} className="size-full" />
          {/* With four rings there is no room in the middle. */}
          {goals.length > 1 && goals.length < 4 && (
            <p aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center leading-none">
              <span className="text-xl font-semibold tabular-nums">{`${doneOn(days[chosen])}/${goals.length}`}</span>
              <span className="mt-1 text-xs text-muted-foreground">done</span>
            </p>
          )}
        </div>
        <ul aria-live="polite" className="w-full min-w-0 flex-1">
          {goals.map(({ label: name, goal, unit, one, format }, index) => {
            const value = values?.[index] ?? 0;
            const write = (amount: number) => {
              const word = amount === 1 ? one : unit;
              return `${new Intl.NumberFormat(locale, format).format(amount)}${word ? ` ${word}` : ""}`;
            };
            const { style, unit: own, ...plain } = format ?? {};
            const bare = new Intl.NumberFormat(locale, style === "unit" && own ? plain : format).format;
            const left = Number((goal - value).toPrecision(12));
            return (
              <li key={name} onPointerEnter={() => setActive(index)} onPointerLeave={() => setActive(undefined)} className="border-b py-3 first:pt-0 last:border-0 last:pb-0">
                <p className="flex items-center gap-2.5">
                  <svg viewBox="0 0 12 12" className={cn("size-3 shrink-0", seriesLine(index).fill)} aria-hidden="true">
                    <circle cx="6" cy="6" r="6" />
                  </svg>
                  <span className="min-w-0 flex-1 truncate font-medium">{name}</span>
                  {left <= 0 && (
                    <svg viewBox="0 0 16 16" className="-me-1 size-4 shrink-0 text-success" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m3 8.5 3.5 3.5L13 4.5" />
                    </svg>
                  )}
                  <span className="font-medium whitespace-nowrap tabular-nums">{left > 0 ? `${write(left)} left` : "Done"}</span>
                </p>
                <p className="mt-0.5 ps-5.5 text-muted-foreground tabular-nums">
                  <span className="text-xl font-semibold text-foreground">{bare(value)}</span> of {write(goal)}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
      {days.length > 1 && (
        <RadioGroup<number>
          aria-label="Day"
          value={chosen}
          onValueChange={(next) => {
            setPicked(next);
            onDayChange?.(next);
          }}
          className="mt-6 grid auto-cols-fr grid-flow-col gap-0.5 border-t pt-4"
        >
          {days.map(({ label: name, values: amounts }, index) => (
            <Radio.Root
              key={name}
              value={index}
              disabled={!amounts}
              aria-label={amounts ? `${name}, ${doneOn({ label: name, values: amounts })} of ${goals.length} done` : `${name}, not yet`}
              className="flex min-w-0 cursor-pointer flex-col items-center gap-2 rounded-lg py-2 text-xs text-muted-foreground outline-ring transition-colors focus-visible:outline-2 data-checked:bg-accent data-checked:font-semibold data-checked:text-foreground not-data-disabled:hover:text-foreground data-disabled:cursor-default"
            >
              <Rings shares={goals.map((_, goal) => shareOf(amounts, goal))} className="size-7 @sm:size-9" />
              <span className="max-w-full truncate">{name}</span>
            </Radio.Root>
          ))}
        </RadioGroup>
      )}
    </section>
  );
}
