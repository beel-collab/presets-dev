"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import type { ComponentProps, ReactNode } from "react";
import { StateMark } from "@/components/presets/state-mark";
import { cn } from "@/lib/utils";

export type ProviderDay = "good" | "slow" | "down" | null;

export interface Provider {
  id: string;
  name: string;
  /** The models people use from it, such as "Claude Opus, Claude Haiku". */
  models?: string;
  /** A small logo. */
  icon?: ReactNode;
  /** Leave it out while all is well. */
  state?: "slow" | "down";
  /** How long the first word of an answer takes, in milliseconds. */
  speed?: number;
  /** One entry for each day, the newest last. Use null for a day it was not watched. */
  days: ProviderDay[];
  /** The share of these days it worked, from 0 to 1. */
  uptime?: number;
  /** What is going on. With it, people can open the row. */
  problem?: {
    title: string;
    /** The newest first. The times are ISO times in UTC. */
    updates: { at: string; text: string }[];
    /** Its own status page. */
    href?: string;
  };
}

const words = {
  good: "Works",
  slow: "Slow",
  down: "Down",
  allWell: (count: number) => (count === 1 ? "It works" : `All ${count} work`),
  trouble: (bad: number, count: number) => (count === 1 ? "It has a problem" : `${bad} of ${count} ${bad === 1 ? "has" : "have"} a problem`),
  days: (count: number, bad: number) => `Last ${count} days: ${bad === 0 ? "no problems" : `problems on ${bad} ${bad === 1 ? "day" : "days"}`}`,
  speed: "Answers in",
  history: (count: number) => `Last ${count} days`,
  uptime: "Uptime",
  page: "Status page",
  empty: "No services yet",
};

export interface ProviderStatusProps extends Omit<ComponentProps<"section">, "children"> {
  providers: Provider[];
  /** The ids of the rows that are open at first. Without it, the first one that is down is open. */
  defaultOpen?: string[];
  /** The heading level that fits the page. */
  as?: "h2" | "h3" | "h4";
  locale?: string;
  /** Your own words, such as for another language. */
  names?: Partial<typeof words>;
}

const inks = { good: "text-green-ink", slow: "text-yellow-ink", down: "text-red-ink" };

const layout = "grid w-full items-center gap-x-4 gap-y-2 py-3 text-start @max-lg:grid-cols-[minmax(0,1fr)_auto_auto] @lg:grid-cols-[minmax(0,1fr)_4.5rem_4.5rem_12.5rem_4rem] @lg:pe-8";

/** A slow day is half as high, and a day it was down has a gap. So nobody needs the colors. */
function Day({ day }: { day: ProviderDay }) {
  return (
    <span className="flex h-full flex-1 flex-col justify-end gap-0.5">
      {day === "down" && <span className="h-1/3 rounded-[2px] bg-destructive" />}
      <span className={cn("rounded-[2px]", { good: "h-full bg-success/65", slow: "h-1/2 bg-warning", down: "min-h-0 flex-1 bg-destructive" }[day ?? "good"], day === null && "h-0.5 bg-foreground/20")} />
    </span>
  );
}

function Arrow({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4.5 text-muted-foreground transition-transform duration-200 group-hover:text-foreground group-data-[panel-open]:rotate-180 motion-reduce:transition-none", className)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function ProviderStatus({ providers, defaultOpen, as: Title = "h3", locale = "en-US", names, className, ...props }: ProviderStatusProps) {
  const text = { ...words, ...names };
  const bad = providers.filter(({ state }) => state);
  const open = defaultOpen ?? bad.filter(({ state }) => state === "down").slice(0, 1).map(({ id }) => id);

  const hasSpeed = providers.some(({ speed }) => speed !== undefined);
  const hasUptime = providers.some(({ uptime }) => uptime !== undefined);

  function writeSpeed(speed: number) {
    const long = speed >= 1000;
    return new Intl.NumberFormat(locale, { style: "unit", unit: long ? "second" : "millisecond", maximumFractionDigits: long ? 1 : 0 }).format(long ? speed / 1000 : speed);
  }
  // Rounded down, so 99.996% does not become 100%.
  const writeUptime = (share: number) => new Intl.NumberFormat(locale, { style: "percent", minimumFractionDigits: share === 1 ? 0 : 2 }).format(Math.floor(share * 10_000) / 10_000);
  const writeTime = (at: string) => new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "UTC" }).format(new Date(at));

  return (
    <section data-slot="provider-status" className={cn("@container w-full text-sm", className)} {...props}>
      <Title className="flex items-center gap-2.5 text-lg font-semibold">
        {providers.length > 0 && <StateMark level={bad.some(({ state }) => state === "down") ? "down" : bad[0]?.state} className="size-6" />}
        {providers.length === 0 ? text.empty : bad.length ? text.trouble(bad.length, providers.length) : text.allWell(providers.length)}
      </Title>
      {providers.length > 0 && (
        <div aria-hidden="true" className={cn(layout, "mt-4 border-b pt-0 pb-2 text-xs text-muted-foreground @max-lg:hidden")}>
          <span className="col-start-3 text-end">{hasSpeed && text.speed}</span>
          <span className="ps-6">{text.history(Math.max(...providers.map(({ days }) => days.length)))}</span>
          <span className="text-end">{hasUptime && text.uptime}</span>
        </div>
      )}
      <ul className="divide-y @max-lg:mt-2">
        {providers.map(({ id, name, models, icon, state, speed, days, uptime, problem }) => {
          const row = (
            <>
              <span className="flex min-w-0 items-center gap-3 @max-lg:col-span-2">
                {icon}
                <span className="min-w-0">
                  <span className="block truncate font-medium">{name}</span>
                  {models && <span className="block text-pretty text-muted-foreground @lg:truncate">{models}</span>}
                </span>
              </span>
              <span className={cn("flex items-center gap-1.5 font-medium @max-lg:justify-self-end", inks[state ?? "good"])}>
                <StateMark level={state} className="size-4" />
                {text[state ?? "good"]}
                {problem && <Arrow className="@lg:hidden" />}
              </span>
              <span className={cn("tabular-nums @lg:text-end", speed === undefined && "@max-lg:hidden", state ? cn("font-medium", inks[state]) : "text-muted-foreground")}>
                {speed !== undefined && (
                  <>
                    <span className="@lg:sr-only">{text.speed} </span>
                    {writeSpeed(speed)}
                  </>
                )}
              </span>
              <span className={cn("flex h-6 gap-0.5 @lg:ps-6", speed !== undefined && "@max-lg:order-last @max-lg:col-span-3")} role="img" aria-label={text.days(days.length, days.filter((day) => day === "slow" || day === "down").length)}>
                {days.map((day, index) => (
                  <Day key={index} day={day} />
                ))}
              </span>
              <span className="text-end text-muted-foreground tabular-nums @max-lg:col-span-2">
                {uptime !== undefined && (
                  <>
                    <span className="@lg:sr-only">{text.uptime} </span>
                    {writeUptime(uptime)}
                  </>
                )}
              </span>
            </>
          );
          if (!problem)
            return (
              <li key={id} className={layout}>
                {row}
              </li>
            );
          return (
            <Collapsible.Root key={id} render={<li />} defaultOpen={open.includes(id)}>
              <Collapsible.Trigger className={cn(layout, "group relative cursor-pointer rounded-md outline-ring focus-visible:outline-2")}>
                {row}
                <Arrow className="absolute end-0 top-1/2 -translate-y-1/2 @max-lg:hidden" />
              </Collapsible.Trigger>
              <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-[ending-style]:h-0 data-[starting-style]:h-0 motion-reduce:transition-none">
                <div className={cn("mb-4 rounded-lg p-4", state === "slow" ? "bg-yellow-soft text-yellow-ink" : "bg-red-soft text-red-ink")}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <p className="font-semibold text-pretty">{problem.title}</p>
                    {problem.href && (
                      <a href={problem.href} className="rounded-sm py-1 font-medium underline underline-offset-4 outline-ring focus-visible:outline-2">
                        {text.page}
                      </a>
                    )}
                  </div>
                  <ol className="mt-2 flex flex-col gap-2">
                    {problem.updates.map(({ at, text: said }) => (
                      <li key={at} className="flex flex-col @lg:flex-row @lg:gap-3">
                        <time dateTime={at} className="shrink-0 tabular-nums">
                          {writeTime(at)} UTC
                        </time>
                        <span className="text-pretty">{said}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </Collapsible.Panel>
            </Collapsible.Root>
          );
        })}
      </ul>
    </section>
  );
}
