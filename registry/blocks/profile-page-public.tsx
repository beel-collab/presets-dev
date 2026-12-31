"use client";

import { type ReactNode, useId, useSyncExternalStore } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Card } from "@/components/presets/card";
import { type Status, StatusDot } from "@/components/presets/status-dot";
import { cn } from "@/lib/utils";

export interface PublicPerson {
  name: string;
  role: string;
  /** A few sentences the person wrote. */
  about?: string;
  photo?: string;
  /** A wide picture, at least 1600 by 480 pixels. Without it there is a plain gray field. */
  cover?: { src: string; alt: string };
  status?: Status;
  /** Where the person works, such as "Berlin". */
  place?: string;
  /** Such as "Europe/Berlin". Shows what time it is there now. */
  timeZone?: string;
  /** Such as "Here since March 2021". */
  since?: string;
}

export interface PublicProject {
  id: string;
  name: string;
  /** One line about it. */
  text: string;
  /** What the person does in it, or when it last changed. */
  note?: ReactNode;
  href?: string;
}

export interface PublicProfileProps {
  person: PublicPerson;
  /** Buttons for people who look at it, or Edit for the person. One main button at most. */
  actions?: ReactNode;
  /** Two to four numbers under the text. */
  numbers?: { label: string; value: string }[];
  projects?: PublicProject[];
  /** Short facts, such as what to ask this person about. */
  facts?: { label: string; value: ReactNode }[];
  /** More parts at the end, such as an ActivityHeatmap. */
  children?: ReactNode;
  className?: string;
}

/** How others see a person: a cover, the photo, who they are and what they work on. */
export function PublicProfile({ person, actions, numbers = [], projects = [], facts = [], children, className }: PublicProfileProps) {
  const { name, role, about, photo, cover, status, place, timeZone, since } = person;
  const id = useId();
  const row = "flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5";
  return (
    <Card data-slot="public-profile" className={cn("@container w-full max-w-4xl gap-0 overflow-hidden p-0 text-sm", className)}>
      <div className="h-32 bg-muted @lg:h-44 @2xl:h-56">
        {cover && (
          // A plain img, so it works in every framework. Use the image part of yours if it has one.
          <img src={cover.src} alt={cover.alt} className="size-full object-cover" />
        )}
      </div>
      <div className="px-4 pb-5 @2xl:px-6 @2xl:pb-6">
        <div className="flex min-h-14 items-start justify-between gap-2">
          <span className="relative -mt-12 flex rounded-full bg-card p-1 @2xl:-mt-16">
            <Avatar name={name} src={photo} className="size-22 text-2xl @2xl:size-30 @2xl:text-3xl" />
          </span>
          {actions && <div className="flex flex-wrap items-center justify-end gap-2 pt-3">{actions}</div>}
        </div>
        <div className="mt-3 grid gap-x-12 gap-y-6 @2xl:grid-cols-[minmax(0,1fr)_16rem]">
          <div className="min-w-0">
            <h2 className="text-2xl font-semibold tracking-tight wrap-anywhere">{name}</h2>
            <p className="mt-0.5 text-base text-muted-foreground">{role}</p>
            {about && <p className="mt-4 max-w-prose text-base leading-relaxed text-pretty">{about}</p>}
            {(status || place || since) && (
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-muted-foreground">
                {status && (
                  <li>
                    <StatusDot status={status} />
                  </li>
                )}
                {place && (
                  <Meta path="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21ZM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z">
                    {place}
                    {timeZone && <LocalTime timeZone={timeZone} />}
                  </Meta>
                )}
                {since && <Meta path="M7 3v3M17 3v3M4 9.5h16M5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5Z">{since}</Meta>}
              </ul>
            )}
          </div>
          {numbers.length > 0 && (
            <dl className="grid grid-cols-[repeat(auto-fit,minmax(5rem,1fr))] gap-x-4 gap-y-3 @2xl:flex @2xl:flex-col @2xl:gap-0 @2xl:divide-y @2xl:pt-1">
              {numbers.map(({ label, value }) => (
                <div key={label} className="flex flex-col-reverse justify-end @2xl:flex-row @2xl:items-baseline @2xl:justify-between @2xl:py-2.5">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-lg font-semibold tabular-nums @2xl:text-base">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
      {(projects.length > 0 || facts.length > 0) && (
        <div className="grid gap-x-12 gap-y-6 border-t px-4 py-5 @2xl:px-6 @2xl:py-6 @2xl:grid-cols-[minmax(0,1fr)_16rem]">
          {projects.length > 0 && (
            <section aria-labelledby={`${id}-projects`} className="min-w-0">
              <h3 id={`${id}-projects`} className="font-semibold">
                Working on
              </h3>
              <ul className="mt-1.5">
                {projects.map((project) => (
                  <li key={project.id} className="group relative border-b py-3 last:border-0 last:pb-0">
                    <div className={row}>
                      {project.href ? (
                        <a href={project.href} className="rounded-sm font-medium outline-ring decoration-foreground/30 underline-offset-4 after:absolute after:inset-0 group-hover:underline focus-visible:outline-2">
                          {project.name}
                        </a>
                      ) : (
                        <span className="font-medium">{project.name}</span>
                      )}
                      {project.note && <span className="text-muted-foreground">{project.note}</span>}
                    </div>
                    <p className="mt-0.5 text-pretty text-muted-foreground">{project.text}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {facts.length > 0 && (
            <dl className="flex flex-col gap-4">
              {facts.map(({ label, value }) => (
                <div key={label}>
                  <dt className="font-semibold">{label}</dt>
                  <dd className="mt-1 text-pretty text-muted-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}
      {children && <div className="border-t px-4 py-5 @2xl:px-6 @2xl:py-6">{children}</div>}
    </Card>
  );
}

function Meta({ path, children }: { path: string; children: ReactNode }) {
  return (
    <li className="flex items-center gap-1.5">
      <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
      </svg>
      <span>{children}</span>
    </li>
  );
}

function everyMinute(changed: () => void) {
  const timer = setInterval(changed, 10_000);
  return () => clearInterval(timer);
}

/** Only in the browser, since the page may be made hours before it is read. */
function LocalTime({ timeZone }: { timeZone: string }) {
  const time = useSyncExternalStore(
    everyMinute,
    () => new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone }).format(new Date()),
    () => "",
  );
  return time && <span className="tabular-nums">, {time} there now</span>;
}
