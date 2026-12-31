"use client";

import { type FormEvent, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldLabel } from "@/components/presets/field";
import { GoalsChart } from "@/components/presets/goals-chart";
import { type Goal, type GoalUpdate, judge, valueOf } from "@/components/presets/goals-math";
import { Input } from "@/components/presets/input";
import { NumberField } from "@/components/presets/number-field";
import { cn } from "@/lib/utils";

const few = 1;

interface GoalsPanelProps {
  goal: Goal;
  /** The number in the field. undefined until people change it. */
  draft?: number | null;
  onDraftChange: (change: (now?: number | null) => number | null | undefined) => void;
  /** Rejects when it did not work. */
  onSave: (update: GoalUpdate) => Promise<unknown>;
  /** Without it, there is no Undo. */
  onUndo?: (update: GoalUpdate) => Promise<unknown>;
  today: string;
  write: (value: number) => string;
  locale: string;
}

/** One open goal: where it goes, a short form to say where it is now, and what people said before. */
export function GoalsPanel({ goal, draft, onDraftChange, onSave, onUndo, today, write, locale }: GoalsPanelProps) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<"save" | "undo">();
  const [message, setMessage] = useState<{ text: string; isError?: boolean }>();
  /** The update that was just saved, which can be taken back. */
  const [fresh, setFresh] = useState<string>();
  const [long, setLong] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  const saved = valueOf(goal);
  const value = draft ?? saved;
  const isChanged = typeof draft === "number" && draft !== saved;
  const day = (date: string) => new Date(date).toLocaleDateString(locale, { month: "short", day: "numeric", timeZone: "UTC" });
  const { state, finish, daysLate } = judge(goal, value, today);
  const early = finish ? Math.round((Date.parse(goal.ends) - Date.parse(finish)) / 86_400_000) : 0;
  const days = (count: number) => `${new Intl.NumberFormat(locale).format(count)} ${count === 1 ? "day" : "days"}`;
  const forecast = {
    reached: "The goal is reached.",
    waiting: `It starts on ${day(goal.starts)}.`,
    stuck: "Nothing has moved yet, so there is no date.",
    missed: `The time was over on ${day(goal.ends)}.`,
    behind: daysLate > 365 ? "At this pace it takes more than a year longer." : `At this pace it is reached on ${finish && day(finish)}, ${days(daysLate)} too late.`,
    "on time": `At this pace it is reached on ${finish && day(finish)}, ${early ? `${days(early)} early` : "just in time"}.`,
  }[state];

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy || (!isChanged && !note.trim())) return;
    const update = { id: `${goal.id}-${Date.now()}`, date: today, value, note: note.trim() || undefined, by: "You" };
    setBusy("save");
    setMessage(undefined);
    try {
      await onSave(update);
      setFresh(update.id);
      setMessage({ text: "Saved." });
      // What people typed while it was saving stays in the fields.
      onDraftChange((now) => (now === update.value ? undefined : now));
      setNote((now) => (now === note ? "" : now));
    } catch {
      setMessage({ text: "This was not saved. Try again.", isError: true });
    }
    setBusy(undefined);
  }

  async function undo(update: GoalUpdate) {
    if (busy || !onUndo) return;
    setBusy("undo");
    setMessage(undefined);
    try {
      await onUndo(update);
      setFresh(undefined);
      setMessage({ text: "Taken back." });
      // The button is gone, so the keyboard continues in the field.
      form.current?.querySelector<HTMLElement>("input:not([type=hidden])")?.focus();
    } catch {
      setMessage({ text: "It could not be taken back. Try again.", isError: true });
    }
    setBusy(undefined);
  }

  const history = goal.updates.toReversed();
  return (
    <div className="flex flex-col gap-7 px-4 pt-2 pb-4 text-sm @lg:px-5">
      <div className="min-w-0">
        <GoalsChart goal={goal} value={value} today={today} write={write} writeDay={day} />
        <p className="text-pretty text-muted-foreground tabular-nums">{forecast}</p>
      </div>
      <div className="min-w-0 border-t pt-5">
        <form ref={form} onSubmit={save} className="grid gap-3 @md:grid-cols-[9.5rem_minmax(0,1fr)] @2xl:grid-cols-[9.5rem_minmax(0,1fr)_auto] @2xl:items-end">
          <Field>
            <FieldLabel>Now</FieldLabel>
            <NumberField value={draft === undefined ? saved : draft} onValueChange={(next) => onDraftChange(() => next)} format={goal.format} locale={locale} />
          </Field>
          <Field>
            <FieldLabel>Note (optional)</FieldLabel>
            <Input value={note} onValueChange={setNote} autoComplete="off" />
          </Field>
          <div className="flex min-h-9 items-center gap-3 @md:col-span-2 @2xl:col-span-1">
            <Button type="submit" loading={busy === "save"} disabled={busy === "undo" || (!isChanged && !note.trim())} focusableWhenDisabled>
              Save
            </Button>
            <p role="status" className={cn("empty:-ml-3", message?.isError ? "text-destructive" : "text-muted-foreground")}>
              {message?.text}
            </p>
          </div>
        </form>
        {history.length > 0 && (
          <ul aria-label="Updates" className="mt-6 border-t pt-2">
            {(long ? history : history.slice(0, few)).map((update) => (
              <li key={update.id} className="flex min-h-10 items-start gap-3 border-b py-2 last:border-b-0">
                <span className="w-12 shrink-0 text-muted-foreground tabular-nums">{day(update.date)}</span>
                <span className="min-w-14 shrink-0 font-medium tabular-nums">{write(update.value)}</span>
                <span className="min-w-0 flex-1 text-pretty wrap-anywhere text-muted-foreground">
                  {update.note}
                  {update.by && <span className="block text-xs">{update.by}</span>}
                </span>
                {onUndo && update.id === fresh && (
                  <Button variant="ghost" size="sm" className="-my-1.5 -mr-2" loading={busy === "undo"} onClick={() => undo(update)}>
                    Undo
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
        {history.length > few && (
          <Button variant="ghost" size="sm" className="-ml-3" onClick={() => setLong(!long)}>
            {long ? "Show fewer" : `Show all ${history.length}`}
          </Button>
        )}
      </div>
    </div>
  );
}
