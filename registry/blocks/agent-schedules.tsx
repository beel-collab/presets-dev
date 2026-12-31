"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ScheduleForm } from "@/components/presets/agent-schedules-form";
import { TaskRow, taskGrid } from "@/components/presets/agent-schedules-row";
import { momentWriter, nextRuns, type ScheduleCalls, type ScheduledTask, type TaskDraft } from "@/components/presets/agent-schedules-when";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { useNow } from "@/components/presets/date-time-picker";
import { getZoneCity } from "@/components/presets/date-time-picker-zone";
import { Dialog, DialogContent } from "@/components/presets/dialog";
import { EmptyState } from "@/components/presets/empty-state";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export interface AgentSchedulesProps {
  /** Every task with its schedule and what happened so far. Leave it out while you load. */
  tasks?: ScheduledTask[];
  /** Your server calls: runNow, setPaused, save and remove. Throw an error when one did not work. */
  calls: ScheduleCalls;
  /** The clock of the person who looks, such as "Europe/Berlin". */
  timeZone: string;
  /** The moment it is now, such as "2026-12-24T13:20:00Z". Leave it out, and it follows the clock of the browser. */
  now?: string;
  /** Shows gray shapes, also when tasks is missing. */
  loading?: boolean;
  locale?: string;
  className?: string;
}

/** Tasks an agent does by itself. Each one has a switch, a bar for every past run, and what comes next. */
export function AgentSchedules({ tasks, now, loading, ...props }: AgentSchedulesProps) {
  const clock = useNow("UTC");
  const moment = now ?? clock;
  // The server does not know the time of the person, so it starts with the gray shapes.
  if (loading || !tasks || !moment) return <Loading className={props.className} />;
  return <Schedules tasks={tasks} now={Date.parse(moment)} {...props} />;
}

function Schedules({ tasks: first, now, calls, timeZone, locale = "en-US", className }: Omit<AgentSchedulesProps, "tasks" | "now"> & { tasks: ScheduledTask[]; now: number }) {
  const [loaded, setLoaded] = useState(first);
  const [tasks, setTasks] = useState(first);
  // The one that failed last is open, because it needs people.
  const [open, setOpen] = useState(() => first.filter(({ runs }) => runs[0]?.state === "failed").map(({ id }) => id));
  if (loaded !== first) {
    setLoaded(first);
    // The same tasks in a new list must not undo what people changed since.
    if (JSON.stringify(loaded) !== JSON.stringify(first)) setTasks(first);
  }
  /** The task in the form, or "new". The form stays while it closes. */
  const [editing, setEditing] = useState<string>();
  const [formOpen, setFormOpen] = useState(false);
  const [problems, setProblems] = useState<Record<string, string>>({});
  const [news, setNews] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const formTitle = useRef<HTMLHeadingElement>(null);
  const saved = useRef<string>(undefined);
  /** The form is on its way to the server. */
  const saving = useRef(false);
  /** What people want for the tasks that are being paused or started again. */
  const wanted = useRef(new Map<string, boolean>());

  const write = momentWriter(locale, timeZone, now);
  const next = tasks
    .filter(({ paused }) => !paused)
    .map((task) => ({ name: task.name, at: nextRuns(task.when, task.timeZone, now, 1)[0] }))
    .filter(({ at }) => at !== undefined)
    .sort((a, b) => a.at - b.at)[0];

  const change = (id: string, to: (task: ScheduledTask) => ScheduledTask) => setTasks((all) => all.map((one) => (one.id === id ? to(one) : one)));
  const setProblem = (id: string, text = "") => setProblems((all) => ({ ...all, [id]: text }));
  const find = (selector: string, id: string) => root.current?.querySelector<HTMLElement>(`[${selector}="${CSS.escape(id)}"]`);

  async function runNow({ id, name, runs }: ScheduledTask) {
    const run = `now-${id}-${runs.length}`;
    setProblem(id);
    setNews(`${name} is running.`);
    change(id, (one) => ({ ...one, runs: [{ id: run, at: new Date(now).toISOString(), state: "running" }, ...one.runs] }));
    try {
      const end = await calls.runNow(id);
      change(id, (one) => ({ ...one, runs: one.runs.map((item) => (item.id === run ? { ...item, ...end } : item)) }));
      setNews(`${name} ${end.state === "failed" ? "failed" : "is done"}. ${end.text ?? ""}`);
    } catch {
      change(id, (one) => ({ ...one, runs: one.runs.filter((item) => item.id !== run) }));
      setProblem(id, "It did not start. Try again.");
    }
  }

  async function pause({ id, name }: ScheduledTask, paused: boolean) {
    const isBusy = wanted.current.has(id);
    wanted.current.set(id, paused);
    setProblem(id);
    change(id, (one) => ({ ...one, paused }));
    // The call that is on its way looks again when it is back, so a quick change of mind is not lost.
    if (isBusy) return;
    let saved = !paused;
    try {
      while (saved !== wanted.current.get(id)) {
        const next = !saved;
        await calls.setPaused(id, next);
        saved = next;
      }
      setNews(saved ? `${name} is paused.` : `${name} runs again.`);
    } catch {
      change(id, (one) => ({ ...one, paused: saved }));
      setNews("");
      if (wanted.current.get(id) !== saved) setProblem(id, saved ? "It is still paused. Try again." : "It is not paused. Try again.");
    }
    wanted.current.delete(id);
  }

  async function remove({ id, name }: ScheduledTask) {
    await calls.remove(id);
    flushSync(() => {
      setTasks((all) => all.filter((one) => one.id !== id));
      setNews(`${name} is deleted.`);
    });
    title.current?.focus({ preventScroll: true });
  }

  async function save(draft: TaskDraft) {
    const old = tasks.find(({ id }) => id === editing);
    let id: string;
    saving.current = true;
    try {
      id = await calls.save(draft, old?.id);
    } finally {
      saving.current = false;
    }
    saved.current = id;
    if (old) change(id, (one) => ({ ...one, ...draft }));
    else {
      setTasks((all) => [{ ...draft, id, runs: [] }, ...all]);
      setOpen((all) => [...all, id]);
    }
    const [run] = nextRuns(draft.when, draft.timeZone, now, 1);
    setNews(old?.paused ? `${draft.name} is saved. It is still paused.` : `${draft.name} is saved. It runs next: ${write.full(run)}.`);
    setFormOpen(false);
  }

  function edit(id: string) {
    saved.current = undefined;
    setEditing(id);
    setFormOpen(true);
  }

  return (
    <Card ref={root} data-slot="agent-schedules" className={cn("@container w-full max-w-5xl gap-0 overflow-clip p-0 text-sm", className)}>
      {/* On a phone the text gets the whole width below the button. */}
      <header className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-0.5 p-4 @2xl:px-5 @2xl:py-4">
        <h2 ref={title} tabIndex={-1} className="self-center text-lg leading-6 font-semibold outline-none">
          Scheduled tasks
        </h2>
        <p className="col-start-1 row-start-2 text-pretty text-muted-foreground @max-lg:col-span-2 @max-lg:mt-1.5">{next ? <>Next is “{next.name}”. <span className="inline-block">{write.full(next.at)}.</span></> : tasks.length > 0 ? "All of them are paused." : "What your agent does by itself."}</p>
        {tasks.length > 0 && (
          <Button data-new="" className="col-start-2 row-start-1 @lg:row-span-2" onClick={() => edit("new")}>
            New task
          </Button>
        )}
      </header>
      <p role="status" className="sr-only">
        {news}
      </p>

      {tasks.length === 0 ? (
        <EmptyState
          className="border-t"
          title="Nothing on a schedule yet"
          description="Tell the agent what to do and when, such as every weekday at 8. It works while you do something else."
          action={
            <Button data-new="" onClick={() => edit("new")}>
              New task
            </Button>
          }
        />
      ) : (
        <>
          <div aria-hidden="true" className="hidden h-8 items-center border-t text-xs text-muted-foreground @3xl:flex">
            <div className={cn(taskGrid, "min-w-0 flex-1")}>
              <span />
              <span>Task</span>
              <span>Past runs</span>
              <span>Next run, {getZoneCity(timeZone)} time</span>
            </div>
            <span className="me-5 ms-4 w-9 text-center">On</span>
          </div>
          <ul className="divide-y border-t">
            {tasks.map((task) => (
              <li key={task.id} className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
                <TaskRow
                  task={task}
                  now={now}
                  write={write}
                  timeZone={timeZone}
                  locale={locale}
                  open={open.includes(task.id)}
                  onOpenChange={(to) => setOpen((all) => (to ? [...all, task.id] : all.filter((id) => id !== task.id)))}
                  onRunNow={() => runNow(task)}
                  onPause={(paused) => pause(task, paused)}
                  onChange={() => edit(task.id)}
                  onRemove={() => remove(task)}
                  problem={problems[task.id]}
                />
              </li>
            ))}
          </ul>
        </>
      )}

      {/* A press beside it does not close it, because people would lose what they wrote. While it saves nothing does, so nobody misses that it failed. */}
      <Dialog open={formOpen} onOpenChange={(to) => !saving.current && setFormOpen(to)} disablePointerDismissal>
        <DialogContent
          className="max-w-xl"
          initialFocus={(from) => (from === "touch" || matchMedia("(pointer: coarse)").matches ? formTitle.current : (formTitle.current?.closest("form")?.querySelector<HTMLElement>("textarea") ?? true))}
          finalFocus={() => (saved.current ? find("data-task", saved.current) : editing === "new" ? root.current?.querySelector<HTMLElement>("[data-new]") : find("data-change", editing ?? "")) ?? true}
        >
          <ScheduleForm key={editing} task={tasks.find(({ id }) => id === editing)} now={now} timeZone={timeZone} locale={locale} write={write} titleRef={formTitle} onSave={save} />
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function Loading({ className }: { className?: string }) {
  return (
    <Card className={cn("@container w-full max-w-5xl gap-0 p-0 text-sm", className)}>
      <h2 className="p-4 text-lg leading-6 font-semibold @2xl:p-5">Scheduled tasks</h2>
      <p role="status" className="sr-only">
        Loading the tasks
      </p>
      <div aria-hidden="true" className="divide-y border-t">
        {[60, 48, 70, 52].map((width) => (
          <div key={width} className="grid items-center gap-5 px-4 py-5 @2xl:px-5 @3xl:grid-cols-[16.5rem_minmax(0,1fr)]">
            <div className="flex flex-col gap-2.5">
              <Skeleton className="h-3.5" style={{ width: `${width}%` }} />
              <Skeleton className="h-3 w-32" />
            </div>
            <Skeleton className="h-1.5" />
          </div>
        ))}
      </div>
    </Card>
  );
}
