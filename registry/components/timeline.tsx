"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { type ComponentProps, type ReactNode, useMemo, useState, useSyncExternalStore } from "react";
import { Avatar } from "@/components/presets/avatar";
import { cn } from "@/lib/utils";

export interface TimelineEvent {
  id: string;
  /** When it happened: a Date, an ISO string or milliseconds. */
  at: Date | string | number;
  /** What happened. With a person, it goes on after the name: "approved the budget". */
  title: string;
  person?: { name: string; src?: string };
  /** An SVG. It shows when there is no person. Without both, there is a dot. */
  icon?: ReactNode;
  /** More about it, behind a button. */
  details?: ReactNode;
}

export interface TimelineProps extends Omit<ComponentProps<"div">, "children"> {
  /** In any order. The newest shows first. */
  events: TimelineEvent[];
  /** Shown when there are no events. */
  empty?: ReactNode;
  locale?: string;
  /** Such as "Europe/Berlin". Without it, the page first shows UTC, then the time of the person's computer. */
  timeZone?: string;
}

const never = () => () => {};
/** Checks once a minute, so Today becomes Yesterday at midnight. */
function everyMinute(change: () => void) {
  const timer = setInterval(change, 60_000);
  return () => clearInterval(timer);
}

/** The day somewhere on earth, as 2026-05-14. */
const dayOf = (time: number, timeZone?: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(time);

function nameOfDay(day: string, today: string, locale: string) {
  const noon = Date.parse(`${day}T12:00Z`);
  if (day === today) return "Today";
  if (today && noon === Date.parse(`${today}T12:00Z`) - 86_400_000) return "Yesterday";
  return new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: day.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric",
  }).format(noon);
}

export function Timeline({
  events,
  empty = "Nothing has happened yet.",
  locale = "en-US",
  timeZone: wantedZone,
  className,
  ...props
}: TimelineProps) {
  // The server does not know the time zone or the day, so the first render leaves both out.
  const isReady = useSyncExternalStore(never, () => true, () => false);
  const timeZone = wantedZone ?? (isReady ? undefined : "UTC");
  const today = useSyncExternalStore(everyMinute, () => dayOf(Date.now(), timeZone), () => "");

  const days = useMemo(() => {
    const newestFirst = events
      // 0 when the time cannot be read. Those come last.
      .map((event) => ({ ...event, time: new Date(event.at).getTime() || 0 }))
      .sort((a, b) => b.time - a.time);
    const found = new Map<string, typeof newestFirst>();
    for (const event of newestFirst) {
      const day = event.time ? dayOf(event.time, timeZone) : "";
      found.set(day, [...(found.get(day) ?? []), event]);
    }
    return [...found];
  }, [events, timeZone]);

  // Only events that come in later slide in. Older ones, loaded at the end, just appear.
  const newest = days[0]?.[1][0];
  const [startedAt] = useState(newest?.time ?? 0);
  const isNew = (time: number) => time > startedAt;

  const clock = new Intl.DateTimeFormat(locale, { timeZone, hour: "numeric", minute: "2-digit" });
  const full = new Intl.DateTimeFormat(locale, { timeZone, dateStyle: "full", timeStyle: "short" });
  // Browsers and servers do not agree on the kind of space before PM.
  const write = (format: Intl.DateTimeFormat, time: number) => format.format(time).replace(/\u202f/g, " ");

  return (
    <div data-slot="timeline" className={cn("relative w-full text-sm", className)} {...props}>
      {!newest && <p className="text-muted-foreground">{empty}</p>}
      <p role="status" className="sr-only">
        {newest && isNew(newest.time) && `${newest.person?.name ?? ""} ${newest.title}`}
      </p>
      {days.map(([day, items]) => (
        <section key={day} className="group/day">
          <Reveal isNew={isNew(items[items.length - 1].time)}>
            <h3 className="pb-3 text-xs font-semibold text-muted-foreground">{day ? nameOfDay(day, today, locale) : "No date"}</h3>
          </Reveal>
          <ol className="pb-4 group-last/day:pb-0">
            {items.map(({ id, time, title, person, icon, details }, index) => {
              const isDot = !person && !icon;
              const next = items[index + 1];
              const line = (
                <span className="min-w-0 flex-1 text-pretty wrap-anywhere">
                  {person && <span className="font-medium">{person.name} </span>}
                  <span className={cn(person && "text-muted-foreground")}>{title}</span>
                </span>
              );
              const when = time > 0 && (
                <time dateTime={new Date(time).toISOString()} title={write(full, time)} className="shrink-0 text-xs leading-5 text-muted-foreground tabular-nums">
                  {write(clock, time)}
                </time>
              );
              return (
                <li key={id} className="group/event">
                  <Reveal isNew={isNew(time)}>
                    <div className="relative flex gap-3 pb-4 group-last/event:pb-1">
                      {/* The line runs between the pictures, not behind them, so it fits on any background. */}
                      {isDot && index > 0 && <span aria-hidden="true" className="absolute top-0 left-3.25 h-1.5 w-px bg-border" />}
                      {next && (
                        <span
                          aria-hidden="true"
                          className={cn("absolute left-3.25 w-px bg-border", isDot ? "top-5.5" : "top-8", next.person || next.icon ? "bottom-1" : "bottom-0")}
                        />
                      )}
                      <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center">
                        {person ? (
                          <Avatar name={person.name} src={person.src} size="sm" />
                        ) : icon ? (
                          <span className="grid size-7 place-items-center rounded-full bg-chosen text-chosen-ink [&_svg]:size-3.5">{icon}</span>
                        ) : (
                          <span className="size-1.75 -translate-x-px rounded-full bg-primary" />
                        )}
                      </span>
                      {details ? (
                        <Collapsible.Root className="min-w-0 flex-1">
                          <Collapsible.Trigger className="group -mx-1.5 flex min-h-7 w-[calc(100%+0.75rem)] cursor-pointer items-start gap-3 rounded-md px-1.5 py-1 text-left -outline-offset-2 outline-ring focus-visible:outline-2">
                            <span className="flex min-w-0 flex-1 items-start gap-1.5">
                              <span className="min-w-0">{line}</span>
                              <Chevron />
                            </span>
                            {when}
                          </Collapsible.Trigger>
                          <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
                            <div className="pt-1.5 pb-2 text-pretty text-muted-foreground">{details}</div>
                          </Collapsible.Panel>
                        </Collapsible.Root>
                      ) : (
                        <div className="flex min-w-0 flex-1 items-start gap-3 py-1">
                          {line}
                          {when}
                        </div>
                      )}
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}

/** Opens a space for something new, so everything below moves down instead of jumping. */
function Reveal({ isNew, children }: { isNew: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(
        "grid grid-rows-[1fr]",
        isNew &&
          "transition-[grid-template-rows,opacity,translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:-translate-y-2 starting:grid-rows-[0fr] starting:opacity-0",
      )}
    >
      {/* Clipped only up and down, so focus outlines at the sides stay whole. */}
      <div className="min-h-0 min-w-0 overflow-y-clip">{children}</div>
    </div>
  );
}

function Chevron() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="mt-0.75 size-3.5 shrink-0 text-muted-foreground transition-[rotate,color] duration-200 group-hover:text-foreground group-data-panel-open:rotate-90 motion-reduce:transition-none"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}
