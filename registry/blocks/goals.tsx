"use client";

import { type ReactNode, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { EmptyState } from "@/components/presets/empty-state";
import { type Goal, type GoalUpdate, type GoalState, judge, shareOf, timeOf, valueOf } from "@/components/presets/goals-math";
import { GoalsPanel } from "@/components/presets/goals-panel";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export interface GoalsProps {
  title: string;
  /** Leave it out while you load. */
  goals?: Goal[];
  /** The day of today, such as "2026-12-23". Everything about time comes from it. */
  today: string;
  /** Saves a new number. Throw an error when it did not work. */
  onUpdate: (goalId: string, update: GoalUpdate) => Promise<unknown>;
  /** Takes back an update that was just saved. Throw an error when it did not work. Without it, there is no Undo. */
  onUndo?: (goalId: string, update: GoalUpdate) => Promise<unknown>;
  /** Shows gray shapes, also when the goals are missing. */
  loading?: boolean;
  /** Says that loading did not work. */
  failed?: boolean;
  onRetry?: () => void;
  locale?: string;
}

export function Goals({ title, goals, loading: isLoading, failed, onRetry, ...props }: GoalsProps) {
  const loading = isLoading || (!goals && !failed);
  if (!loading && !failed && goals?.length) return <List title={title} goals={goals} {...props} />;
  return (
    <Card aria-busy={loading} className="@container w-full max-w-4xl gap-0 overflow-hidden p-0">
      <h2 className="flex min-h-22 items-start p-4 font-semibold @lg:p-5">{title}</h2>
      {loading ? (
        <>
          <span role="status" className="sr-only">
            Loading goals
          </span>
          {[62, 48, 55, 58].map((width) => (
            <div key={width} className="flex h-19 items-center gap-8 border-t px-4 @lg:px-5">
              <span className="min-w-0 flex-1">
                <Skeleton style={{ width: `${width}%` }} />
                <Skeleton className="mt-2 h-3 w-24" />
              </span>
              <Skeleton className="h-1.5 w-1/4" />
              <Skeleton className="w-16" />
            </div>
          ))}
        </>
      ) : (
        <EmptyState
          className="border-t"
          kind={failed ? "error" : "first"}
          title={failed ? "The goals did not load" : "No goals yet"}
          description={failed ? "Check your connection and try again." : "A goal needs a number to reach and a day to reach it."}
          action={
            failed &&
            onRetry && (
              <Button variant="secondary" onClick={onRetry}>
                Try again
              </Button>
            )
          }
        />
      )}
    </Card>
  );
}

function List({ title, goals: first, today, onUpdate, onUndo, locale = "en-US" }: GoalsProps & { goals: Goal[] }) {
  const [goals, setGoals] = useState(first);
  // New goals from your server take the place of the ones here. The same goals in a new list do not.
  const given = JSON.stringify(first);
  const [known, setKnown] = useState(given);
  if (known !== given) {
    setKnown(given);
    setGoals(first);
  }
  // Starts with the first goal that needs care.
  const [open, setOpen] = useState(() => goals.find((goal) => ["behind", "stuck"].includes(judge(goal, valueOf(goal), today).state))?.id);
  /** Numbers that are not saved yet. They stay when a goal closes. */
  const [drafts, setDrafts] = useState<Record<string, number | null | undefined>>({});

  const change = (id: string, next: (updates: GoalUpdate[]) => GoalUpdate[]) => setGoals((now) => now.map((goal) => (goal.id === id ? { ...goal, updates: next(goal.updates) } : goal)));
  const count = new Intl.NumberFormat(locale).format;
  const states = goals.map((goal) => judge(goal, valueOf(goal), today).state);
  const summary = [
    { words: "reached", states: ["reached"] },
    { words: "on time", states: ["on time"] },
    { words: "behind", states: ["behind", "stuck"] },
    { words: "not reached", states: ["missed"] },
    { words: "not started", states: ["waiting"] },
  ].flatMap(({ words, states: own }) => {
    const found = states.filter((state) => own.includes(state)).length;
    return found ? `${count(found)} ${words}` : [];
  });

  return (
    <Card className="@container w-full max-w-4xl gap-0 overflow-hidden p-0">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 p-4 text-muted-foreground @lg:p-5">
        <div>
          <h2 className="text-lg leading-7 font-semibold text-foreground">{title}</h2>
          <p className="text-sm tabular-nums">{summary.join(", ")}</p>
        </div>
        <p aria-hidden="true" className="flex items-center gap-2 text-xs leading-5">
          <span className="h-3.5 w-0.5 rounded-full bg-foreground" />
          Where it should be today
        </p>
      </div>
      <ul>
        {goals.map((goal) => {
          const isOpen = open === goal.id;
          const write = (value: number) => new Intl.NumberFormat(locale, goal.format).format(value);
          const saved = valueOf(goal);
          const value = isOpen ? (drafts[goal.id] ?? saved) : saved;
          const judged = judge(goal, value, today);
          return (
            <li key={goal.id} className="border-t">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? undefined : goal.id)}
                className="grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-4 py-4 text-left text-sm outline-ring transition-colors hover:bg-accent/60 focus-visible:outline-2 focus-visible:-outline-offset-2 @lg:px-5 @3xl:grid-cols-[minmax(0,2.3fr)_minmax(5rem,1fr)_9.25rem_8.5rem] @3xl:gap-x-6"
              >
                <span className="flex min-w-0 items-center gap-3 @max-3xl:col-span-2">
                  <Avatar name={goal.owner} aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-balance wrap-anywhere">{goal.name}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {goal.owner}, until {new Date(goal.ends).toLocaleDateString(locale, { month: "short", day: "numeric", timeZone: "UTC" })}
                    </span>
                  </span>
                </span>
                <Way done={shareOf(goal, saved)} draft={shareOf(goal, value)} time={timeOf(goal, today)} look={looks[judged.state].bar} />
                <span className="tabular-nums @3xl:text-right">
                  {write(value)} <span className="text-muted-foreground">
                    {goal.to < goal.from ? "now, goal" : "of"} {[write(goal.to), goal.unit].filter(Boolean).join(" ")}
                  </span>
                </span>
                <span className="flex items-center justify-end gap-2">
                  <StateWords {...judged} starts={goal.starts} locale={locale} />
                  <svg viewBox="0 0 24 24" className={cn("size-4 shrink-0 text-muted-foreground transition-[rotate] duration-200 motion-reduce:transition-none", isOpen && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </span>
              </button>
              <Fold open={isOpen}>
                <GoalsPanel
                  goal={goal}
                  draft={drafts[goal.id]}
                  onDraftChange={(next) => setDrafts((now) => ({ ...now, [goal.id]: next(now[goal.id]) }))}
                  onSave={async (update) => {
                    await onUpdate(goal.id, update);
                    // Your server may have sent it back already.
                    change(goal.id, (updates) => (updates.some((one) => isSame(one, update)) ? updates : [...updates, update]));
                  }}
                  onUndo={
                    onUndo &&
                    (async (update) => {
                      await onUndo(goal.id, update);
                      change(goal.id, (updates) => updates.filter(({ id }) => id !== update.id));
                    })
                  }
                  today={today}
                  write={write}
                  locale={locale}
                />
              </Fold>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

const isSame = (a: GoalUpdate, b: GoalUpdate) => a.id === b.id || (a.date === b.date && a.value === b.value && (a.note ?? "") === (b.note ?? ""));

const looks = {
  reached: { badge: "green", bar: "bg-success" },
  "on time": { badge: "blue", bar: "bg-info" },
  behind: { badge: "orange", bar: "bg-chart-2" },
  stuck: { badge: "destructive", bar: "bg-destructive" },
  missed: { badge: "destructive", bar: "bg-destructive" },
  waiting: { badge: "secondary", bar: "bg-chart-1" },
} as const;

/** How far it is. The small line is where it should be today. A number that is not saved yet has a lighter tone. */
function Way({ done, draft, time, look }: { done: number; draft: number; time: number; look: string }) {
  const place = (share: number) => `scaleX(${Math.min(Math.max(share, 0), 1)})`;
  const bar = cn("absolute inset-0 origin-left rounded-full transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", look);
  return (
    <span aria-hidden="true" className="relative my-3 h-2 @max-3xl:col-span-2 @3xl:my-0">
      <span className="absolute inset-0 overflow-hidden rounded-full bg-muted">
        <span className={cn(bar, "opacity-40")} style={{ transform: place(Math.max(done, draft)) }} />
        <span className={bar} style={{ transform: place(Math.min(done, draft)) }} />
      </span>
      {time > 0 && time < 1 && <span className="absolute -inset-y-1 w-0.5 -translate-x-1/2 rounded-full bg-foreground ring-2 ring-card" style={{ left: `${time * 100}%` }} />}
    </span>
  );
}

function StateWords({ state, daysLate, starts, locale }: { state: GoalState; daysLate: number; starts: string; locale: string }) {
  const words = {
    reached: "Reached",
    "on time": "On time",
    behind: daysLate > 365 ? "Far behind" : `${new Intl.NumberFormat(locale).format(daysLate)} ${daysLate === 1 ? "day" : "days"} behind`,
    stuck: "No progress yet",
    missed: "Not reached",
    waiting: `Starts ${new Date(starts).toLocaleDateString(locale, { month: "short", day: "numeric", timeZone: "UTC" })}`,
  }[state];
  return (
    <Badge variant={looks[state].badge} className="tabular-nums">
      {state === "reached" && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      )}
      {words}
    </Badge>
  );
}

function Fold({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div inert={!open} className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0")}>
      <div className="min-h-0 min-w-0 overflow-clip">{children}</div>
    </div>
  );
}
