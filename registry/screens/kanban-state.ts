"use client";

import { createContext, useEffect, useReducer, useRef, useState } from "react";
import type { BadgeProps } from "@/components/presets/badge";
import { toast } from "@/components/presets/toast";

export interface Task {
  id: string;
  title: string;
  /** The id of the column it is in. */
  column: string;
  /** What kind of work it is. One of `areas`. */
  area: string;
  /** Who does it. */
  owner?: string;
  /** "YYYY-MM-DD" */
  due?: string;
  note?: string;
  steps?: { id: string; text: string; done: boolean }[];
  /** The address of a picture. */
  picture?: string;
}

export interface Column {
  id: string;
  name: string;
  /** The dot next to the name, such as "bg-primary". */
  color?: string;
  /** The most tasks that should be here at the same time. */
  limit?: number;
  /** Tasks in this column are finished. */
  done?: boolean;
}

// The columns and the kinds of work. Change them to yours.
export const areas = ["API", "Dashboard", "Design", "Docs", "Testing"];
/** What a new task gets when people do not filter by a kind. */
export const usualArea = "Dashboard";
/** The color of each kind of work. Others are gray. */
export const areaColors: Record<string, BadgeProps["variant"]> = { API: "purple", Dashboard: "blue", Design: "pink", Docs: "green", Testing: "orange" };
export const columns: Column[] = [
  { id: "todo", name: "To do", color: "bg-muted-foreground" },
  { id: "doing", name: "In progress", color: "bg-primary", limit: 4 },
  { id: "review", name: "Review", color: "bg-chart-2" },
  { id: "done", name: "Done", color: "bg-chart-4", done: true },
];

/** What all parts of the board need to know. */
export const KanbanContext = createContext<{ today: string; people: string[] }>({ today: "", people: [] });

/** A task and the one above it in its column. */
interface Place {
  task: Task;
  above?: string;
}

/** One step people can undo. No `before` means it was added, no `after` means it was deleted. */
export interface Change {
  id: string;
  before?: Place;
  after?: Place;
  /** What happened, such as "Moved “Cover” to Review". */
  text: string;
  /** Changes in a row with the same key are one step, such as the letters of a title. */
  key?: string;
}

interface State {
  tasks: Task[];
  past: Change[];
  future: Change[];
}

type Action = { type: "do"; change: Change } | { type: "undo"; change?: Change } | { type: "redo" };

export function aboveOf(tasks: Task[], id: string) {
  const task = tasks.find((one) => one.id === id);
  const own = tasks.filter((one) => one.column === task?.column);
  return own[own.findIndex((one) => one.id === id) - 1]?.id;
}

function put(tasks: Task[], id: string, place?: Place) {
  const rest = tasks.filter((one) => one.id !== id);
  if (!place) return rest;
  const { task, above } = place;
  // Without a task above, it goes to the top of its column.
  const at = above ? rest.findIndex((one) => one.id === above) + 1 : rest.findIndex((one) => one.column === task.column);
  rest.splice(at < 0 ? rest.length : at, 0, task);
  return rest;
}

function reduce(state: State, action: Action): State {
  const { tasks, past, future } = state;
  if (action.type === "do") {
    const { change } = action;
    const last = past.at(-1);
    const isSame = change.key !== undefined && last?.key === change.key && last.id === change.id && future.length === 0;
    const step = isSame ? { ...change, before: last.before } : change;
    return { tasks: put(tasks, change.id, change.after), past: [...(isSame ? past.slice(0, -1) : past), step].slice(-100), future: [] };
  }
  const change = action.type === "redo" ? future.at(-1) : (action.change ?? past.at(-1));
  if (!change) return state;
  if (action.type === "redo") return { tasks: put(tasks, change.id, change.after), past: [...past, change], future: future.slice(0, -1) };
  if (!past.includes(change)) return state;
  return { tasks: put(tasks, change.id, change.before), past: past.filter((one) => one !== change), future: [...future, change] };
}

export type SaveTask = (id: string, task?: Task, above?: string) => Promise<void>;

/** The tasks, with undo. What people see never waits for the server, and a late answer never changes it. */
export function useTasks(first: Task[], save: SaveTask) {
  const [state, dispatch] = useReducer(reduce, { tasks: first, past: [], future: [] });
  const [unsaved, setUnsaved] = useState<string[]>([]);
  const latest = useRef({ state, save });
  const timers = useRef(new Map<string, number>());
  const busy = useRef(new Set<string>());

  useEffect(() => {
    latest.current = { state, save };
  });

  /** Waits a moment, so typing a title is one call and not twenty. */
  function send(id: string) {
    clearTimeout(timers.current.get(id));
    timers.current.set(id, window.setTimeout(() => sendNow(id), 400));
  }

  async function sendNow(id: string) {
    // One call at a time for each task. So the newest version is always the last one to arrive.
    if (busy.current.has(id)) return send(id);
    timers.current.delete(id);
    busy.current.add(id);
    const { tasks } = latest.current.state;
    const task = tasks.find((one) => one.id === id);
    try {
      await latest.current.save(id, task, aboveOf(tasks, id));
      setUnsaved((all) => all.filter((one) => one !== id));
    } catch {
      // A newer version is on its way already.
      if (!timers.current.has(id)) {
        setUnsaved((all) => (all.includes(id) ? all : [...all, id]));
        toast(task ? `“${task.title}” is not saved` : "The task is not deleted yet", {
          description: "Your change stays on this page. Check your connection.",
          type: "error",
          action: { label: "Try again", onClick: () => send(id) },
        });
      }
    } finally {
      busy.current.delete(id);
    }
  }

  // Leaving the page sends what is still waiting.
  useEffect(() => {
    const waiting = timers.current;
    return () => {
      for (const [id, timer] of waiting) {
        clearTimeout(timer);
        const { state, save } = latest.current;
        void (async () => save(id, state.tasks.find((one) => one.id === id), aboveOf(state.tasks, id)))().catch(() => {});
      }
      waiting.clear();
    };
  }, []);

  return {
    tasks: state.tasks,
    unsaved,
    /** What undo and redo would do next. */
    past: state.past.at(-1),
    future: state.future.at(-1),
    change(change: Change) {
      dispatch({ type: "do", change });
      send(change.id);
    },
    undo(change: Change) {
      dispatch({ type: "undo", change });
      send(change.id);
    },
    redo(change: Change) {
      dispatch({ type: "redo" });
      send(change.id);
    },
  };
}
