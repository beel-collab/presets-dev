"use client";

import { type RefObject, useState } from "react";
import { Button } from "@/components/presets/button";
import { Badge } from "@/components/presets/badge";
import { buttonVariants } from "@/components/presets/button-variants";
import { CopyButton } from "@/components/presets/copy-button";
import { DirectoryFace, DirectoryIcon, DirectoryPersonButton } from "@/components/presets/directory-face";
import { DirectoryHours } from "@/components/presets/directory-hours";
import { type Colleague, findConnection, firstName, type Place, type Reach } from "@/components/presets/directory-people";
import { getPresence, getSharedDay, writeDistance, writeSharedDay, writeTime } from "@/components/presets/directory-time";
import { cn } from "@/lib/utils";

const icons: Record<Reach, string> = {
  chat: "M20 15a2 2 0 0 1-2 2H9l-5 4V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z",
  email: "M4 6h16v12H4zM4.5 7l7.5 6 7.5-6",
  phone: "M6 4h3l1.5 4.5-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2L20 15v3a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2z",
};
const labels: Record<Reach, string> = { chat: "Chat", email: "Email", phone: "Call" };

const folded = 8;

export interface DirectoryPersonProps {
  person: Colleague;
  /** Everybody, by id. */
  people: Map<string, Colleague>;
  places: Map<string, Place>;
  me?: Colleague;
  now: number;
  locale: string;
  heading: RefObject<HTMLHeadingElement | null>;
  chatHref?: (person: Colleague) => string | undefined;
  /** How many people know the same. */
  countKnows: (skill: string) => number;
  onOpen: (id: string, pressed: HTMLElement, way?: number) => void;
  onSearch: (skill: string) => void;
}

/** One person in the middle, with their manager above and their people below. */
export function DirectoryPerson({ person, people, places, me, now, locale, heading, chatHref, countKnows, onOpen, onSearch }: DirectoryPersonProps) {
  const [isUnfolded, setIsUnfolded] = useState(false);
  const zoneOf = (one: Colleague) => places.get(one.place)?.zone ?? "UTC";
  const presenceOf = (one: Colleague) => getPresence(one, zoneOf(one), now, locale);
  const place = places.get(person.place);
  const zone = zoneOf(person);
  const presence = presenceOf(person);
  const boss = person.boss ? people.get(person.boss) : undefined;
  const everybody = [...people.values()];
  const reports = everybody.filter((one) => one.boss === person.id);
  const peers = boss ? everybody.filter((one) => one.boss === boss.id && one.id !== person.id) : [];
  const around = reports.length ? reports : peers;
  const shown = isUnfolded ? around : around.slice(0, around.length > folded + 1 ? folded : folded + 1);
  const together = person.worksWith.flatMap(({ id, on }) => {
    const other = people.get(id);
    return other ? [{ other, on }] : [];
  });
  const connection = me && findConnection(people, me.id, person.id);
  const isMe = connection?.kind === "you";
  const helper = person.away?.ask && presence.isAway ? people.get(person.away.ask) : undefined;
  const shared = me && !isMe ? getSharedDay(me, zoneOf(me), person, zone, now) : undefined;
  const addresses: Record<Reach, string | undefined> = {
    chat: chatHref?.(person),
    email: `mailto:${person.email}`,
    phone: person.phone && `tel:${person.phone.replace(/[^+\d]/g, "")}`,
  };
  // The way they like best comes first, out of those that exist.
  const reaches = ([person.reach, "chat", "email", "phone"] as const).filter((one, at, all) => addresses[one] && all.indexOf(one) === at);

  return (
    <article className="grid gap-x-14 gap-y-10 @4xl:grid-cols-[minmax(0,1fr)_19rem] @6xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="min-w-0">
        <div className="flex flex-col items-center">
          {boss && (
            <>
              <DirectoryPersonButton person={boss} isHere={presenceOf(boss).isHere} onOpen={(id, pressed) => onOpen(id, pressed, -1)} className="max-w-full rounded-full bg-muted pr-4 hover:bg-secondary" />
              <span data-enter aria-hidden="true" className="h-7 w-px bg-border" />
            </>
          )}
          <DirectoryFace person={person} isHere={presence.isHere} size="xl" />
        </div>

        <div data-enter className="mt-4 flex flex-col items-center text-center">
          <h1 ref={heading} tabIndex={-1} className="max-w-full rounded-sm text-2xl font-semibold tracking-tight text-balance wrap-anywhere outline-ring focus-visible:outline-2 focus-visible:outline-offset-4">
            {person.name}
            {isMe && <span className="font-normal text-muted-foreground"> (you)</span>}
          </h1>
          <p className="mt-1.5 max-w-full text-muted-foreground wrap-anywhere">
            {/* “Head of design, Design” would say it twice. */}
            {person.title.toLowerCase().includes(person.team.toLowerCase()) ? person.title : `${person.title}, ${person.team}`}
          </p>
          <p className="mt-3 text-sm text-balance wrap-anywhere">
            <Badge variant={presence.isHere ? "green" : presence.isAway ? "orange" : "secondary"} className="mr-1 max-w-full whitespace-normal">
              {presence.text}
            </Badge>
            <span className="text-muted-foreground">
              {writeTime(now, zone, locale)} in {place?.name ?? person.place}
              {me && !isMe && zoneOf(me) !== zone && `, ${writeDistance(zone, zoneOf(me), now)}`}
            </span>
          </p>
          {person.about && <p className="mt-3 max-w-md text-sm text-pretty wrap-anywhere">{person.about}</p>}
          {helper && (
            <Button variant="secondary" className="mt-4 h-auto min-h-8 max-w-full py-1.5 whitespace-normal pointer-coarse:min-h-11" onClick={(event) => onOpen(helper.id, event.currentTarget)}>
              Until then, ask {helper.name}
              <DirectoryIcon path="m9 6 6 6-6 6" />
            </Button>
          )}
          {!isMe && (
            <div className="mt-5 flex w-full max-w-sm justify-center gap-2">
              {reaches.map((reach, at) => (
                <a key={reach} href={addresses[reach]} aria-label={`${labels[reach]}, ${person.name}`} className={cn(buttonVariants({ variant: at === 0 ? "default" : "secondary" }), "flex-1 pointer-coarse:h-11")}>
                  <DirectoryIcon path={icons[reach]} />
                  {labels[reach]}
                </a>
              ))}
            </div>
          )}
        </div>

        {around.length > 0 && (
          <section aria-labelledby="directory-around" className="flex flex-col items-center">
            {reports.length > 0 ? <span data-enter aria-hidden="true" className="mt-6 h-7 w-px bg-border" /> : <span className="h-10" />}
            <div className={cn("w-full", reports.length > 0 && "rounded-xl bg-muted p-3 dark:bg-card @2xl:p-4")}>
              <h2 id="directory-around" data-enter className={"px-2 pt-1 pb-1 text-sm font-semibold"}>
                {reports.length ? `Leads ${reports.length} ${reports.length === 1 ? "person" : "people"}` : `Also led by ${boss?.name}`}
              </h2>
              <ul className="grid gap-x-2 pt-1 @xl:grid-cols-2 @6xl:grid-cols-3">
                {shown.map((one) => (
                  <li key={one.id} className="min-w-0">
                    <DirectoryPersonButton person={one} isHere={presenceOf(one).isHere} onOpen={(id, pressed) => onOpen(id, pressed, reports.length ? 1 : 0)} className="w-full" />
                  </li>
                ))}
              </ul>
              {shown.length < around.length && (
                <Button
                  variant="ghost"
                  className="mt-1 w-full pointer-coarse:h-11"
                  onClick={(event) => {
                    // The button goes away, so the first new person gets the focus.
                    const list = event.currentTarget.previousElementSibling;
                    setIsUnfolded(true);
                    requestAnimationFrame(() => list?.children[folded]?.querySelector("button")?.focus());
                  }}
                >
                  Show all {around.length}
                </Button>
              )}
            </div>
          </section>
        )}
      </div>

      <div className="min-w-0 space-y-9">
        {connection && connection.kind !== "you" && (
          <section data-enter>
            <h2 className="text-sm font-medium">How you know {firstName(person.name)}</h2>
            {connection.kind === "through" ? (
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                You can ask{" "}
                {connection.people.map((one, at) => (
                  <span key={one.id}>
                    {at > 0 && ", who works with "}
                    <button type="button" onClick={(event) => onOpen(one.id, event.currentTarget)} className="cursor-pointer rounded-sm font-medium text-foreground underline decoration-input underline-offset-4 outline-ring transition-colors hover:decoration-foreground focus-visible:outline-2">
                      {one.name}
                    </button>
                  </span>
                ))}
                {`, who works with ${firstName(person.name)}.`}
              </p>
            ) : (
              <p className="mt-1.5 text-sm text-muted-foreground">
                {connection.kind === "together" ? `You work together on: ${connection.on}` : connection.kind === "manager" ? "This is your manager." : `You lead ${firstName(person.name)}.`}
              </p>
            )}
          </section>
        )}

        {shared && me && (
          <section data-enter>
            <h2 className="text-sm font-medium">When you can talk</h2>
            <p className="mt-1.5 mb-4 text-sm text-pretty text-muted-foreground">{writeSharedDay(shared, zoneOf(me), now, locale)}</p>
            <DirectoryHours shared={shared} zone={zoneOf(me)} now={now} locale={locale} name={firstName(person.name)} />
          </section>
        )}

        {together.length > 0 && (
          <section aria-labelledby="directory-together">
            <h2 id="directory-together" data-enter className="mb-1 text-sm font-medium">
              Works most with
            </h2>
            <ul className="-mx-2">
              {together.map(({ other, on }) => (
                <li key={other.id}>
                  <DirectoryPersonButton person={other} note={on} isHere={presenceOf(other).isHere} onOpen={(id, pressed) => onOpen(id, pressed)} className="w-full" />
                </li>
              ))}
            </ul>
          </section>
        )}

        {person.knows.length > 0 && (
          <section data-enter>
            <h2 className="mb-2.5 text-sm font-medium">Knows about</h2>
            <ul className="flex flex-wrap gap-2">
              {person.knows.map((skill) => {
                const others = countKnows(skill) - 1;
                return (
                  <li key={skill} className="max-w-full">
                    <Button variant="secondary" size="sm" className="max-w-full pointer-coarse:h-10 [&>span]:min-w-0" onClick={() => onSearch(skill)}>
                      <span className="truncate">{skill}</span>
                      {others > 0 && (
                        <span className="font-normal text-muted-foreground tabular-nums">
                          +{others}
                          <span className="sr-only"> {others === 1 ? "other person" : "others"}</span>
                        </span>
                      )}
                    </Button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section data-enter>
          <h2 className="mb-1 text-sm font-medium">Address</h2>
          <dl className="text-sm">
            <Row label="Email" value={person.email} />
            {person.phone && <Row label="Phone" value={person.phone} />}
          </dl>
        </section>
      </div>
    </article>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-h-9 items-center gap-3">
      <dt className="w-12 shrink-0 text-muted-foreground">{label}</dt>
      <dd className="flex min-w-0 flex-1 items-center justify-between gap-1">
        <span className="truncate" title={value}>
          {value}
        </span>
        <CopyButton value={value} aria-label={`Copy ${label.toLowerCase()}`} className="-mr-2 pointer-coarse:size-11" />
      </dd>
    </div>
  );
}
