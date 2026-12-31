"use client";

import { type RefObject, useContext, useState } from "react";
import { BarFill } from "@/components/presets/roadmap-bar";
import { ticksOf } from "@/components/presets/roadmap-lines";
import { groupLooks, groups, isLate, type Plan, spansOf, writeSpan } from "@/components/presets/roadmap-plan";
import { RoadmapContext } from "@/components/presets/roadmap-state";
import { cn } from "@/lib/utils";

export interface RoadmapPhoneProps {
  plans: Plan[];
  folded: string[];
  onFold: (group: string) => void;
  selected?: string;
  unsaved: string[];
  list: RefObject<HTMLDivElement | null>;
  onOpen: (id: string) => void;
  className?: string;
}

/**
 * The form for phones. The whole time fits the width of the screen, so nobody has to scroll sideways.
 * The bars are too small to drag there. A press opens the plan, with buttons that move it.
 */
export function RoadmapPhone({ plans, folded, onFold, selected, unsaved, list, onOpen, className }: RoadmapPhoneProps) {
  const { now } = useContext(RoadmapContext);
  const spans = spansOf(plans);
  const all = [...spans.values()];
  const from = Math.min(now, ...all.map((span) => span.from)) - 2;
  const total = Math.max(now, ...all.map((span) => span.to)) + 2 - from;
  const place = (day: number) => `${((day - from) / total) * 100}%`;
  // About as wide as a phone. When the names of the months do not fit, it shows quarters.
  const { major, minor } = ticksOf(from, total, Math.min(340 / total, 4));
  const isInMonths = minor.some(({ label }) => label);
  const [opened, setOpened] = useState<string>();
  const stop = plans.some(({ id }) => id === opened) ? opened : undefined;

  return (
    <div ref={list} className={cn("pb-10", className)}>
      <div aria-hidden="true" className="sticky top-0 z-10 border-b bg-background px-4">
        <div className="relative h-8 text-xs text-muted-foreground">
          {(isInMonths ? minor : major).map(({ day, label, length }, index) => (
            // The first and the last month can be too short for their name.
            <span key={day} className={cn("absolute inset-y-0 flex items-center", index > 0 && "border-l pl-1.5")} style={{ left: place(Math.max(day, from)) }}>
              {Math.min(day + length, from + total) - day > total * (isInMonths ? 0.08 : 0.17) && label}
            </span>
          ))}
          <span className="absolute bottom-0 size-1.5 -translate-x-1/2 rounded-t-full bg-foreground" style={{ left: place(now + 0.5) }} />
        </div>
      </div>
      <div>
        {groups.map((group) => {
          const rows = plans.filter((plan) => plan.group === group);
          const isFolded = folded.includes(group);
          if (!rows.length) return null;
          return (
            <section key={group} aria-label={group}>
              <h2 className="mt-2">
                <button
                  type="button"
                  aria-expanded={!isFolded}
                  onClick={() => onFold(group)}
                  className="flex h-11 w-full cursor-pointer items-center gap-1.5 px-4 text-left text-base font-semibold outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2"
                >
                  <svg viewBox="0 0 24 24" className={cn("-ml-1 size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none", isFolded && "-rotate-90")} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m7 10 5 5 5-5" />
                  </svg>
                  <span aria-hidden="true" className={cn("mr-1 size-2.5 rounded-full", groupLooks[group]?.done)} />
                  <span>{group}</span>
                  <span className="px-0.5 text-sm font-normal text-muted-foreground tabular-nums">{rows.length}</span>
                </button>
              </h2>
              {!isFolded && (
                <ul>
                  {rows.map((plan) => {
                    const span = spans.get(plan.id)!;
                    return (
                      <li key={plan.id}>
                        <button
                          type="button"
                          data-phone-plan={plan.id}
                          onClick={() => {
                            setOpened(plan.id);
                            onOpen(plan.id);
                          }}
                          aria-current={(selected ?? stop) === plan.id || undefined}
                          className="block w-full cursor-pointer px-4 py-3 text-left text-sm outline-ring transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 active:bg-accent"
                        >
                          <span className="flex items-baseline justify-between gap-3">
                            <span className="min-w-0 truncate font-medium">{plan.name}</span>
                            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                              {unsaved.includes(plan.id) && <span className="mr-2 font-medium text-destructive">Not saved</span>}
                              {writeSpan(span)}{isLate(plan, now) && <span className="font-medium text-destructive">, late</span>}
                              <span className="sr-only">
                                , {plan.lead}, {plan.done}% done
                              </span>
                            </span>
                          </span>
                          <span className="relative mt-2.5 block h-3">
                            {/* Today. Only behind the bars, so it never runs through a name. */}
                            <span className="absolute -inset-y-1.5 w-px bg-foreground/35" style={{ left: place(now + 0.5) }} />
                            <span
                              className={cn("absolute inset-y-0 min-w-1.5 rounded-sm border transition-[left,width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", groupLooks[group]?.bar, plan.isFixed && "border-current")}
                              style={{ left: place(span.from), width: `${((span.to - span.from) / total) * 100}%` }}
                            >
                              <BarFill plan={plan} />
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
