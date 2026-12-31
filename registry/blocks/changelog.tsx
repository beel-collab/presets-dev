"use client";

import { type CSSProperties, useState } from "react";
import { useLastVisit } from "@/components/presets/changelog-visit";
import { Badge } from "@/components/presets/badge";
import { ChipGroup } from "@/components/presets/chip-group";
import { EmptyState } from "@/components/presets/empty-state";
import { cn } from "@/lib/utils";

const kinds = { new: "New", better: "Better", fixed: "Fixed" };
const tints = { new: "green", better: "blue", fixed: "orange" } as const;
export type ChangeKind = keyof typeof kinds;

export interface ChangelogEntry {
  /** Used in the address of the entry, such as #quiet-hours. */
  id: string;
  /** Year-month-day. */
  date: string;
  title: string;
  text: string;
  changes?: { kind: ChangeKind; text: string }[];
}

export interface ChangelogProps {
  /** The newest first. */
  entries: ChangelogEntry[];
  /** The day people were here before, as year-month-day, from their account. Without it, the browser remembers. null turns the line off. */
  lastVisit?: string | null;
  /** The name under which the browser remembers the last visit. */
  storageKey?: string;
  locale?: string;
}

export function Changelog({ entries, lastVisit, storageKey = "changelog-visit", locale = "en-US" }: ChangelogProps) {
  const [chosen, setChosen] = useState<ChangeKind[]>([]);
  const remembered = useLastVisit(storageKey, entries[0]?.id, lastVisit === undefined);
  const kind = chosen[0];

  const visitDay = lastVisit ?? remembered?.day;
  // The newest entry of last time is safer than the day, because more can come out on the same day.
  const seen = remembered ? entries.findIndex(({ id }) => id === remembered.newest) : -1;
  const newCount = !visitDay ? 0 : seen >= 0 ? seen : entries.filter(({ date }) => date > visitDay).length;

  const shown = entries
    .map((entry, index) => ({ ...entry, isNew: index < newCount, changes: (entry.changes ?? []).filter((change) => !kind || change.kind === kind) }))
    .filter(({ changes }) => !kind || changes.length > 0);
  // What came out since the visit, and what was there before it.
  const [fresh, old] = [shown.filter(({ isNew }) => isNew), shown.filter(({ isNew }) => !isNew)];
  const count = (one: ChangeKind) => entries.reduce((sum, { changes }) => sum + (changes ?? []).filter((change) => change.kind === one).length, 0);
  const options = Object.entries(kinds).map(([value, label]) => ({ value: value as ChangeKind, label, count: count(value as ChangeKind), disabled: count(value as ChangeKind) === 0 }));

  const write = (options: Intl.DateTimeFormatOptions) => (day: string) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(new Date(day));
  const writeDate = write({ month: "long", day: "numeric", year: "numeric" });
  const writeDay = (day: string) => (day.slice(0, 4) === entries[0]?.date.slice(0, 4) ? write({ month: "long", day: "numeric" })(day) : writeDate(day));

  return (
    <section aria-labelledby="changelog-title" className="@container w-full">
      <div className="mx-auto max-w-3xl">
        <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pb-10">
          <div>
            <h2 id="changelog-title" className="text-3xl font-semibold tracking-tight @2xl:text-[2.625rem] @2xl:leading-[1.15]">
              What is new
            </h2>
            <p className="mt-2 min-h-6 text-base text-pretty text-muted-foreground tabular-nums">
              {visitDay && (newCount ? `${newCount} ${newCount === 1 ? "update" : "updates"} since you were here on ${writeDay(visitDay)}` : "You have seen everything")}
            </p>
          </div>
          {entries.length > 0 && <ChipGroup aria-label="Show only" multiple={false} options={options} value={chosen} onValueChange={setChosen} className="@md:w-72 sm:[&>div]:justify-end-safe" />}
        </header>

        {entries.length === 0 ? (
          <EmptyState title="Nothing here yet" description="The first update will show up on this page." />
        ) : (
          <ol>
            {fresh.map((entry, index) => (
              <Entry key={entry.id} entry={entry} index={index} date={writeDate(entry.date)} />
            ))}
            {fresh.length > 0 && visitDay && <VisitLine at={fresh.length} day={writeDay(visitDay)} isLast={old.length === 0} />}
            {old.map((entry, index) => (
              <Entry key={entry.id} entry={entry} index={index} date={writeDate(entry.date)} isLast={index === old.length - 1} />
            ))}
          </ol>
        )}
        <p role="status" className="sr-only">
          {kind && `${shown.length} ${shown.length === 1 ? "update" : "updates"} with something ${kinds[kind].toLowerCase()}`}
        </p>
      </div>
    </section>
  );
}

// The new part of the line is bright. It grows down to the place where people stopped last time, and turns there.
const grow = "bg-primary transition-transform duration-500 ease-[cubic-bezier(0.33,1,0.68,1)] [transition-delay:calc(var(--at)*160ms)] motion-reduce:transition-none";
const order = (at: number) => ({ "--at": at }) as CSSProperties;
const line = "absolute inset-y-0 left-0 @2xl:left-40";

function Entry({ entry, index, date, isLast }: { entry: ChangelogEntry & { isNew: boolean }; index: number; date: string; isLast?: boolean }) {
  const { id, title, text, changes = [], isNew } = entry;
  return (
    <li id={id} className={cn("relative grid scroll-mt-8 pl-6 @2xl:grid-cols-[10rem_minmax(0,1fr)] @2xl:pl-0", isLast ? "pb-1" : "pb-14")}>
      <span aria-hidden="true" className={cn(line, "w-px bg-border")} />
      {isNew && <span aria-hidden="true" className={cn(line, "w-0.5 rounded-full origin-top starting:scale-y-0", grow)} style={order(index)} />}
      <p className="text-sm leading-7 text-muted-foreground tabular-nums @2xl:sticky @2xl:top-6 @2xl:self-start">
        <time dateTime={entry.date}>{date}</time>
      </p>
      <div className="min-w-0 @2xl:pl-10">
        <h3 className="text-xl leading-7 font-semibold tracking-tight text-balance wrap-anywhere">
          <a href={`#${id}`} className="rounded-sm py-0.5 underline-offset-4 outline-ring hover:underline focus-visible:outline-2 focus-visible:outline-offset-2">
            {title}
          </a>
          {isNew && <span className="sr-only">, new for you</span>}
        </h3>
        <p className="mt-2 text-pretty text-muted-foreground">{text}</p>
        {changes.length > 0 && (
          <ul className="mt-5 flex flex-col gap-2.5 text-sm leading-6">
            {changes.map((change) => (
              <li key={change.text} className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-2">
                <span>
                  <Badge variant={tints[change.kind]}>{kinds[change.kind]}</Badge>
                </span>
                <span className="text-pretty wrap-anywhere">{change.text}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}

/** The turn of the line, with the day of the last visit at its end. */
function VisitLine({ at, day, isLast }: { at: number; day: string; isLast?: boolean }) {
  return (
    <li className={cn("relative", !isLast && "pb-14")}>
      {!isLast && <span aria-hidden="true" className={cn(line, "w-px bg-border")} />}
      <div className="flex h-0.5 items-center gap-4 @2xl:pl-40">
        <span aria-hidden="true" className={cn("h-0.5 flex-1 origin-left starting:scale-x-0", grow)} style={order(at)} />
        <span className="shrink-0 rounded-full bg-chosen px-2.5 py-1 text-xs font-medium text-chosen-ink transition-opacity duration-500 [transition-delay:calc(var(--at)*160ms+300ms)] motion-reduce:transition-none starting:opacity-0" style={order(at)}>
          You were here on {day}
        </span>
      </div>
    </li>
  );
}
