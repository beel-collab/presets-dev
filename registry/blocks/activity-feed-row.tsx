"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import type { ReactNode } from "react";
import type { ActivityRow } from "@/components/presets/activity-feed-fold";
import type { ActivityEvent, ActivityPerson, ActivityQuery, ActivityThing } from "@/components/presets/activity-feed-state";
import { Avatar } from "@/components/presets/avatar";
import { ExpandableText } from "@/components/presets/expandable-text";
import { cn } from "@/lib/utils";

export interface ActivityRowProps {
  row: ActivityRow;
  query: ActivityQuery;
  /** Called with the person or thing whose name was pressed. */
  onPress: (event: ActivityEvent, name: "person" | "thing") => void;
  /** The picture of the kind. */
  icon?: ReactNode;
  isNew: boolean;
  write: { clock: (event: ActivityEvent) => string; full: (event: ActivityEvent) => string; count: (count: number) => string };
}

const quietButton =
  "relative cursor-pointer rounded-sm outline-ring transition-colors after:absolute after:-inset-x-1 after:-inset-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none";

/** The names of up to three, and how many more there are. */
function firstNames(names: string[], count: (count: number) => string) {
  const different = [...new Set(names)];
  const shown = different.length > 4 ? different.slice(0, 3) : different;
  return shown.join(", ") + (different.length > shown.length ? ` and ${count(different.length - shown.length)} more` : "");
}

export function ActivityFeedRow({ row, query, onPress, icon, isNew, write }: ActivityRowProps) {
  const { events, fold } = row;
  const [event] = events;
  const { person, action, thing, rest, many, text } = event;
  const others = new Set(events.map((one) => one.person?.id)).size - 1;
  const things = new Set(events.map((one) => one.thing?.id)).size;

  const name = (from: ActivityEvent, which: "person" | "thing") => {
    const target: ActivityPerson | ActivityThing | undefined = from[which];
    if (!target) return null;
    const isOn = query[which]?.id === target.id;
    return (
      <button
        type="button"
        data-name={which}
        aria-pressed={isOn}
        title={isOn ? "Show everything again" : `Show only ${target.name}`}
        onClick={() => onPress(from, which)}
        className={cn(quietButton, "inline max-w-full text-left font-medium text-foreground wrap-anywhere decoration-muted-foreground/60 underline-offset-4 hover:underline", isOn && "underline")}
      >
        {target.name}
      </button>
    );
  };

  const when = (one: ActivityEvent) => (
    <time dateTime={new Date(one.at).toISOString()} title={write.full(one)} className="shrink-0 text-xs leading-6 text-muted-foreground tabular-nums">
      {write.clock(one)}
    </time>
  );

  const oldest = events[events.length - 1];
  const summary =
    fold === "people"
      ? firstNames(events.map((one) => one.person!.name), write.count)
      : fold === "things"
        ? firstNames(events.map((one) => one.thing!.name), write.count)
        : `Between ${write.clock(oldest)} and ${write.clock(event)}`;

  return (
    <li
      data-slot="activity-feed-row"
      data-events={events.map(({ id }) => id).join(" ")}
      className={cn(
        "grid grid-rows-[1fr]",
        isNew && "transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:grid-rows-[0fr] starting:opacity-0",
      )}
    >
      {/* Clipped only up and down, so focus outlines at the sides stay whole. */}
      <div className="relative flex min-h-0 min-w-0 gap-3 overflow-y-clip pb-4">
        {/* The line from this event to the next one. */}
        <span aria-hidden="true" className="absolute top-8 bottom-1 left-3.5 w-px bg-border [li:last-child_&]:hidden" />
        <span aria-hidden="true" className="relative size-7 shrink-0">
          {person && !person.icon ? (
            <Avatar name={person.name} src={person.src} size="sm" />
          ) : (
            <span className="grid size-7 place-items-center rounded-md border bg-card text-foreground [&_svg]:size-4">{person?.icon ?? icon}</span>
          )}
        </span>
        <div className="min-w-0 flex-1 pt-0.5">
          <div className="flex items-start gap-3">
            <p className="min-w-0 flex-1 text-sm leading-6 text-pretty wrap-anywhere text-muted-foreground">
              {name(event, "person")}
              {fold === "people" && ` and ${write.count(others)} ${others === 1 ? "other" : "others"}`} {action}{" "}
              {fold === "things" ? <span className="font-medium text-foreground">{`${write.count(things)} ${many}`}</span> : name(event, "thing")}
              {fold === "times" ? ` ${write.count(events.length)} times` : rest && ` ${rest}`}
            </p>
            {when(event)}
          </div>
          {text && (
            <ExpandableText lines={3} about={thing ? `what ${person?.name ?? "it"} said about ${thing.name}` : undefined} className="mt-1.5 w-fit max-w-full rounded-md border px-3 py-2 leading-5 text-foreground wrap-anywhere">
              {text}
            </ExpandableText>
          )}
          {fold && (
            <Collapsible.Root>
              <Collapsible.Trigger className={cn(quietButton, "group block max-w-full text-left text-xs leading-5 text-muted-foreground hover:text-foreground")}>
                <span className="wrap-anywhere">{summary}</span>
                {/* In the text, so it follows the last word also on a second line. */}
                <svg
                  viewBox="0 0 24 24"
                  className="ml-1 inline size-3.5 align-[-0.125em] transition-[rotate] duration-200 group-data-panel-open:rotate-180 motion-reduce:transition-none"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </Collapsible.Trigger>
              <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
                <ul className="-mr-1 -ml-1 border-t border-transparent px-1 pt-1.5 pb-1">
                  {events.map((one) => (
                    <li key={one.id} className="flex items-start gap-3 py-1 leading-5">
                      <span className="min-w-0 flex-1 text-muted-foreground">
                        {fold === "people" ? name(one, "person") : fold === "things" ? name(one, "thing") : (one.rest ?? `${one.action} it`)}
                      </span>
                      {when(one)}
                    </li>
                  ))}
                </ul>
              </Collapsible.Panel>
            </Collapsible.Root>
          )}
        </div>
      </div>
    </li>
  );
}
