"use client";

import { createContext, useEffect, useRef, useState } from "react";
import { toast } from "@/components/presets/toast";

export interface Milestone {
  id: string;
  name: string;
  /** "YYYY-MM-DD" */
  due: string;
  done: boolean;
}

export interface Update {
  id: string;
  person: string;
  /** "YYYY-MM-DD" */
  date: string;
  text: string;
}

export interface Project {
  id: string;
  name: string;
  client: string;
  lead: string;
  /** Someone decided to stop for a while. Everything else about its state comes from the milestones. */
  isPaused?: boolean;
  /** In order of their dates. The project ends with the last one. */
  milestones: Milestone[];
  /** Newest first. */
  updates: Update[];
}

/** What all parts of the page need to know. */
export const ProjectBoardContext = createContext<{ today: string; me: string; leads: string[] }>({ today: "", me: "", leads: [] });

export type Health = "late" | "risk" | "ok" | "paused" | "done";
/** In the order people should look at them. */
export const healths = [
  { id: "late", name: "Late", tint: "bg-red-soft text-red-ink", badge: "destructive" },
  { id: "risk", name: "At risk", tint: "bg-orange-soft text-orange-ink", badge: "orange" },
  { id: "ok", name: "On track", tint: "bg-green-soft text-green-ink", badge: "green" },
  { id: "paused", name: "Paused", tint: "bg-secondary text-muted-foreground", badge: "secondary" },
  { id: "done", name: "Done", tint: "bg-blue-soft text-blue-ink", badge: "blue" },
] as const satisfies { id: Health; name: string; tint: string; badge: string }[];
export const lookOf = (health: Health) => healths.find(({ id }) => id === health)!;

const day = 86_400_000;
export const daysUntil = (date: string, today: string) => Math.round((Date.parse(date) - Date.parse(today)) / day);
const short = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const long = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const month = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
export const writeDate = (date: string, today: string) => (date.slice(0, 4) === today.slice(0, 4) ? short : long).format(new Date(date));

export const endOf = ({ milestones }: Project) => milestones.at(-1)?.due;
export const nextOf = ({ milestones }: Project) => milestones.find(({ done }) => !done);
/** What should be done by now, and is not. */
export const missedOf = ({ milestones }: Project, today: string) => milestones.filter(({ done, due }) => !done && due < today);

/** Nobody has to report it: the milestones say how a project is doing. */
export function healthOf(project: Project, today: string): Health {
  const end = endOf(project);
  if (project.milestones.length > 0 && !nextOf(project)) return "done";
  if (project.isPaused) return "paused";
  if (end && end < today) return "late";
  return missedOf(project, today).length ? "risk" : "ok";
}

/** "in 5 weeks", "3 days late" */
export function writeDistance(date: string, today: string) {
  const days = daysUntil(date, today);
  if (days === 0) return "today";
  if (days < 0) return days === -1 ? "1 day late" : `${-days} days late`;
  if (days < 14) return days === 1 ? "tomorrow" : `in ${days} days`;
  return days < 70 ? `in ${Math.round(days / 7)} weeks` : `in ${Math.round(days / 30)} months`;
}

export const groupings = [
  { value: "health", label: "State" },
  { value: "lead", label: "Lead" },
  { value: "month", label: "Month it ends" },
  { value: "none", label: "Nothing" },
] as const;
export const orders = [
  { value: "end", label: "End date" },
  { value: "behind", label: "Most behind" },
  { value: "name", label: "Name" },
] as const;
export type Grouping = (typeof groupings)[number]["value"];
export type Order = (typeof orders)[number]["value"];

export interface Group {
  id: string;
  name: string;
  health?: Health;
  projects: Project[];
}

const byEnd = (a: Project, b: Project) => (endOf(a) ?? "9").localeCompare(endOf(b) ?? "9") || a.name.localeCompare(b.name);
const compare: Record<Order, (a: Project, b: Project, today: string) => number> = {
  end: byEnd,
  // A finished or paused project is not behind.
  behind: (a, b, today) => behind(b, today) - behind(a, today) || byEnd(a, b),
  name: (a, b) => a.name.localeCompare(b.name),
};
/** How many days the oldest open milestone is late. */
function behind(project: Project, today: string) {
  const [first] = missedOf(project, today);
  return first && !project.isPaused ? -daysUntil(first.due, today) : 0;
}

export function arrange(projects: Project[], grouping: Grouping, order: Order, today: string, leads: string[]): Group[] {
  const sorted = [...projects].sort((a, b) => compare[order](a, b, today));
  if (grouping === "none") return [{ id: "all", name: "All projects", projects: sorted }];
  if (grouping === "health") return fill(healths.map(({ id, name }) => ({ id, name, health: id })), ({ id }, project) => healthOf(project, today) === id);
  // Someone who left the team can still lead a project.
  if (grouping === "lead") return fill([...new Set([...leads, ...sorted.map(({ lead }) => lead)])].map((name) => ({ id: name, name })), ({ id }, { lead }) => lead === id);
  const months = [...new Set(projects.map((project) => endOf(project)?.slice(0, 7) ?? ""))].sort((a, b) => (a || "9").localeCompare(b || "9"));
  return fill(months.map((id) => ({ id, name: id ? month.format(new Date(id)) : "No end yet" })), ({ id }, project) => (endOf(project)?.slice(0, 7) ?? "") === id);

  function fill(groups: Omit<Group, "projects">[], belongs: (group: Omit<Group, "projects">, project: Project) => boolean) {
    return groups.map((group) => ({ ...group, projects: sorted.filter((project) => belongs(group, project)) })).filter((group) => group.projects.length > 0);
  }
}

export type SaveProject = (id: string, project?: Project) => Promise<void>;

/** The projects. What people see never waits for the server, and a late answer never changes it. */
export function useProjects(first: Project[], save: SaveProject) {
  const [projects, setProjects] = useState(first);
  const [unsaved, setUnsaved] = useState<string[]>([]);
  const latest = useRef({ projects, save });
  const timers = useRef(new Map<string, number>());
  const busy = useRef(new Set<string>());

  useEffect(() => {
    latest.current = { projects, save };
  });

  /** Waits a moment, so typing a name is one call and not twenty. */
  function send(id: string) {
    clearTimeout(timers.current.get(id));
    timers.current.set(id, window.setTimeout(() => sendNow(id), 400));
  }

  async function sendNow(id: string) {
    // One call at a time for each project. So the newest version is always the last one to arrive.
    if (busy.current.has(id)) return send(id);
    timers.current.delete(id);
    busy.current.add(id);
    const project = latest.current.projects.find((one) => one.id === id);
    try {
      await latest.current.save(id, project);
      setUnsaved((all) => all.filter((one) => one !== id));
    } catch {
      // A newer version is on its way already.
      if (!timers.current.has(id)) {
        setUnsaved((all) => (all.includes(id) ? all : [...all, id]));
        toast(project ? `“${project.name}” is not saved` : "The project is not deleted yet", {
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
        const { projects, save } = latest.current;
        void (async () => save(id, projects.find((one) => one.id === id)))().catch(() => {});
      }
      waiting.clear();
    };
  }, []);

  return {
    projects,
    unsaved,
    change(id: string, part: Partial<Project>) {
      setProjects((all) => all.map((one) => (one.id === id ? { ...one, ...part } : one)));
      send(id);
    },
    add(project: Project) {
      setProjects((all) => (all.some((one) => one.id === project.id) ? all : [...all, project]));
      send(project.id);
    },
    remove(id: string) {
      setProjects((all) => all.filter((one) => one.id !== id));
      send(id);
    },
  };
}
