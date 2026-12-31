"use client";

import { type KeyboardEvent, type RefObject, useLayoutEffect, useRef, useState } from "react";
import type { AgentTask } from "@/components/presets/agent-tasks";
import { ChangeLine } from "@/components/presets/agent-tasks-change";
import { type AgentState, Elapsed, RollText, StateIcon, stateNames } from "@/components/presets/agent-state";
import { RunAgent } from "@/components/presets/agent-run";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

const group = (name: string, states: AgentTask["state"][]) => ({ name, tasksOf: (tasks: AgentTask[]) => tasks.filter(({ state }) => states.includes(state)) });

/** From top to bottom. What needs a person comes first. */
export const taskGroups = [group("Needs you", ["asking"]), group("Failed", ["failed"]), group("Working", ["running"]), group("Finished", ["done", "stopped"])];

export interface AgentTaskListProps {
  tasks: AgentTask[];
  loading: boolean;
  openId?: string;
  onOpen: (id: string, withFocus?: boolean) => void;
  locale?: string;
}

/** The tasks by what people have to do about them. When a task changes its state, its row glides to its new place. */
export function AgentTaskList({ tasks, loading, openId, onOpen, locale }: AgentTaskListProps) {
  const list = useRef<HTMLDivElement>(null);
  const groups = taskGroups.map(({ name, tasksOf }) => ({ name, tasks: tasksOf(tasks) })).filter((one) => one.tasks.length > 0);
  const order = groups.flatMap((one) => one.tasks.map(({ id }) => id));
  useGlide(list, groups.map((one) => `${one.name} ${one.tasks.map(({ id }) => id).join(" ")}`).join(" "));
  const news = useNews(tasks, openId);

  function handleKeyDown(event: KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    const at = order.indexOf((event.target as HTMLElement).dataset.row ?? "");
    if (at < 0) return;
    const to = step ? at + step : event.key === "Home" ? 0 : event.key === "End" ? order.length - 1 : undefined;
    if (to === undefined) return;
    event.preventDefault();
    list.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(order[to] ?? "")}"]`)?.focus();
  }

  if (loading)
    return (
      <div role="status" className="grid gap-1 px-2 pt-6">
        <span className="sr-only">Loading</span>
        {[60, 75, 50, 66].map((width) => (
          <div key={width} className="flex h-12 items-center gap-3 px-2">
            <Skeleton className="size-4 rounded-full" />
            <div className="grid flex-1 gap-2">
              <Skeleton className="h-3" style={{ width: `${width}%` }} />
              <Skeleton className="h-2.5 w-2/5" />
            </div>
          </div>
        ))}
      </div>
    );

  return (
    <>
      <div ref={list} onKeyDown={handleKeyDown} className="relative flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-2 pb-4 [scrollbar-width:thin]">
        {tasks.length === 0 && <p className="px-2 py-1 text-sm text-pretty text-muted-foreground">No tasks yet. Give the first one to an agent, and it shows up here.</p>}
        {groups.flatMap((one, index) => [
          <h2 key={one.name} data-glide={one.name} className={cn("flex h-8 shrink-0 items-center gap-1.5 px-2 text-xs font-medium text-muted-foreground", index > 0 && "mt-3")}>
            {one.name}
            <span className="font-normal tabular-nums">{one.tasks.length}</span>
          </h2>,
          // All rows are next to each other, not inside their group. So a row that moves to another group stays the same row.
          ...one.tasks.map((task) => <TaskRow key={task.id} task={task} isOpen={task.id === openId} isStop={task.id === (openId ?? order[0])} onOpen={onOpen} locale={locale} />),
        ])}
      </div>
      <p role="status" className="sr-only">
        {news}
      </p>
    </>
  );
}

interface TaskRowProps extends Pick<AgentTaskListProps, "onOpen" | "locale"> {
  task: AgentTask;
  isOpen: boolean;
  /** The one row that Tab stops at. The arrows go to the others. */
  isStop: boolean;
}

function TaskRow({ task, isOpen, isStop, onOpen, locale }: TaskRowProps) {
  const { id, title, state, ask, error, steps, result, startedAt, endedAt } = task;
  const unseen = task.unseen && !isOpen;
  const icon: AgentState = state === "stopped" ? "skipped" : state;
  const step = steps.find(({ status }) => status === "running") ?? steps.find(({ status }) => !status || status === "waiting");
  const about = {
    asking: ask && (ask.kind === "question" ? ask.question : ask.title),
    failed: error,
    running: step ? (step.detail ?? step.title) : "Making a plan",
    done: result?.split("\n", 1)[0].replace(/[*_#`]/g, ""),
    stopped: "Stopped",
  }[state];
  return (
    <button
      type="button"
      data-row={id}
      data-glide={id}
      tabIndex={isStop ? 0 : -1}
      aria-current={isOpen || undefined}
      onClick={(event) => onOpen(id, event.detail === 0 || undefined)}
      className={cn(
        "flex w-full shrink-0 cursor-pointer items-start gap-3 rounded-lg bg-background px-2 py-2 text-start text-sm outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none @3xl:bg-card @3xl:hover:bg-accent",
        isOpen && "bg-accent @3xl:bg-accent",
      )}
    >
      <StateIcon state={icon} className="my-0.5" />
      <span className="min-w-0 flex-1 leading-5">
        <span className="flex items-baseline gap-2">
          <span className={cn("truncate", (unseen || state === "asking") && "font-medium")}>{title}</span>
          <span className="sr-only">
            , {state === "stopped" ? "Stopped" : stateNames[icon]}
            {unseen && ", new"}
          </span>
          {unseen && <span aria-hidden="true" className="size-1.5 shrink-0 -translate-y-px rounded-full bg-primary" />}
          {(state === "running" || state === "done") && <Elapsed startedAt={startedAt} endedAt={state === "done" ? endedAt : undefined} locale={locale} className="ms-auto shrink-0 text-xs text-muted-foreground" />}
        </span>
        {/* What an agent does now changes all the time, so it stays on one line. */}
        {about &&
          (state === "running" ? (
            <RollText text={about} working className="text-xs/5 text-muted-foreground" />
          ) : (
            <span className="line-clamp-2 text-xs/5 text-pretty text-muted-foreground">{about}</span>
          ))}
        {(task.agent || task.change) && (
          <span className="mt-1 flex flex-wrap items-center gap-x-3">
            {task.agent && <RunAgent {...task.agent} className="flex-1 text-xs/5" />}
            {task.change && <ChangeLine change={task.change} />}
          </span>
        )}
      </span>
    </button>
  );
}

/** What screen readers hear when a task that is not open gets done, fails or needs an answer. */
function useNews(tasks: AgentTask[], openId?: string) {
  const [before, setBefore] = useState(tasks);
  const [news, setNews] = useState("");
  if (before !== tasks) {
    setBefore(tasks);
    const changed = tasks.find(({ id, state }) => id !== openId && ["asking", "done", "failed"].includes(state) && before.some((task) => task.id === id && task.state === "running"));
    if (changed) setNews(`${changed.title}: ${stateNames[changed.state as AgentState]}`);
  }
  return news;
}

/** Rows that moved to another place glide there. */
function useGlide(list: RefObject<HTMLElement | null>, order: string) {
  const before = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const places = new Map<string, number>();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const row of list.current?.querySelectorAll<HTMLElement>("[data-glide]") ?? []) {
      const top = row.offsetTop;
      const last = before.current.get(row.dataset.glide!);
      places.set(row.dataset.glide!, top);
      if (last === undefined || last === top || still) continue;
      // The row that travels furthest lies on top of the others.
      const zIndex = Math.abs(last - top) > row.offsetHeight ? 1 : 0;
      row.animate({ translate: [`0 ${last - top}px`, "0 0"], zIndex: [zIndex, zIndex] }, { duration: 400, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    }
    before.current = places;
  }, [list, order]);
}
