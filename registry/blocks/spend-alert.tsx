"use client";

import { type ReactNode, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { dayWriter, moneyWriter, unitOf } from "@/components/presets/billing-money";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { ChipGroup } from "@/components/presets/chip-group";
import { MoneyInput } from "@/components/presets/money-input";
import { RadioCard, RadioCards } from "@/components/presets/radio-cards";
import { Skeleton } from "@/components/presets/skeleton";
import { SpendChart } from "@/components/presets/spend-alert-chart";
import { SpendPlan, type SpendStep } from "@/components/presets/spend-alert-plan";
import { addUpSpending, dayOf, partOf, type SpendRules } from "@/components/presets/spend-alert-sums";
import { cn } from "@/lib/utils";

/** At which percents of the limit people can be told. */
const percents = [50, 75, 90];
const goOnNote = "Everything goes on, and so does the bill.";

// The same room on both sides of a chosen chip, and no name behind the edge.
const chips = "**:data-[slot=chip]:px-4 **:data-[slot=chip-group]:flex-wrap";

export interface SpendAlertProps {
  /** Year and month, such as "2026-12". */
  month: string;
  /** What each day of the month cost, up to today. Leave it out while you load. */
  daily?: number[];
  /** What is saved now. Leave it out while you load. */
  rules?: SpendRules;
  /** Everyone who can be told. */
  people: { id: string; name: string }[];
  /** What stops at the limit, and what happens with the work that waits. */
  stopNote?: string;
  /** Saves all rules at once. Throw an error when it did not work. */
  onSave: (rules: SpendRules) => Promise<unknown>;
  currency?: string;
  locale?: string;
  loading?: boolean;
}

const isSame = (a: SpendRules, b: SpendRules) =>
  a.limit === b.limit && a.stop === b.stop && String([...a.warnAt].sort()) === String([...b.warnAt].sort()) && String([...a.tell].sort()) === String([...b.tell].sort());

export function SpendAlert({ daily, rules, loading, ...props }: SpendAlertProps) {
  if (loading || !daily || !rules) return <Loading />;
  return <SpendForm daily={daily} rules={rules} {...props} />;
}

function SpendForm({ month, daily, rules, people, stopNote = "Nothing more is charged until next month.", onSave, currency = "USD", locale = "en-US" }: SpendAlertProps & { daily: number[]; rules: SpendRules }) {
  const [saved, setSaved] = useState(rules);
  const [draft, setDraft] = useState(rules);
  // Other rules from outside. The same rules in a new object must not undo what people are changing.
  const [loaded, setLoaded] = useState(rules);
  if (!isSame(loaded, rules)) {
    setLoaded(rules);
    setSaved(rules);
    setDraft(rules);
  }
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState<"saved" | "failed">();
  const title = useRef<HTMLHeadingElement>(null);
  const id = useId();

  const [year, monthNumber] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const isoDay = (index: number) => `${month}-${String(index + 1).padStart(2, "0")}`;
  const money = moneyWriter(locale, currency);
  const short = moneyWriter(locale, currency, { trailingZeroDisplay: "stripIfInteger" } as Intl.NumberFormatOptions);
  const about = moneyWriter(locale, currency, { maximumFractionDigits: 0 });
  const day = dayWriter(locale);
  const shortDay = dayWriter(locale, { month: "short", day: "numeric" });
  const nextMonth = new Date(Date.UTC(year, monthNumber, 1)).toISOString();

  const days = addUpSpending(daily, daysInMonth);
  const today = days.filter(({ isGuess }) => !isGuess).length - 1;
  const spent = days[today]?.total ?? 0;
  const end = days.length === daysInMonth ? days[daysInMonth - 1].total : undefined;
  const { limit, warnAt, tell, stop } = draft;
  const passed = limit === null ? -1 : dayOf(days, limit);
  const changed = !isSame(saved, draft);
  /** What was already sent this month. Only a limit that has not changed was there on that day. */
  const wasThere = saved.limit === limit;
  const stopsNow = stop && passed >= 0 && passed <= today && !(wasThere && saved.stop);
  /** What it costs until the last day, with the limit. */
  const capped = end !== undefined && limit !== null && stop ? Math.min(end, Math.max(limit, spent)) : end;

  const change = (part: Partial<SpendRules>) => {
    setDraft((now) => ({ ...now, ...part }));
    setNote(undefined);
  };

  async function save() {
    if (saving || !changed) return;
    setSaving(true);
    setNote(undefined);
    try {
      await onSave(draft);
      setSaved(draft);
      setNote("saved");
    } catch {
      setNote("failed");
    }
    setSaving(false);
  }

  function goBack() {
    flushSync(() => change(saved));
    // The button is gone, so the keyboard goes on from the title.
    title.current?.focus({ preventScroll: true });
  }

  function namesOf(ids: string[]) {
    const names = people.filter(({ id }) => ids.includes(id)).map(({ name }) => name);
    return new Intl.ListFormat(locale).format(names.length > 3 ? [...names.slice(0, 2), `${names.length - 2} more`] : names);
  }
  const names = namesOf(tell);
  const tells = names ? `We email ${names}.` : "Nobody is told.";
  /** What happens when the total reaches an amount. */
  function step(key: string, title: string, amount: number, sent: boolean): SpendStep & { at: number } {
    const at = dayOf(days, amount);
    const isLimit = key === "limit";
    const isOver = at >= 0 && at <= today;
    const goesOn = isLimit ? (stop ? ` ${stopNote}` : end !== undefined && at >= 0 && end > amount ? ` It goes on, to about ${about(end)}.` : "") : "";
    return {
      id: key,
      at: at < 0 ? daysInMonth : at,
      kind: isLimit ? "limit" : "warning",
      title,
      day: at < 0 ? undefined : isOver ? shortDay(isoDay(at)) : `about ${shortDay(isoDay(at))}`,
      done: isOver && sent && !(isLimit && stopsNow),
      text:
        at < 0
          ? end === undefined
            ? "Not reached yet."
            : "Not reached this month."
          : isLimit && stopsNow
            ? `It stops as soon as you save. ${stopNote}`
            : isOver
              ? sent
                ? `Sent to ${namesOf(saved.tell) || "nobody"}.${goesOn}`
                : `Already passed. ${names ? `We email ${names} when you save.` : tells}${goesOn}`
              : `${tells}${goesOn}`,
    };
  }
  const steps: SpendStep[] =
    limit === null
      ? []
      : [
          ...[...warnAt].sort((a, b) => a - b).map((percent) => step(String(percent), `${percent}%, ${short(partOf(limit, percent))}`, partOf(limit, percent), wasThere && saved.warnAt.includes(percent))),
          step("limit", `Limit, ${short(limit)}`, limit, wasThere),
        ].sort((a, b) => a.at - b.at);
  steps.push({ id: "start", day: shortDay(nextMonth), title: `Starts again at ${short(0)}`, text: limit === null ? "Nothing stops, and nobody is told." : "With the same limit.", kind: "start" });

  const headline =
    limit === null
      ? "No limit is set"
      : passed < 0
        ? end === undefined
          ? "Under your limit so far"
          : "Stays under your limit"
        : passed > today
          ? `${stop ? "Stops" : "Passes your limit"} around ${day(isoDay(passed))}`
          : stopsNow
            ? "Stops as soon as you save"
            : `${stop ? "Stopped" : "Over your limit"} since ${day(isoDay(passed))}`;
  const mood = limit === null ? "none" : passed < 0 ? "good" : passed > today ? "soon" : "over";

  return (
    <Card className="@container w-full max-w-4xl gap-0 overflow-hidden p-0 text-sm">
      <div className="flex gap-4 px-4 pt-4 @lg:px-5 @lg:pt-5">
        <Mood mood={mood} />
        <div className="min-w-0">
          <h2 ref={title} tabIndex={-1} className="text-muted-foreground outline-none">
            Spending in {dayWriter(locale, { month: "long" })(isoDay(0))}
          </h2>
          <p role="status" className="text-xl leading-7 font-semibold tracking-tight text-pretty @lg:text-2xl @lg:leading-8">
            {headline}
          </p>
        </div>
      </div>
      <dl className="flex flex-wrap gap-x-10 gap-y-3 px-4 pt-4 tabular-nums @lg:px-5">
        <Figure name="So far" value={money(spent)} />
        <Figure name={`By ${day(isoDay(daysInMonth - 1))}`} value={capped === undefined ? "Too early to say" : capped < (end ?? 0) || today === daysInMonth - 1 ? money(capped) : `about ${about(capped)}`} />
        {end !== undefined && capped !== undefined && capped < end && <Figure name="The stop saves" value={`about ${about(end - capped)}`} />}
      </dl>
      <div className="px-4 pt-6 pb-5 @lg:px-5">
        <SpendChart
          days={days}
          daysInMonth={daysInMonth}
          limit={limit}
          onLimit={(limit) => !saving && change({ limit })}
          stop={stop && limit !== null}
          marks={limit === null ? [] : warnAt.map((percent) => ({ label: `${percent}%`, amount: partOf(limit, percent) }))}
          dayLabel={(index) => shortDay(isoDay(index))}
          money={short}
          locale={locale}
          currency={currency}
          unit={unitOf(currency)}
        />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] border-t @2xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div inert={saving} className="flex min-w-0 flex-col gap-8 p-4 @lg:p-5">
          <div className="@lg:max-w-48">
            <label htmlFor={`${id}limit`} className="mb-2.5 block text-sm font-semibold">
              Limit each month
            </label>
            <MoneyInput
              id={`${id}limit`}
              value={limit}
              onValueChange={(value) => change({ limit: value || null })}
              placeholder="No limit"
              currency={currency}
              locale={locale}
            />
          </div>
          {limit !== null && (
            <>
              <Setting name="Warn at">
                <ChipGroup
                  className={chips}
                  aria-label="Warn at"
                  options={percents.map((percent) => ({ value: String(percent), label: `${percent}%` }))}
                  value={warnAt.map(String)}
                  onValueChange={(next) => change({ warnAt: next.map(Number) })}
                />
              </Setting>
              <Setting name="Who gets the email">
                <ChipGroup className={chips} aria-label="Who gets the email" options={people.map(({ id, name }) => ({ value: id, label: name }))} value={tell} onValueChange={(tell) => change({ tell })} />
              </Setting>
              <Setting name="At the limit">
                <RadioCards aria-label="At the limit" value={stop ? "stop" : "tell"} onValueChange={(value) => change({ stop: value === "stop" })} className="@lg:grid-cols-2">
                  <RadioCard value="tell" title="Only tell us" description={goOnNote} />
                  <RadioCard value="stop" title="Stop spending" description={stopNote} />
                </RadioCards>
              </Setting>
            </>
          )}
        </div>
        <section aria-label="What happens" className="mx-4 mb-4 rounded-lg bg-muted p-4 @lg:mx-5 @lg:mb-5 @2xl:ms-0 @2xl:mt-5">
          <h3 className="mb-4 text-base font-semibold">What happens</h3>
          <SpendPlan steps={steps} />
        </section>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t px-4 py-4 @lg:px-5">
        <p role="status" className="mr-auto min-w-0 text-muted-foreground">
          {note === "failed" ? <span className="text-destructive">Not saved. The old rules still count. Try again.</span> : changed ? "Not saved yet" : note === "saved" ? "Saved" : "Everything is saved"}
        </p>
        <div className="flex gap-3 @max-md:w-full">
          {changed && (
            <Button variant="secondary" disabled={saving} onClick={goBack} className="@max-md:flex-1">
              Go back
            </Button>
          )}
          <Button loading={saving} disabled={!changed} focusableWhenDisabled onClick={save} className="@max-md:flex-1">
            {stopsNow ? "Save and stop now" : "Save"}
          </Button>
        </div>
      </div>
    </Card>
  );
}

function Figure({ name, value }: { name: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{name}</dt>
      <dd className="mt-0.5 text-lg font-semibold">{value}</dd>
    </div>
  );
}

function Setting({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <p aria-hidden="true" className="mb-2.5 text-sm font-semibold">
        {name}
      </p>
      {children}
    </div>
  );
}

const moods = {
  none: { tint: "bg-secondary text-secondary-foreground", path: "M5 12h14" },
  good: { tint: "bg-green-soft text-green-ink", path: "M20 6 9 17l-5-5" },
  soon: { tint: "bg-yellow-soft text-yellow-ink", path: "M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9M10 20h4" },
  over: { tint: "bg-red-soft text-red-ink", path: "M12 6v7M12 18h.01" },
};

function Mood({ mood }: { mood: keyof typeof moods }) {
  return (
    <span aria-hidden="true" className={cn("grid size-13 shrink-0 place-items-center rounded-xl transition-colors duration-300 motion-reduce:transition-none", moods[mood].tint)}>
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d={moods[mood].path} />
      </svg>
    </span>
  );
}

function Loading() {
  return (
    <Card className="@container w-full max-w-4xl gap-0 p-0">
      <p role="status" className="sr-only">
        Loading your spending
      </p>
      <div aria-hidden="true" className="flex flex-col gap-6 p-4 @lg:p-5">
        <div className="flex items-center gap-4">
          <Skeleton className="size-13 rounded-xl" />
          <div className="flex flex-1 flex-col gap-3">
            <Skeleton className="w-28" />
            <Skeleton className="h-6 w-64 max-w-full" />
          </div>
        </div>
        <Skeleton className="h-64" />
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-20" />
      </div>
    </Card>
  );
}
