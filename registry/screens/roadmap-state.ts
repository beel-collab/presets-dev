"use client";

import { createContext, useEffect, useReducer, useRef, useState } from "react";
import type { Plan } from "@/components/presets/roadmap-plan";
import { toast } from "@/components/presets/toast";

/** What all parts of the page need to know: the day of today as a number, and who can lead a plan. */
export const RoadmapContext = createContext<{ now: number; people: string[] }>({ now: 0, people: [] });

/** No `before` means the plan was added, no `after` means it was deleted. */
interface Change {
  id: string;
  /** Its place in the list. */
  at: number;
  before?: Plan;
  after?: Plan;
}

/** One step people can undo. It can change many plans, since moving one pushes others. */
export interface Step {
  /** What happened, such as "Moved Permit and 2 others". */
  text: string;
  /** Steps in a row with the same key become one, such as the letters of a name. */
  key?: string;
  changes: Change[];
}

interface State {
  plans: Plan[];
  past: Step[];
  future: Step[];
}
type Action = { type: "do" | "undo" | "redo"; step: Step };

/** Only touches the plans of the step, so everything that happened to others stays. */
function put(plans: Plan[], { changes }: Step, way: "before" | "after") {
  const all = plans.flatMap((plan) => {
    const change = changes.find(({ id }) => id === plan.id);
    return change ? (change[way] ?? []) : plan;
  });
  for (const { id, at, [way]: plan } of changes) if (plan && !plans.some((one) => one.id === id)) all.splice(at, 0, plan);
  return all;
}

function reduce({ plans, past, future }: State, { type, step }: Action): State {
  if (type === "undo") {
    if (!past.includes(step)) return { plans, past, future };
    return { plans: put(plans, step, "before"), past: past.filter((one) => one !== step), future: [...future, step] };
  }
  if (type === "redo") return { plans: put(plans, step, "after"), past: [...past, step], future: future.filter((one) => one !== step) };
  const last = past.at(-1);
  const isSame = step.key !== undefined && last?.key === step.key && future.length === 0;
  const merged = isSame ? { ...step, changes: step.changes.map((change) => ({ ...change, before: last.changes.find(({ id }) => id === change.id)?.before })) } : step;
  return { plans: put(plans, step, "after"), past: [...(isSame ? past.slice(0, -1) : past), merged].slice(-100), future: [] };
}

export type SavePlan = (id: string, plan?: Plan) => Promise<void>;

/** The plans, with undo. What people see never waits for the server, and a late answer never changes it. */
export function usePlans(first: Plan[], save: SavePlan) {
  const [state, dispatch] = useReducer(reduce, { plans: first, past: [], future: [] });
  const [unsaved, setUnsaved] = useState<string[]>([]);
  const latest = useRef({ plans: state.plans, save });
  const timers = useRef(new Map<string, number>());
  const busy = useRef(new Set<string>());
  const failed = useRef(new Set<string>());
  const isTold = useRef(false);

  useEffect(() => {
    latest.current = { plans: state.plans, save };
  });

  /** Waits a moment, so typing a name is one call and not twenty. */
  function send(id: string) {
    clearTimeout(timers.current.get(id));
    timers.current.set(id, window.setTimeout(() => sendNow(id), 400));
  }

  /** One move can change many plans, so there is one message for all of them. */
  function warn() {
    if (isTold.current) return;
    isTold.current = true;
    toast("Some changes are not saved", {
      description: "They stay on this page. Check your connection.",
      type: "error",
      action: {
        label: "Try again",
        onClick: () => {
          isTold.current = false;
          failed.current.forEach(send);
        },
      },
    });
  }

  async function sendNow(id: string) {
    // One call at a time for each plan. So the newest version is always the last one to arrive.
    if (busy.current.has(id)) return send(id);
    timers.current.delete(id);
    busy.current.add(id);
    const plan = latest.current.plans.find((one) => one.id === id);
    try {
      await latest.current.save(id, plan);
      failed.current.delete(id);
      setUnsaved([...failed.current]);
      // Everything is saved again, so the next problem gets its own message.
      if (failed.current.size === 0) isTold.current = false;
    } catch {
      // A newer version is on its way already.
      if (!timers.current.has(id)) {
        failed.current.add(id);
        setUnsaved([...failed.current]);
        warn();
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
        const { plans, save } = latest.current;
        void (async () => save(id, plans.find((one) => one.id === id)))().catch(() => {});
      }
      waiting.clear();
    };
  }, []);

  function run(type: Action["type"], step: Step) {
    dispatch({ type, step });
    for (const { id } of step.changes) send(id);
  }

  return {
    plans: state.plans,
    unsaved,
    past: state.past.at(-1),
    future: state.future.at(-1),
    /** Takes all plans as they should be now, and finds what is different. */
    apply(text: string, next: Plan[], key?: string) {
      const { plans } = state;
      const changes: Change[] = [];
      next.forEach((after, at) => {
        const before = plans.find(({ id }) => id === after.id);
        if (before !== after) changes.push({ id: after.id, at, before, after });
      });
      plans.forEach((before, at) => {
        if (!next.some(({ id }) => id === before.id)) changes.push({ id: before.id, at, before });
      });
      const step: Step = { text, key, changes };
      if (changes.length) run("do", step);
      return step;
    },
    undo: (step: Step) => run("undo", step),
    redo: (step: Step) => run("redo", step),
  };
}
