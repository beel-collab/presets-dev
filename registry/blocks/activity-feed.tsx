"use client";

import { type ReactNode, useMemo, useState, useSyncExternalStore } from "react";
import { dayOf, foldByDay, nameOfDay } from "@/components/presets/activity-feed-fold";
import { useStayInPlace } from "@/components/presets/activity-feed-motion";
import { ActivityFeedRow } from "@/components/presets/activity-feed-row";
import { type ActivityEvent, type ActivityPerson, type ActivityQuery, type LoadActivity, timeOf, useActivity } from "@/components/presets/activity-feed-state";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { ChipGroup } from "@/components/presets/chip-group";
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem } from "@/components/presets/combobox";
import { EmptyState } from "@/components/presets/empty-state";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export interface ActivityKind {
  value: string;
  label: string;
  /** For events that no person did. */
  icon?: ReactNode;
}

export interface ActivityFeedProps {
  /** The newest events, newest first. Pass a new array when something happened, and it slides in. Leave it out while you load. */
  events?: ActivityEvent[];
  /** There are older events than these. */
  hasOlder?: boolean;
  /** Gets older events, and the ones that match a filter. Throw an error when it did not work. */
  onLoad: LoadActivity;
  /** The kinds of things that happen in your product. */
  kinds: ActivityKind[];
  /** Everybody people can filter by. Without it, these are the people in the events that are here. */
  people?: ActivityPerson[];
  /** Shows gray shapes, also when the events are missing. */
  loading?: boolean;
  /** Pass it when loading the first events did not work. It is called when people press "Try again". */
  onRetry?: () => void;
  title?: string;
  locale?: string;
  /** Such as "Europe/Berlin". Without it, the time zone of the person's computer. */
  timeZone?: string;
  className?: string;
}

const never = () => () => {};
/** Checks once a minute, so Today becomes Yesterday at midnight. */
function everyMinute(change: () => void) {
  const timer = setInterval(change, 60_000);
  return () => clearInterval(timer);
}

const none: ActivityEvent[] = [];

export function ActivityFeed({ loading = false, ...props }: ActivityFeedProps) {
  const isLoading = loading || (!props.events && !props.onRetry);
  // It starts again when loading ends, so the first events are not news.
  return <Feed key={isLoading || props.onRetry ? "waiting" : "ready"} loading={isLoading} {...props} />;
}

function Feed({
  events: newest = none,
  hasOlder = true,
  onLoad,
  kinds,
  people: everybody,
  loading = false,
  onRetry,
  title = "Activity",
  locale = "en-US",
  timeZone,
  className,
}: ActivityFeedProps) {
  const feed = useActivity(newest, hasOlder, onLoad);
  const { query, events, status } = feed;
  const { list, remember, focusRow } = useStayInPlace(query);
  // Which day it was depends on the time zone, and the server does not know it.
  const isReady = useSyncExternalStore(never, () => true, () => false);
  const today = useSyncExternalStore(everyMinute, () => dayOf(Date.now(), timeZone), () => "");
  const days = useMemo(() => (isReady && !loading ? foldByDay(events, timeZone) : []), [isReady, loading, events, timeZone]);
  const [said, setSaid] = useState("");

  const write = useMemo(() => {
    const [clock, full, count] = [
      new Intl.DateTimeFormat(locale, { timeZone, hour: "numeric", minute: "2-digit" }),
      new Intl.DateTimeFormat(locale, { timeZone, dateStyle: "full", timeStyle: "short" }),
      new Intl.NumberFormat(locale),
    ];
    return { clock: (event: ActivityEvent) => clock.format(timeOf(event)), full: (event: ActivityEvent) => full.format(timeOf(event)), count: (number: number) => count.format(number) };
  }, [locale, timeZone]);

  const people = everybody ?? feed.people;
  const byName = useMemo(() => [...people].sort((a, b) => a.name.localeCompare(b.name, locale)), [people, locale]);
  const latest = newest[0];

  function filter(change: Partial<ActivityQuery>, pressed?: { id: string; name: string }) {
    remember(pressed);
    const next = { ...query, ...change };
    feed.setQuery(next);
    const only = [next.person?.name, next.thing?.name, ...kinds.filter(({ value }) => next.kinds.includes(value)).map(({ label }) => label)].filter(Boolean);
    setSaid(only.length ? `Showing only ${only.join(", ")}` : "Showing everything");
  }

  function press(event: ActivityEvent, name: "person" | "thing") {
    const isOn = query[name]?.id === event[name]?.id;
    filter({ [name]: isOn ? undefined : event[name] }, { id: event.id, name });
  }

  async function showOlder() {
    const button = document.activeElement;
    const [first] = await feed.loadOlder();
    // The button may be gone or far below now. Go on reading at the first event that came.
    if (first && (document.activeElement === button || document.activeElement === document.body)) requestAnimationFrame(() => focusRow(first.id));
  }

  const isWaiting = loading || !isReady;
  const isEmpty = !isWaiting && !events.length && status === "ready" && (!feed.isFiltered ? !feed.hasOlder || !newest.length : !feed.hasOlder);

  return (
    <Card data-slot="activity-feed" className={cn("@container w-full max-w-2xl gap-0 p-0 text-sm", className)}>
      <h2 className="px-4 pt-4 text-base leading-6 font-semibold">{title}</h2>
      {onRetry ? (
        <EmptyState kind="error" title="The activity did not load" description="Check your connection and try again." action={<Button onClick={onRetry}>Try again</Button>} />
      ) : !isWaiting && isEmpty && !feed.isFiltered ? (
        <EmptyState title="No activity yet" description="Changes made by you and your team show up here." />
      ) : (
        <>
          <div className="sticky top-0 z-10 rounded-t-xl border-b bg-card px-4 py-3">
            <div className="flex items-center gap-2">
              <Combobox
                items={byName}
                value={query.person ?? null}
                onValueChange={(person) => filter({ person: person ?? undefined })}
                itemToStringLabel={(person: ActivityPerson) => person.name}
                isItemEqualToValue={(a: ActivityPerson, b: ActivityPerson) => a.id === b.id}
                disabled={isWaiting}
              >
                <ComboboxInput aria-label="Person" placeholder="All members" className="h-8 w-36 shrink-0 @lg:w-44" />
                <ComboboxContent className="min-w-52" empty="Nobody with that name.">
                  {(person: ActivityPerson) => (
                    <ComboboxItem key={person.id} value={person}>
                      <span className="truncate">{person.name}</span>
                    </ComboboxItem>
                  )}
                </ComboboxContent>
              </Combobox>
              <ChipGroup
                aria-label="Kind"
                options={kinds}
                value={query.kinds}
                onValueChange={(values) => filter({ kinds: values })}
                disabled={isWaiting}
                // There is little room beside the names, so the chips stay in one row that slides.
                className="flex-1 **:data-[slot=chip-group]:flex-nowrap"
              />
            </div>
            {query.thing && (
              <div className="flex items-center gap-1 pt-3 transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0">
                <p className="min-w-0 flex-1 truncate text-muted-foreground">
                  Only <span className="font-medium text-foreground">{query.thing.name}</span>
                </p>
                {query.thing.href && (
                  <Button variant="ghost" size="sm" nativeButton={false} render={<a href={query.thing.href} />}>
                    Open
                  </Button>
                )}
                <Button variant="ghost" size="sm" className="-mr-3" onClick={() => {
                  filter({ thing: undefined });
                  list.current?.focus({ preventScroll: true });
                }}>
                  Clear
                </Button>
              </div>
            )}
          </div>

          <div ref={list} tabIndex={-1} role="region" aria-label={title} aria-busy={isWaiting || status === "loading"} className="px-4 pt-4 pb-4 outline-none">
            {days.map(({ day, rows }) => (
              <section key={day} className="pb-2 not-first:pt-2">
                <h3 className="pb-2 text-xs leading-5 font-medium text-muted-foreground">{nameOfDay(day, today, locale)}</h3>
                <ol>
                  {rows.map((row) => {
                    const kind = kinds.findIndex(({ value }) => value === row.events[0].kind);
                    return (
                      <ActivityFeedRow
                        key={row.key}
                        row={row}
                        query={query}
                        onPress={press}
                        icon={kinds[kind]?.icon}
                        isNew={feed.isNew(row.events[0].id)}
                        write={write}
                      />
                    );
                  })}
                </ol>
              </section>
            ))}
            {(isWaiting || (status === "loading" && events.length < 3)) && <Waiting rows={isWaiting ? 6 : 3} />}
            {isEmpty && (
              <EmptyState
                kind="no-results"
                title="No matching activity"
                description="Try another person or type."
                action={
                  <Button variant="secondary" onClick={() => {
                    filter({ kinds: [], person: undefined, thing: undefined });
                    list.current?.focus({ preventScroll: true });
                  }}>
                    Clear filters
                  </Button>
                }
              />
            )}
            {!isWaiting && !isEmpty && (
              <div className="flex min-h-9 flex-wrap items-center justify-center gap-x-3 gap-y-1 text-muted-foreground">
                {status === "failed" && <p role="alert">Couldn’t load older activity.</p>}
                {feed.hasOlder || status !== "ready" ? (
                  <Button variant="secondary" loading={status === "loading"} onClick={showOlder}>
                    {status === "failed" ? "Try again" : "Load more"}
                  </Button>
                ) : (
                  <p className="text-xs">{feed.isFiltered ? "No more results" : "Start of activity"}</p>
                )}
              </div>
            )}
          </div>
        </>
      )}
      <p role="status" className="sr-only">
        {said}
      </p>
      <p role="status" className="sr-only">
        {latest && feed.isNew(latest.id) && [latest.person?.name, latest.action, latest.thing?.name, latest.rest].filter(Boolean).join(" ")}
      </p>
    </Card>
  );
}

function Waiting({ rows }: { rows: number }) {
  return (
    <div>
      <span className="sr-only">Loading</span>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-3 py-2.5">
          <Skeleton className="size-7 shrink-0 rounded-full" />
          <Skeleton className={cn("h-3.5", index % 3 === 0 ? "w-3/5" : index % 3 === 1 ? "w-4/5" : "w-2/5")} />
        </div>
      ))}
    </div>
  );
}
