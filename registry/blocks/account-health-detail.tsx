"use client";

import type { ReactNode } from "react";
import { type Account, daysBetween, type Helpers, type Reason, useChange } from "@/components/presets/account-health-reasons";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { CopyButton } from "@/components/presets/copy-button";
import { Field, FieldLabel } from "@/components/presets/field";
import { Sparkline } from "@/components/presets/sparkline";
import { Textarea } from "@/components/presets/textarea";
import { cn } from "@/lib/utils";

export interface Handled {
  kind: "done" | "later";
  /** The day it comes back, when it is for later. */
  until?: string;
}

interface AccountDetailProps {
  account: Account;
  reasons: Reason[];
  helpers: Helpers;
  /** Writes money. */
  money: (amount: number) => string;
  /** What is counted each week, such as "Deployments". */
  unit: string;
  locale: string;
  message: string;
  onMessageChange: (message: string) => void;
  handled?: Handled;
  error?: string;
  onHandle: (kind: Handled["kind"]) => void;
  onUndo: () => void;
}

/** One customer: why they may leave, in words, and the next thing to do. */
export function AccountDetail({ account, reasons, helpers, money, unit, locale, message, onMessageChange, handled, error, onHandle, onUndo }: AccountDetailProps) {
  const { today, day, count, percent } = helpers;
  const left = daysBetween(today, account.renews);
  const change = useChange(account);
  const average = (weeks: number[]) => Math.round(weeks.reduce((sum, week) => sum + week, 0) / (weeks.length || 1));
  const before = account.use.slice(0, -4);

  return (
    <div className="flex flex-col gap-6 text-sm">
      <div className="flex gap-4">
        <Avatar name={account.name} size="lg" aria-hidden="true" className="rounded-lg" />
        <div className="min-w-0">
          <h3 data-account-name tabIndex={-1} className="text-xl leading-7 font-semibold wrap-anywhere outline-none">
            {account.name}
          </h3>
          <p className="text-muted-foreground">{[account.contact.name, account.contact.job].filter(Boolean).join(", ")}</p>
          <p className="text-muted-foreground tabular-nums">
            {money(account.monthly)} a month
            <br />
            {left < 0 ? `Contract ended on ${day(account.renews)}` : `Contract ends on ${day(account.renews)}, ${left === 0 ? "today" : left === 1 ? "tomorrow" : `in ${count(left)} days`}`}
          </p>
        </div>
      </div>

      <section aria-label="Why">
        <ul className="flex flex-col gap-3">
          {reasons.map((reason) => (
            <li key={reason.id} className="flex items-center gap-3">
              <Sign id={reason.id} weight={reason.weight} />
              <span className="min-w-0 text-pretty">{reason.text}</span>
            </li>
          ))}
          {reasons.length === 0 && <li>Nothing says that they want to leave.</li>}
          {account.use.length > 1 && (
            <li className="mt-2">
              <p className="flex justify-between gap-4 text-xs text-muted-foreground tabular-nums">
                <span>{unit} each week</span>
                <span>
                  {count(average(before))} before, {count(average(account.use.slice(-4)))} now
                  {/* A big loss is a reason above already, with the same number. */}
                  {Math.abs(change) >= 0.01 && !reasons.some(({ id }) => id === "use") && ` (${change > 0 ? "+" : "-"}${percent(Math.abs(change))})`}
                </span>
              </p>
              {/* The band is the usual range, so a week outside of it stands out. The line below names it. */}
              <Sparkline key={account.id} values={account.use} label={`${unit} each week`} normal={before.length ? [Math.min(...before), Math.max(...before)] : undefined} last locale={locale} className="mt-3 h-16 w-full" />
              {before.length > 1 && (
                <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
                  <span aria-hidden="true" className="h-2.5 w-4 rounded-[3px] bg-foreground/15" />
                  Usual: {count(Math.min(...before))} to {count(Math.max(...before))} each week
                </p>
              )}
            </li>
          )}
        </ul>
      </section>

      {handled && error && (
        <p role="alert" className="-mb-3 text-destructive">
          {error}
        </p>
      )}
      {handled ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p>{handled.kind === "done" ? "Taken care of today." : `Comes back on ${handled.until && day(handled.until)}.`}</p>
          <Button variant="secondary" size="sm" onClick={onUndo}>
            Undo
          </Button>
        </div>
      ) : (
        reasons.length > 0 && (
          <div>
            <Field>
              <FieldLabel className="leading-5">{reasons[0].step}</FieldLabel>
              <Textarea value={message} onChange={(event) => onMessageChange(event.target.value)} />
            </Field>
            {error && (
              <p role="alert" className="mt-2 text-destructive">
                {error}
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton value={message} variant="default" className="w-full">
                Copy message
              </CopyButton>
              <Button variant="secondary" className="flex-1" onClick={() => onHandle("done")}>
                Mark as done
              </Button>
              <Button variant="secondary" className="flex-1" onClick={() => onHandle("later")}>
                Remind me in a week
              </Button>
            </div>
          </div>
        )
      )}
    </div>
  );
}

const looks = ["bg-yellow-soft text-yellow-ink", "bg-orange-soft text-orange-ink", "bg-red-soft text-red-ink"];

/** One for each rule in account-health-reasons.ts. */
const signs: Record<string, string> = {
  use: "M3 7l6 6 4-4 8 8M21 11v6h-6",
  left: "M15 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20M12.5 7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M16.5 10h5",
  problem: "M12 8v4.5M12 16h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  unpaid: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9.5 8h5M9.5 12h5",
  quiet: "M20 11.5a7.5 7.5 0 0 1-11 6.6L4 19.5l1.4-4.6A7.5 7.5 0 1 1 20 11.5",
};

/** What a reason is about. The color says how much it counts. */
function Sign({ id, weight }: { id: string; weight: number }): ReactNode {
  return (
    <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-md", looks[weight - 1])}>
      <span className="sr-only">{["Small reason", "Reason", "Strong reason"][weight - 1]}: </span>
      <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={signs[id] ?? signs.problem} />
      </svg>
    </span>
  );
}
