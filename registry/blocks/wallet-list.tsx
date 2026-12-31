"use client";

import { type ReactNode, useState } from "react";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { EmptyState } from "@/components/presets/empty-state";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { balanceOn, type WalletEntry } from "@/components/presets/wallet-sums";
import { cn } from "@/lib/utils";

/** So many show at first. */
const first = 3;

export interface WalletListProps {
  /** The newest first. */
  entries: WalletEntry[];
  opening: number;
  /** Entries that were made on this page. They light up for a moment. */
  fresh: string[];
  /** The entry that is being stopped. */
  stopping?: string;
  /** Stopping it did not work. */
  stuck?: string;
  /** Without it, nothing can be stopped. */
  onStop?: (entry: WalletEntry) => void;
  day: (day: string) => string;
  money: (amount: number) => string;
}

/** What went in and out, day by day. What is still on its way stands on top, because it is not done. */
export function WalletList({ entries, opening, fresh, stopping, stuck, onStop, day, money }: WalletListProps) {
  const [filter, setFilter] = useState<"all" | "in" | "out">("all");
  const [all, setAll] = useState(false);

  const found = entries.filter(({ amount }) => filter === "all" || amount > 0 === (filter === "in"));
  const pending = found.filter(({ status }) => status === "pending");
  const over = found.filter(({ status }) => status !== "pending");
  const shown = all ? over : over.slice(0, first);
  const days = [...new Set(shown.map((entry) => entry.day))].sort().reverse();
  const row = (entry: WalletEntry) => (
    <Row
      key={entry.id}
      entry={entry}
      isFresh={fresh.includes(entry.id)}
      day={day}
      money={money}
      action={
        entry.status === "pending" &&
        entry.amount < 0 &&
        onStop &&
        // An entry without an id from your server cannot be stopped yet.
        !entry.id.startsWith("new-") && (
          <Button size="sm" variant="secondary" loading={stopping === entry.id} aria-label={`Stop ${money(-entry.amount)} to ${entry.name}`} onClick={() => onStop(entry)}>
            Stop
          </Button>
        )
      }
    >
      {stuck === entry.id && (
        <p role="alert" className="col-span-full text-pretty text-destructive">
          It could not be stopped. Try again.
        </p>
      )}
    </Row>
  );

  return (
    <Card className="min-w-0 gap-0 p-0 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 @lg:px-5">
        <h3 className="text-lg leading-6 font-semibold">In and out</h3>
        {entries.length > 0 && (
          <SegmentedControl
            aria-label="Show"
            options={[
              { value: "all", label: "All" },
              { value: "in", label: "In" },
              { value: "out", label: "Out" },
            ]}
            value={filter}
            onValueChange={setFilter}
            className="w-48"
          />
        )}
      </div>
      {found.length === 0 && (
        <EmptyState
          className="border-t"
          kind={entries.length ? "no-results" : "first"}
          as="h4"
          title={entries.length ? (filter === "in" ? "Nothing came in" : "Nothing went out") : "Nothing in here yet"}
          description={entries.length ? undefined : "Add some money, and it shows up here."}
        />
      )}
      {pending.length > 0 && (
        <Group title="On the way">
          {pending.map(row)}
        </Group>
      )}
      {days.map((one) => (
        <Group key={one} title={day(one)} aside={filter === "all" ? money(balanceOn(one, opening, entries)) : undefined}>
          {shown.filter((entry) => entry.day === one).map(row)}
        </Group>
      ))}
      {over.length > shown.length && (
        <div className="border-t p-3">
          <Button variant="ghost" onClick={() => setAll(true)} className="w-full">
            Show {over.length - shown.length} more
          </Button>
        </div>
      )}
    </Card>
  );
}

function Group({ title, aside, children }: { title: string; aside?: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="border-t py-2">
      <div className="flex justify-between gap-4 px-4 pt-2 pb-1 text-muted-foreground tabular-nums @lg:px-5">
        <h4 className="font-medium">{title}</h4>
        {aside && (
          <p>
            Balance <span className="font-medium text-foreground">{aside}</span>
          </p>
        )}
      </div>
      <ul>{children}</ul>
    </section>
  );
}

interface RowProps {
  entry: WalletEntry;
  isFresh: boolean;
  day: (day: string) => string;
  money: (amount: number) => string;
  /** The button before the amount, or below it where there is less room. */
  action: ReactNode;
  children: ReactNode;
}

function Row({ entry, isFresh, day, money, action, children }: RowProps) {
  const { name, note, amount, status, by } = entry;
  const isIn = amount > 0;
  const isBack = status === "back";
  return (
    <li className={cn("grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-2.5 @lg:px-5", isFresh && "transition-colors duration-1500 ease-in motion-reduce:transition-none starting:bg-chosen")}>
      <span
        aria-hidden="true"
        className={cn(
          "grid size-10 place-items-center rounded-full",
          status === "pending" ? "border-2 border-dashed border-input text-muted-foreground" : isIn && !isBack ? "bg-green-soft text-green-ink" : "bg-secondary text-secondary-foreground",
        )}
      >
        <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d={isBack ? "M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" : isIn ? "M17 7 7 17M7 8v9h9" : "M7 17 17 7M8 7h9v9"} />
        </svg>
      </span>
      <div className="min-w-0">
        <p className="font-medium wrap-anywhere">{name}</p>
        <p className="text-pretty text-muted-foreground wrap-anywhere">{status === "pending" && by ? `${isIn ? "Here" : "There"} by ${day(by)}` : note}</p>
      </div>
      <div className="flex flex-row-reverse items-center gap-x-3 gap-y-1.5 @max-md:flex-col @max-md:items-end">
        <p className={cn("font-medium whitespace-nowrap tabular-nums", isBack && "font-normal text-muted-foreground line-through")}>
          {isIn && "+"}
          {money(amount)}
        </p>
        {action}
      </div>
      {children}
    </li>
  );
}
