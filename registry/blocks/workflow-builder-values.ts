import type { ReactNode } from "react";
import type { AgentState } from "@/components/presets/agent-state";
import { type Mention, type MentionValue, splitMentions } from "@/components/presets/mention-input-value";

export interface WorkflowField {
  id: string;
  label: string;
  /** long: many lines. choice: one of options. result: something an earlier step gave. By default one line of text. */
  type?: "text" | "long" | "choice" | "result";
  /** For choice: what is saved, and the words for it. */
  options?: Record<string, string>;
  placeholder?: string;
  /** People may leave it empty. */
  optional?: boolean;
  /** Part of the short line on the closed step. Without any, it is the first field. */
  short?: boolean;
}

/** One kind of step people can add, such as "Ask AI". */
export interface WorkflowKind {
  id: string;
  name: string;
  /** What it does, in a few words. */
  about: string;
  icon: ReactNode;
  tint?: "blue" | "purple" | "yellow" | "green" | "orange" | "pink" | "teal";
  /** It starts the workflow, so it only stands at the top. */
  starts?: boolean;
  fields: WorkflowField[];
  /** What later steps can use. */
  gives?: { id: string; name: string }[];
}

export interface WorkflowStep {
  id: string;
  /** The id of its kind. */
  kind: string;
  /** What people filled in, by the id of the field. {{step.give}} stands for what an earlier step gave. */
  values: Record<string, string>;
}

/** What happened in one step. */
export interface WorkflowResult {
  /** The id of the step. */
  step: string;
  /** skipped: the workflow ended here on purpose, such as when a condition did not fit. */
  state: Extract<AgentState, "running" | "done" | "failed" | "skipped">;
  seconds?: number;
  /** One or two sentences: what it did, or why it failed and what helps. */
  text?: string;
  /** What it gave, by the id in gives. */
  gives?: Record<string, string>;
}

export interface WorkflowRun {
  id: string;
  /** When it was, in words, such as "Today, 9:41 AM". */
  label: string;
  results: WorkflowResult[];
}

/** Something a step gives, with a name that is there only once. */
export interface Source {
  /** As it stands between the braces. */
  id: string;
  name: string;
  from: string;
  /** The place of its step. */
  at: number;
}

export function getSources(steps: WorkflowStep[], kinds: WorkflowKind[]): Source[] {
  const all = steps.flatMap((step, at) => {
    const kind = kinds.find(({ id }) => id === step.kind);
    return (kind?.gives ?? []).map(({ id, name }) => ({ id: `${step.id}.${id}`, name, from: `Step ${at + 1}, ${kind!.name}`, at }));
  });
  return all.map((one) => (all.filter(({ name }) => name === one.name).length > 1 ? { ...one, name: `${one.name} (step ${one.at + 1})` } : one));
}

/** The saved text as people see it: every {{step.give}} is a name. */
export function toMentions(saved: string, sources: Source[]): MentionValue {
  let text = "";
  const mentions: Mention[] = [];
  for (const [index, part] of saved.split(/\{\{([^{}]+)\}\}/).entries()) {
    if (index % 2) {
      const id = part.trim();
      const name = sources.find((one) => one.id === id)?.name ?? "something that is gone";
      mentions.push({ sign: "@", id, name, start: text.length });
      text += `@${name}`;
    } else text += part;
  }
  return { text, mentions };
}

export const toSaved = (value: MentionValue) =>
  splitMentions(value)
    .map((part) => (typeof part === "string" ? part : `{{${part.id}}}`))
    .join("");

/** The short line on a closed step. */
export function getShort(step: WorkflowStep, kind: WorkflowKind) {
  const fields = kind.fields.some(({ short }) => short) ? kind.fields.filter(({ short }) => short) : kind.fields.slice(0, 1);
  return fields
    .map(({ id, options }) => (options?.[step.values[id]] ?? step.values[id] ?? "").trim())
    .filter(Boolean)
    .join(" ");
}

/** Why a step cannot run yet, or nothing when it can. */
export function findProblem(steps: WorkflowStep[], at: number, kinds: WorkflowKind[], sources = getSources(steps, kinds)) {
  const kind = kinds.find(({ id }) => id === steps[at].kind);
  if (!kind) return "This kind of step does not exist any more.";
  const empty = kind.fields.find(({ id, optional }) => !optional && !steps[at].values[id]?.trim());
  if (empty) return `“${empty.label}” is still empty.`;
  for (const [, id] of Object.values(steps[at].values).join(" ").matchAll(/\{\{([^{}]+)\}\}/g)) {
    const source = sources.find((one) => one.id === id.trim());
    if (!source) return "It uses something from a step that is gone.";
    if (source.at >= at) return `It uses “${source.name}”, but that comes later.`;
  }
}

/** Whether every step can run, with one that starts it at the top. Check it on your server too. */
export function isReady(steps: WorkflowStep[], kinds: WorkflowKind[]) {
  const sources = getSources(steps, kinds);
  return Boolean(kinds.find(({ id }) => id === steps[0]?.kind)?.starts) && steps.every((_, at) => !findProblem(steps, at, kinds, sources));
}

export const newId = () => `step-${Math.random().toString(36).slice(2, 10)}`;
