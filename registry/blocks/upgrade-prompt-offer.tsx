"use client";

import { type ReactNode, useId, useState } from "react";
import { dayWriter, moneyWriter } from "@/components/presets/billing-money";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import type { UpgradeSums } from "@/components/presets/upgrade-prompt-sums";
import { cn } from "@/lib/utils";

export type UpgradeState = "idle" | "saving" | "failed" | "done" | "asked";

export interface UpgradeLimit {
  /** What is counted, such as "workspaces". */
  label: string;
  used: number;
  /** How many the plan of today has room for, and the bigger plan. Leave next out when that has no limit. */
  max: number;
  next?: number;
}

export interface UpgradeOfferProps {
  /** The title and the text. A dialog needs its own parts for them. */
  heading: ReactNode;
  limit?: UpgradeLimit;
  gets: string[];
  /** The names of the two plans. */
  from: string;
  to: string;
  sums: UpgradeSums;
  period: "month" | "year";
  people?: number;
  card?: string;
  billingHref: string;
  askName?: string;
  /** The question can be sent from here. */
  canAsk: boolean;
  state: UpgradeState;
  onPress: () => void;
  /** The button that closes it. */
  wayOut: ReactNode;
  currency: string;
  locale: string;
}

/** What people get, what it costs them, and the way out. The card and the dialog both show this. */
export function UpgradeOffer({ heading, limit, gets, from, to, sums, period, people, card, billingHref, askName, canAsk, state, onPress, wayOut, currency, locale }: UpgradeOfferProps) {
  const isSaving = state === "saving";
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] text-sm @2xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex flex-col items-start p-4 @lg:p-5">
        <Badge variant="purple" className="block max-w-[calc(100%-2.5rem)] truncate">
          Comes with {to}
        </Badge>
        <div className="mt-3 max-w-full">{heading}</div>
        {limit && <Limit {...limit} to={to} locale={locale} />}
        <ul className="mt-5 flex flex-col gap-2.5">
          {gets.map((text) => (
            <li key={text} className="flex gap-2.5">
              <svg viewBox="0 0 24 24" className="size-5 shrink-0 rounded-full bg-green-soft p-1 text-green-ink" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              <span className="min-w-0 text-pretty wrap-anywhere">{text}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="m-2 mt-0 flex flex-col rounded-lg bg-muted p-4 @2xl:mt-2">
        {askName ? (
          <p role="status" className="text-pretty wrap-anywhere">
            {state === "asked" ? (
              <>
                <span className="block text-base font-semibold">We asked {askName}</span>
                <span className="mt-1.5 block text-muted-foreground">You get an email with the answer. Until then nothing changes.</span>
              </>
            ) : (
              <>
                <span className="block text-base font-semibold">{askName} takes care of the plan</span>
                <span className="mt-1.5 block text-muted-foreground">{canAsk ? "We send the price and what you need it for. You pay nothing." : "Only they can change it."}</span>
              </>
            )}
          </p>
        ) : (
          <Price from={from} to={to} sums={sums} period={period} people={people} card={card} currency={currency} locale={locale} />
        )}
        {state === "failed" && (
          <p role="alert" className="mt-4 text-pretty text-destructive">
            {askName ? (
              "That was not sent. Try again."
            ) : (
              <>
                The payment did not work. You are still on {from}, and nothing was charged. Try again, or{" "}
                <a href={billingHref} className="rounded-sm font-medium underline underline-offset-4 outline-ring focus-visible:outline-2">
                  use another card
                </a>
                .
              </>
            )}
          </p>
        )}
        <div className="mt-auto flex flex-col gap-2 pt-4">
          {state !== "asked" && (!askName || canAsk) && (
            <Button loading={isSaving} onClick={onPress} className="h-auto pointer-coarse:min-h-10 min-h-9 py-2 whitespace-normal">
              {askName ? `Ask ${askName}` : `Upgrade and pay ${moneyWriter(locale, currency)(sums.due)}`}
            </Button>
          )}
          {wayOut}
        </div>
      </div>
    </div>
  );
}

/** The room they have now, and the room the bigger plan adds. Both on one line, so people see the difference. */
function Limit({ label, used, max, next, to, locale }: UpgradeLimit & { to: string; locale: string }) {
  const number = new Intl.NumberFormat(locale);
  const all = next ?? max * 5;
  // Single places are only readable while there are few of them.
  const places = all <= 20;
  return (
    <div className="mt-5 w-full">
      <p className="flex flex-wrap justify-between gap-x-4 tabular-nums">
        <span className="font-medium">
          {number.format(used)} of {number.format(max)} {label} used
        </span>
        <span className="text-muted-foreground">{next === undefined ? `No limit with ${to}` : `${number.format(next)} with ${to}`}</span>
      </p>
      <div aria-hidden="true" className="mt-2 flex h-2.5 gap-1">
        {places ? (
          Array.from({ length: all }, (_, index) => <span key={index} className={cn("flex-1 rounded-full", index < used ? "bg-warning" : index < max ? "bg-secondary" : "bg-purple-soft")} />)
        ) : (
          <>
            <span className="min-w-3 overflow-hidden rounded-full bg-secondary" style={{ width: `${(max / all) * 100}%` }}>
              <span className="block h-full rounded-full bg-warning" style={{ width: `${Math.min(used / max, 1) * 100}%` }} />
            </span>
            <span className="flex-1 rounded-full bg-purple-soft" />
          </>
        )}
      </div>
    </div>
  );
}

function Price({ from, to, sums, period, people, card, currency, locale }: Pick<UpgradeOfferProps, "from" | "to" | "sums" | "period" | "people" | "card" | "currency" | "locale">) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const money = moneyWriter(locale, currency);
  // Every day of a yearly plan says the year, because it can be far away.
  const day = dayWriter(locale, { month: "long", day: "numeric", year: period === "year" ? "numeric" : undefined });
  const count = people && `${new Intl.NumberFormat(locale).format(people)} ${people === 1 ? "person" : "people"}`;
  const lines = [
    { name: `${to}${count ? ` for ${count}` : ""}, ${day(sums.start)} to ${day(sums.end)}`, amount: sums.price },
    { name: `${from}, paid but not used`, amount: -sums.credit },
    { name: "Tax", amount: sums.tax },
  ].filter(({ amount }) => amount !== 0);

  return (
    <>
      <p className="flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="text-base font-semibold">Today</span>
        <span className="text-2xl font-semibold tracking-tight tabular-nums">{money(sums.due)}</span>
      </p>
      <dl className="mt-3 flex flex-col gap-1.5 border-t pt-3 tabular-nums">
        {[
          [`From ${day(sums.end)}`, `${money(sums.then)} a ${period}`],
          ["Compared to now", `${money(sums.more)} more`],
        ].map(([name, amount]) => (
          <div key={name} className="flex flex-wrap justify-between gap-x-4">
            <dt className="text-muted-foreground">{name}</dt>
            <dd className="font-medium">{amount}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-pretty text-muted-foreground">
        {count ? `For ${count}, with tax.` : "With tax."}
        {card && ` Card ending in ${card}.`}
      </p>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="-mx-1 mt-2 flex w-fit cursor-pointer items-center gap-1 rounded-sm px-1 py-1 font-medium outline-ring focus-visible:outline-2"
      >
        How it adds up
        <svg viewBox="0 0 24 24" className={cn("size-4 text-muted-foreground transition-[rotate] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", open && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m7 10 5 5 5-5" />
        </svg>
      </button>
      <div
        id={id}
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <dl className="min-h-0 overflow-hidden tabular-nums">
          {lines.map(({ name, amount }) => (
            <div key={name} className="flex justify-between gap-4 pt-2.5">
              <dt className="min-w-0 text-pretty text-muted-foreground wrap-anywhere">{name}</dt>
              <dd className="shrink-0">{money(amount)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
}
