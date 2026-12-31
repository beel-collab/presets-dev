"use client";

import { useMemo, useRef } from "react";
import { Badge } from "@/components/presets/badge";
import { type Incident, listDays, readDays, type Service, writeLength } from "@/components/presets/uptime-status-days";
import { Services, StateMark } from "@/components/presets/uptime-status-services";
import { cn } from "@/lib/utils";

export interface UptimeStatusProps {
  services: Service[];
  /** The newest first. One without an end is still going on. */
  incidents: Incident[];
  /** When the services were last checked, as an ISO time in UTC. It is also the last day of the history. */
  now: string;
  days?: number;
  locale?: string;
}

export function UptimeStatus({ services, incidents, now, days: count = 90, locale = "en-US" }: UptimeStatusProps) {
  const list = useRef<HTMLElement>(null);
  const days = useMemo(() => listDays(now, count), [now, count]);
  const history = useMemo(() => services.map((service) => readDays(service, incidents, days, now)), [services, incidents, days, now]);

  const open = incidents.filter(({ end }) => !end);
  const past = incidents.filter(({ end }) => end);
  const down = open.some(({ level }) => level === "down");
  const names = [...new Set(open.flatMap((one) => one.services))].map((id) => services.find((service) => service.id === id)?.name ?? id);
  const title = open.length === 0 ? "Everything works" : names.length === 1 ? `${names[0]}: ${down ? "down" : "slow"} right now` : `${names.length} services have a problem`;

  function goTo(id: string) {
    const item = list.current?.querySelector<HTMLElement>(`[data-incident="${CSS.escape(id)}"]`);
    const older = item?.closest("details");
    if (older) older.open = true;
    item?.focus({ preventScroll: true });
    item?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  // The large title already says the name when only one service has a problem.
  const item = (incident: Incident, as?: "h3") => <IncidentItem key={incident.id} as={as} incident={incident} services={incident.end || names.length > 1 ? services : undefined} now={now} locale={locale} />;

  // Without any service, nobody can say that everything works.
  if (services.length === 0 && incidents.length === 0)
    return (
      <section aria-labelledby="uptime-title" className="mx-auto w-full max-w-3xl rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4">
        <h2 id="uptime-title" className="text-lg font-semibold">
          Nothing is watched yet
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">The first service shows up here, with its history.</p>
      </section>
    );

  return (
    <section ref={list} aria-labelledby="uptime-title" className="@container w-full">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <header className="rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
          <div
            className={cn(
              "-m-px flex items-start gap-4 rounded-xl p-4 @lg:p-5",
              open.length === 0 ? "bg-green-soft text-green-ink" : down ? "bg-red-soft text-red-ink" : "bg-yellow-soft text-yellow-ink",
            )}
          >
            <StateMark level={open.length === 0 ? undefined : down ? "down" : "slow"} className="size-8 @lg:size-9" />
            <div>
              <h2 id="uptime-title" className="text-2xl leading-8 font-semibold tracking-tight text-balance @lg:text-3xl @lg:leading-9">
                {title}
              </h2>
              <p className="mt-1 text-sm">
                Checked <Time at={now} locale={locale} withDay />
              </p>
            </div>
          </div>
          {open.length > 0 && <ol className="divide-y px-4 @lg:px-5">{open.map((one) => item(one, "h3"))}</ol>}
        </header>

        <Services services={services} history={history} days={days} incidents={incidents} now={now} locale={locale} onOpen={goTo} />

        <section aria-labelledby="uptime-past" className="rounded-xl border border-transparent bg-card shadow-(--shadow-box) px-4 pt-4 pb-2 @lg:px-5">
          <h3 id="uptime-past" className="font-semibold">
            Past problems
          </h3>
          {past.length === 0 ? (
            <p className="mt-1 mb-3 text-sm text-muted-foreground">None in the last {count} days.</p>
          ) : (
            <>
              <ol className="divide-y">{past.slice(0, 5).map((one) => item(one))}</ol>
              {past.length > 5 && (
                // Older ones are in the page too, for search engines and without JavaScript.
                <details className="group border-t">
                  <summary className="flex h-10 pointer-coarse:h-11 w-fit cursor-pointer items-center rounded-(--radius-button) text-sm text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2">
                    <span className="group-open:hidden">Show {past.length - 5} older</span>
                    <span className="hidden group-open:inline">Show less</span>
                  </summary>
                  <ol className="divide-y border-t">{past.slice(5).map((one) => item(one))}</ol>
                </details>
              )}
            </>
          )}
        </section>
      </div>
    </section>
  );
}

function IncidentItem({ as: Title = "h4", incident, services, now, locale }: { as?: "h3" | "h4"; incident: Incident; /** Leave it out to not say which services it is about. */ services?: Service[]; now: string; locale: string }) {
  const { id, title, level, start, end, updates } = incident;
  const minutes = Math.round((Date.parse(end ?? now) - Date.parse(start)) / 60_000);
  const names = incident.services.map((one) => services?.find((service) => service.id === one)?.name ?? one);

  return (
    <li className="py-2.5 text-sm">
      <div data-incident={id} tabIndex={-1} className="-mx-3 rounded-md px-3 py-2 -outline-offset-2 outline-ring focus:outline-2">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
          <Title className="font-semibold text-pretty wrap-anywhere">{title}</Title>
          <Badge variant={level === "down" ? "destructive" : "yellow"} className="tabular-nums">
            <StateMark level={level} />
            {level === "down" ? "Down" : "Slow"} {end ? "for" : "since"} {end ? writeLength(minutes) : <Time at={start} locale={locale} />}
          </Badge>
        </div>
        {services && (
          <p className="text-muted-foreground">
            {names.join(", ")}
            {end && (
              <>
                , <Time at={start} locale={locale} withDay />
              </>
            )}
          </p>
        )}
        <ol className="mt-3 flex flex-col gap-2">
          {updates.map(({ at, text }, index) => (
            <li key={at} className="grid gap-x-4 @md:grid-cols-[4rem_minmax(0,1fr)]">
              <span className="text-xs leading-5 text-muted-foreground tabular-nums">
                <Time at={at} locale={locale} />
              </span>
              <span className={cn("text-pretty wrap-anywhere", index > 0 && "text-muted-foreground")}>{text}</span>
            </li>
          ))}
        </ol>
      </div>
    </li>
  );
}

/** Always UTC, so the page is the same for everyone, and fits the days above. */
function Time({ at, locale, withDay }: { at: string; locale: string; withDay?: boolean }) {
  const write = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(new Date(at)).replace(/\u202f/g, " ");
  const time = write({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return (
    <time dateTime={at}>
      {/* Written one by one: browsers join a day and a time in different ways, and then the page of the server does not fit. */}
      {withDay ? `${write({ month: "short", day: "numeric" })}, ${time} UTC` : time}
    </time>
  );
}
