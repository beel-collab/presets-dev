"use client";

import { type CSSProperties, memo, type PointerEvent, useRef } from "react";
import { Badge } from "@/components/presets/badge";
import { useScrub } from "@/components/presets/chart-parts";
import { StateMark } from "@/components/presets/state-mark";
import { type Incident, type Level, readUptime, type Service, type ServiceDay, writeLength, writeUptime } from "@/components/presets/uptime-status-days";
import { cn } from "@/lib/utils";

export { StateMark };

/** On a phone more days would run into one block. */
const few = 45;

/** What a service did on one day. */
function describe({ watched, down, slow, incidents }: ServiceDay) {
  if (!watched) return "Not watched yet";
  if (down) return `Down for ${writeLength(down)}`;
  if (slow || incidents.length) return `Slow for ${writeLength(slow)}`;
  return "Worked all day";
}

/** How a service did over some days, in a word or a number. */
function sum(list: ServiceDay[], now: string) {
  const share = readUptime(list, now);
  return share === null ? "New" : share === 1 ? "Never down" : writeUptime(share);
}

// There are hundreds of them, and pointing at a day changes none.
const Bar = memo(function Bar({ day, isOld }: { day: ServiceDay; isOld: boolean }) {
  const slow = !day.down && day.incidents.length > 0;
  return (
    <span className={cn("flex h-full flex-1 flex-col justify-end gap-0.5 px-px", isOld && "@max-md:hidden")}>
      {!day.watched ? (
        <span className="h-0.5 rounded-full bg-foreground/20" />
      ) : (
        <>
          {/* A slow day is half as high. A day with a stop has a gap in it. */}
          {day.down > 0 && <span className="h-1/3 rounded-[2px] bg-destructive" />}
          <span className={cn("rounded-[2px]", day.down ? "min-h-0 flex-1 bg-destructive" : slow ? "h-1/2 bg-warning" : "h-full bg-success/65")} />
        </>
      )}
    </span>
  );
});

interface ServicesProps {
  services: Service[];
  /** The days of each service, in the same order. */
  history: ServiceDay[][];
  days: number[];
  incidents: Incident[];
  now: string;
  locale: string;
  /** Goes to an incident further down. */
  onOpen: (id: string) => void;
}

/** All services share one line of days. Pointing at a day asks every service about it. */
export function Services({ services, history, days, incidents, now, locale, onOpen }: ServicesProps) {
  const pressedAt = useRef<number>(null);
  const writeDay = new Intl.DateTimeFormat(locale, { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }).format;
  const { active, setActive, slider } = useScrub({
    label: "Day",
    count: days.length,
    start: days.length - 1,
    describe: (index) => {
      const bad = services.flatMap(({ name }, row) => (history[row][index].incidents.length ? `${name}: ${describe(history[row][index]).toLowerCase()}` : []));
      return `${writeDay(days[index])}. ${bad.length ? `${bad.join(", ")}.` : "Everything worked."}`;
    },
  });
  const known = (index: number) => incidents.find(({ id }) => history.some((list) => list[index].incidents.includes(id)));

  function point(event: PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const bars = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-days] > *")];
    const first = Math.max(bars.findIndex((bar) => bar.offsetWidth > 0), 0);
    const index = first + Math.floor(((event.clientX - box.left) / box.width) * (days.length - first));
    setActive(Math.min(Math.max(index, first), days.length - 1));
  }

  return (
    <div className="rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <div
        {...slider}
        onPointerLeave={undefined}
        onKeyDown={(event) => {
          const found = active !== undefined && event.key === "Enter" && known(active);
          if (found) onOpen(found.id);
          else slider.onKeyDown(event);
        }}
        className="sticky top-0 z-10 flex h-12 cursor-default items-center justify-between gap-4 rounded-t-xl border-b bg-card px-4 text-sm @lg:px-5 text-muted-foreground -outline-offset-2 outline-ring focus-visible:outline-2"
      >
        <span className={cn("tabular-nums", active !== undefined && "font-medium text-foreground")}>
          {active === undefined ? (
            <>
              Last <span className="@max-md:hidden">{days.length}</span>
              <span className="@md:hidden">{Math.min(few, days.length)}</span> days
            </>
          ) : (
            writeDay(days[active])
          )}
        </span>
        <span className="text-right">
          {active === undefined ? (
            <>
              Uptime
            </>
          ) : known(active) ? (
            "Press to read more"
          ) : (
            ""
          )}
        </span>
      </div>
      <ul className="divide-y px-4 @lg:px-5">
        {services.map((service, row) => {
          const list = history[row];
          const day = active === undefined ? undefined : list[active];
          const level = incidents.reduce<Level | undefined>((worst, one) => (!one.end && one.services.includes(service.id) && worst !== "down" ? one.level : worst), undefined);
          return (
            <li key={service.id} className="py-4">
              <div className="mb-2.5 flex items-baseline justify-between gap-4 text-sm">
                <h3 className="flex min-w-0 items-center gap-2 font-medium">
                  <span className="truncate">{service.name}</span>
                  {level && (
                    <Badge variant={level === "down" ? "destructive" : "yellow"}>
                      <StateMark level={level} />
                      {level === "down" ? "Down now" : "Slow now"}
                    </Badge>
                  )}
                </h3>
                <p className={cn("shrink-0 tabular-nums", day?.down ? "font-medium text-red-ink" : day?.incidents.length ? "font-medium text-yellow-ink" : "text-muted-foreground")}>
                  {/* The number always belongs to the days that are drawn. */}
                  {day ? (
                    describe(day)
                  ) : (
                    <>
                      <span className="@max-md:hidden">{sum(list, now)}</span>
                      <span className="@md:hidden">{sum(list.slice(-few), now)}</span>
                    </>
                  )}
                </p>
              </div>
              <div
                aria-hidden="true"
                className="relative flex h-9 cursor-pointer touch-pan-y"
                onPointerDown={(event) => {
                  pressedAt.current = event.pointerType === "mouse" ? null : (active ?? -1);
                  point(event);
                }}
                onPointerMove={point}
                onPointerLeave={slider.onPointerLeave}
                onClick={() => {
                  // With a finger, the first tap shows the day and the second one opens it.
                  const found = active !== undefined && (pressedAt.current === null || pressedAt.current === active) && known(active);
                  if (found) onOpen(found.id);
                }}
              >
                <span data-days="" className="flex size-full">
                  {list.map((one, index) => (
                    <Bar key={days[index]} day={one} isOld={index < days.length - few} />
                  ))}
                </span>
                {active !== undefined && (
                  <span
                    className="pointer-events-none absolute -inset-y-1 left-0 w-[calc(100%/var(--shown))] translate-x-[calc(max(0,var(--at)+var(--shown))*100%)] rounded-[3px] border border-foreground bg-foreground/10 [--shown:var(--all)] @max-md:[--shown:var(--few)]"
                    style={{ "--at": active - days.length, "--all": days.length, "--few": Math.min(few, days.length) } as CSSProperties}
                  />
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {services.length > 0 && (
        <p aria-hidden="true" className="-mt-3 flex justify-between px-4 pb-4 text-xs text-muted-foreground @lg:px-5">
          <span className="@max-md:hidden">{days.length} days ago</span>
          <span className="@md:hidden">{Math.min(few, days.length)} days ago</span>
          <span>Today</span>
        </p>
      )}
    </div>
  );
}
