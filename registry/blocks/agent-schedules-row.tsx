"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { type ReactNode, useState } from "react";
import { RunBars, writeSeconds } from "@/components/presets/agent-schedules-track";
import { describeWhen, type momentWriter, nextRuns, type ScheduledTask, type TaskRun } from "@/components/presets/agent-schedules-when";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { ConfirmButton } from "@/components/presets/confirm-button";
import { getMoment, getZoneCity } from "@/components/presets/date-time-picker-zone";
import { Switch } from "@/components/presets/switch";
import { cn } from "@/lib/utils";

export interface TaskRowProps {
  task: ScheduledTask;
  now: number;
  write: ReturnType<typeof momentWriter>;
  timeZone: string;
  locale: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRunNow: () => void;
  onPause: (paused: boolean) => void;
  onChange: () => void;
  onRemove: () => Promise<unknown>;
  /** The last thing people pressed did not work. */
  problem?: string;
}

const firstRuns = 3;

/** The columns, for the rows and for their names above. */
export const taskGrid = "grid grid-cols-[1rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 ps-4 @2xl:ps-5 @3xl:grid-cols-[1rem_minmax(0,1fr)_12rem_10.5rem] @3xl:gap-x-6 @3xl:[&>:nth-child(2)]:-ms-3";

/** One task: its name and schedule, its past runs as bars, and everything else when it opens. */
export function TaskRow({ task, now, write, timeZone, locale, open, onOpenChange, onRunNow, onPause, onChange, onRemove, problem }: TaskRowProps) {
  const { id, name, job, when, paused, runs } = task;
  const [size, setSize] = useState(firstRuns);
  const next = nextRuns(when, task.timeZone, now, 3);
  const running = runs[0]?.state === "running";
  const failed = runs[0]?.state === "failed";
  // Only worth saying when the clocks do not show the same.
  const isElsewhere = getMoment(now, task.timeZone).offset !== getMoment(now, timeZone).offset;

  return (
    <Collapsible.Root open={open} onOpenChange={onOpenChange}>
      <div className="flex items-start @3xl:items-center">
        <h3 className="min-w-0 flex-1">
          <Collapsible.Trigger
            data-task={id}
            className={cn(taskGrid, "group w-full cursor-pointer py-3 text-left -outline-offset-2 outline-ring transition-colors hover:bg-accent/40 focus-visible:outline-2 motion-reduce:transition-none")}
          >
            <svg viewBox="0 0 24 24" className="size-4 -rotate-90 text-muted-foreground transition-transform duration-200 group-data-panel-open:rotate-0 motion-reduce:transition-none @max-3xl:mt-0.5 @max-3xl:self-start" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
            <span className={cn("min-w-0 leading-5", paused && "text-muted-foreground")}>
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-semibold text-pretty wrap-anywhere">{name}</span>
                {running ? <Badge variant="blue">Running now</Badge> : failed && <Badge variant="destructive">Last run failed</Badge>}
              </span>
              <span className="mt-0.5 block text-pretty text-muted-foreground">
                {describeWhen(when, locale)}
                {isElsewhere && `, ${getZoneCity(task.timeZone)} time`}
              </span>
            </span>
            <span className={cn("@max-3xl:col-start-2 @max-3xl:row-start-2", paused && "opacity-50")}>
              <RunBars runs={runs} write={write} locale={locale} />
            </span>
            <span className="text-pretty text-muted-foreground @max-3xl:col-start-2 @max-3xl:row-start-3">
              {paused ? (
                "Paused"
              ) : (
                next.length > 0 && (
                  <>
                    <span className="@3xl:sr-only">Next: </span>
                    <span className="text-foreground">{write.full(next[0])}</span>
                  </>
                )
              )}
            </span>
          </Collapsible.Trigger>
        </h3>
        {/* Not inside the row's button, so both work with the keyboard. */}
        <Switch aria-label={`${name}, on`} checked={!paused} onCheckedChange={(on) => onPause(!on)} className="mx-4 mt-3 shrink-0 @2xl:me-5 @3xl:mt-0" />
      </div>
      <p role="alert" className="ps-11 pe-4 pb-3 text-destructive empty:hidden @2xl:ps-13">
        {problem}
      </p>
      <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
        <div className="relative flex flex-col gap-5 border-t bg-muted/50 px-4 py-4 @2xl:px-5">
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" className="pointer-coarse:h-10" loading={running} onClick={onRunNow}>
              Run now
            </Button>
            <Button data-change={id} size="sm" variant="secondary" className="pointer-coarse:h-10" onClick={onChange}>
              Change
            </Button>
          </div>
          <div className="grid gap-x-10 gap-y-6 @2xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div className="flex flex-col gap-6">
              <Part title="What it does">
                <p className="text-pretty wrap-anywhere whitespace-pre-wrap">{job}</p>
              </Part>
              <Part title="Next runs">
                {paused ? (
                  <p className="text-pretty text-muted-foreground">None while it is paused. Runs it misses are not made up for.</p>
                ) : (
                  <NextRuns runs={next} timeZone={task.timeZone} write={write} />
                )}
              </Part>
            </div>
            <Part title="Last runs">
              {runs.length === 0 ? (
                <p className="text-muted-foreground">It has not run yet.</p>
              ) : (
                <ol className="flex flex-col gap-3.5">
                  {runs.slice(0, size).map((run) => (
                    <RunLine key={run.id} run={run} write={write} locale={locale} />
                  ))}
                </ol>
              )}
              {runs.length > size && (
                <Button size="sm" variant="secondary" className="mt-3 pointer-coarse:h-10" onClick={() => setSize(size + 12)}>
                  Show older runs
                </Button>
              )}
            </Part>
          </div>
          {/* At the right of the other buttons, and at the end on a phone. */}
          <div className="@md:absolute @md:top-5 @md:right-4 @2xl:right-6 @max-md:-ml-3">
            <ConfirmButton aria-label={`Delete ${name}`} variant="ghost" className="text-destructive pointer-coarse:h-10" onConfirm={onRemove} />
          </div>
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h4 className="mb-2 font-semibold">{title}</h4>
      {children}
    </section>
  );
}

/** Real days and times. In another time zone, both clocks are there. */
export function NextRuns({ runs, timeZone, write }: { runs: number[]; timeZone: string; write: ReturnType<typeof momentWriter> }) {
  return (
    <ol className="flex flex-col gap-1.5 tabular-nums">
      {runs.map((run) => {
        const there = write.elsewhere(run, timeZone);
        return (
          <li key={run} className="flex gap-2.5">
            <span aria-hidden="true" className="mt-1 size-3 shrink-0 rounded-full border-2 border-muted-foreground" />
            <span className="min-w-0">
              {write.full(run)}
              {there && <span className="text-muted-foreground">, {there}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function RunLine({ run: { at, state, text, seconds }, write, locale }: { run: TaskRun; write: TaskRowProps["write"]; locale: string }) {
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2.5">
      <span
        aria-hidden="true"
        className={cn("mt-px grid size-4.5 place-items-center rounded-full", { done: "bg-green-soft text-green-ink", failed: "bg-red-soft text-red-ink", running: "bg-blue-soft text-blue-ink" }[state])}
      >
        <svg viewBox="0 0 24 24" className={cn("size-2.75", state === "running" && "animate-spin motion-reduce:animate-none")} fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <path d={{ done: "M20 6 9 17l-5-5", failed: "M18 6 6 18M6 6l12 12", running: "M21 12a9 9 0 1 1-6.2-8.6" }[state]} />
        </svg>
      </span>
      <div className="min-w-0">
        <p className="text-muted-foreground tabular-nums">
          {state !== "done" && <span className={cn("font-medium", state === "failed" ? "text-destructive" : "text-foreground")}>{state === "failed" ? "Failed. " : "Running. "}</span>}
          {write.full(Date.parse(at))}
          {seconds !== undefined && `, ${writeSeconds(seconds, locale)}`}
        </p>
        <p className="text-pretty wrap-anywhere">{text ?? (state === "running" ? "The agent is at work." : "")}</p>
      </div>
    </li>
  );
}
