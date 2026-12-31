"use client";

import { Tabs } from "@base-ui/react/tabs";
import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import type { TeamPerson } from "@/components/presets/team";
import { cn } from "@/lib/utils";

export const idOf = (person: TeamPerson) => person.id ?? person.name;

const fade = "transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0";

function Picture({ person }: { person: TeamPerson }) {
  return person.picture ? (
    <img src={person.picture.src} alt={person.picture.alt} className="size-full object-cover" />
  ) : (
    <Avatar name={person.name} src={person.photo} aria-hidden="true" className="size-full rounded-none text-2xl" />
  );
}

/** One person large, and the others as small pictures to choose from. */
export function TeamGallery({ people, defaultOpen }: { people: TeamPerson[]; defaultOpen?: string | null }) {
  const [open, setOpen] = useState<string>(defaultOpen ?? (people[0] ? idOf(people[0]) : ""));
  if (!people.length) return null;
  return (
    <Tabs.Root value={open} onValueChange={setOpen} className="mt-10 grid gap-5 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] @3xl:gap-x-14">
      {/* All pictures stay in one place on top of each other, so the next one comes in over the last. */}
      <div className="relative aspect-square overflow-hidden rounded-xl bg-muted @3xl:row-span-2 @3xl:aspect-4/5">
        {people.map((person) => (
          <div
            key={idOf(person)}
            aria-hidden={open !== idOf(person)}
            className={cn("absolute inset-0 transition-opacity duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", open !== idOf(person) && "opacity-0")}
          >
            <Picture person={person} />
          </div>
        ))}
      </div>
      <div className="flex min-w-0 flex-col @3xl:min-h-80 @3xl:justify-end">
        {people.map((person) => (
          <Tabs.Panel key={idOf(person)} value={idOf(person)} className={cn("rounded-md outline-ring focus-visible:outline-2 focus-visible:outline-offset-4", fade)}>
            <h3 className="text-2xl font-semibold tracking-tight @3xl:text-3xl">{person.name}</h3>
            <p className="mt-1 text-lg text-muted-foreground">{person.role}</p>
            <p className="mt-5 max-w-prose text-base leading-7 text-pretty @3xl:text-lg @3xl:leading-8">{person.about}</p>
            <dl className="mt-6 grid gap-x-8 gap-y-3 text-sm @xl:grid-cols-2">
              {person.facts?.map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="mt-0.5 text-pretty">{value}</dd>
                </div>
              ))}
              {person.email && (
                <div>
                  <dt className="text-muted-foreground">Write to {person.name.split(" ")[0]}</dt>
                  <dd className="mt-0.5">
                    <Email address={person.email} />
                  </dd>
                </div>
              )}
            </dl>
          </Tabs.Panel>
        ))}
      </div>
      <Tabs.List aria-label="People" className="-m-1 flex gap-2.5 overflow-x-auto p-1 @max-3xl:order-first @3xl:self-end">
        {people.map((person) => (
          <Tabs.Tab
            key={idOf(person)}
            value={idOf(person)}
            aria-label={person.name}
            className="group/tab relative grid size-16 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-lg bg-muted outline-ring focus-visible:outline-2 focus-visible:outline-offset-2 @3xl:size-20"
          >
            {person.picture ? (
              <img src={person.picture.src} alt="" className="size-full object-cover opacity-55 transition-opacity duration-200 group-hover/tab:opacity-100 group-data-active/tab:opacity-100 motion-reduce:transition-none" />
            ) : (
              <Avatar name={person.name} src={person.photo} aria-hidden="true" className="size-12" />
            )}
            <span aria-hidden="true" className="absolute inset-0 rounded-lg inset-ring-2 inset-ring-transparent transition-shadow duration-200 group-data-active/tab:inset-ring-foreground motion-reduce:transition-none" />
          </Tabs.Tab>
        ))}
      </Tabs.List>
    </Tabs.Root>
  );
}

/** Everybody in rows, with the words in sight. */
export function TeamList({ people }: { people: TeamPerson[] }) {
  return (
    <ul className="divide-y border-y">
      {people.map((person) => (
        <li key={idOf(person)} className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-5 py-6 @3xl:grid-cols-[6rem_minmax(0,1fr)] @3xl:gap-x-7">
          <div className="grid aspect-square w-full place-items-center overflow-hidden rounded-lg bg-muted">
            <Picture person={person} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h3 className="text-lg font-semibold">
                {person.name}
                <span className="block text-sm font-normal text-muted-foreground @xl:ms-2.5 @xl:inline">{person.role}</span>
              </h3>
              {person.email && (
                <span className="text-sm">
                  <Email address={person.email} />
                </span>
              )}
            </div>
            <p className="mt-2 text-base leading-7 text-pretty text-muted-foreground">{person.about}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Email({ address }: { address: string }) {
  return (
    <a href={`mailto:${address}`} className="inline-block rounded-sm py-0.5 underline decoration-foreground/30 underline-offset-4 outline-ring wrap-anywhere hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2">
      {address}
    </a>
  );
}
