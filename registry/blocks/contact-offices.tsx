"use client";

import { type ReactNode, useId, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

export interface Office {
  city: string;
  /** Street, then postcode and town. Each one gets its own line. */
  address: string[];
  /** Such as "Europe/Oslo". Shows the time there, and whether somebody is in. */
  timeZone: string;
  /** Full hours from Monday to Friday. */
  hours?: { from: number; to: number };
  phone?: string;
  /** The address in a map service. */
  map?: string;
  /** A photo of the office or the place, usually an img. */
  picture?: ReactNode;
}

export interface ContactOfficesProps {
  title: string;
  text?: ReactNode;
  offices: Office[];
  id?: string;
}

const link = "rounded-sm underline decoration-current/35 underline-offset-4 outline-ring hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2";

function everyMinute(tell: () => void) {
  const timer = setInterval(tell, 5000);
  return () => clearInterval(timer);
}
const minuteNow = () => Math.floor(Date.now() / 60000);

/** The time in a place, and whether it is in the hours from Monday to Friday. */
export function timeAt(minute: number, { timeZone, hours = { from: 9, to: 17 } }: Pick<Office, "timeZone" | "hours">) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "short", hour: "2-digit", minute: "2-digit" }).formatToParts(minute * 60000);
  const read = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const hour = Number(read("hour"));
  return { clock: `${hour}:${read("minute")}`, isOpen: !["Sat", "Sun"].includes(read("weekday")) && hour >= hours.from && hour < hours.to };
}

/** Where you are, with the time there now, so nobody calls at night. */
export function ContactOffices({ title, text, offices, id = "offices" }: ContactOfficesProps) {
  const titleId = useId();
  // The server does not know when people will read it, so the time comes in the browser.
  const minute = useSyncExternalStore(everyMinute, minuteNow, () => 0);
  return (
    <section id={id} aria-labelledby={titleId} className="@container w-full px-4 py-16 @3xl:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 id={titleId} className="max-w-xl text-3xl font-semibold tracking-tight text-balance @3xl:text-[2.625rem] @3xl:leading-[1.15]">
          {title}
        </h2>
        {text && <div className="mt-3 max-w-xl text-lg text-pretty text-muted-foreground">{text}</div>}
        <ul className="mt-10 grid gap-x-6 gap-y-10 @xl:grid-cols-2 @3xl:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]">
          {offices.map((office) => {
            const now = minute ? timeAt(minute, office) : undefined;
            return (
              <li key={office.city} className="text-sm">
                {office.picture && <div className="mb-5 aspect-[1.5] overflow-hidden rounded-xl bg-muted [&>img]:size-full [&>img]:object-cover">{office.picture}</div>}
                <h3 className="text-lg font-semibold tracking-tight">{office.city}</h3>
                <p className="mt-1 flex min-h-5 items-center gap-2 text-muted-foreground tabular-nums">
                  {now && (
                    <>
                      <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", now.isOpen ? "bg-success" : "border border-muted-foreground")} />
                      {now.clock}, {now.isOpen ? "somebody is there" : "closed now"}
                    </>
                  )}
                </p>
                <address className="mt-4 leading-6 not-italic">
                  {office.address.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
                <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 leading-6 font-medium">
                  {office.phone && (
                    <a href={`tel:${office.phone.replace(/[^+\d]/g, "")}`} className={link}>
                      {office.phone}
                    </a>
                  )}
                  {office.map && (
                    <a href={office.map} target="_blank" rel="noreferrer" className={link}>
                      Open the map <span className="sr-only">of {office.city}</span>
                    </a>
                  )}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
