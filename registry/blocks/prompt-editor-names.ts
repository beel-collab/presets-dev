export interface PromptVersion {
  number: number;
  text: string;
  by: string;
  /** The day it went live, such as "2026-12-18". */
  date: string;
  /** What changed, in a few words. */
  note?: string;
}

export interface PromptRequest {
  /** The whole prompt, with the values filled in. */
  prompt: string;
  /** The prompt with its {{names}}, and the values on their own. */
  text: string;
  values: Record<string, string>;
  signal: AbortSignal;
}

/** Gives the answer of the model, piece by piece. Throw an error when it fails. */
export type RunPrompt = (request: PromptRequest) => AsyncIterable<string>;

/** Saves a text as the next version, and makes your product use it. Gives back the saved version. */
export type PublishPrompt = (next: { number: number; text: string; note: string }) => Promise<PromptVersion>;

export interface PromptPiece {
  /** A broken one starts like a variable, but its name does not work. It goes to the model as it is. */
  kind: "text" | "variable" | "broken";
  text: string;
  /** Where it starts in the prompt. */
  at: number;
  name?: string;
  /** What a broken one should look like. */
  fix?: string;
}

const goodName = /^[\p{L}_][\p{L}\p{N}_]*$/u;

/** Cuts a prompt into plain text and variables such as {{guest_name}}. */
export function splitPrompt(text: string): PromptPiece[] {
  const pieces: PromptPiece[] = [];
  let end = 0;
  for (const match of text.matchAll(/\{\{([^{}\n]*)\}\}|\{\{[ \t]*[\p{L}\p{N}_-]*/gu)) {
    if (match.index > end) pieces.push({ kind: "text", text: text.slice(end, match.index), at: end });
    const [whole, inner = whole.slice(2)] = match;
    const name = inner.trim();
    const isWhole = whole.endsWith("}}");
    if (isWhole && goodName.test(name)) pieces.push({ kind: "variable", text: whole, at: match.index, name });
    else pieces.push({ kind: "broken", text: whole, at: match.index, fix: toName(name) && `{{${toName(name)}}}` });
    end = match.index + whole.length;
  }
  if (end < text.length) pieces.push({ kind: "text", text: text.slice(end), at: end });
  return pieces;
}

function toName(text: string) {
  const name = text.replace(/[^\p{L}\p{N}_]+/gu, "_").replace(/^_+|_+$/g, "");
  return /^\p{N}/u.test(name) ? `_${name}` : name;
}

/** The names of the variables in a prompt, each one once, in the order of the text. */
export const namesIn = (text: string) => [...new Set(splitPrompt(text).flatMap(({ name }) => name ?? []))];

/** The prompt as the model gets it. */
export const fillPrompt = (text: string, values: Record<string, string>) =>
  splitPrompt(text)
    .map((piece) => (piece.name === undefined ? piece.text : (values[piece.name] ?? "")))
    .join("");

export interface PromptValue {
  name: string;
  value: string;
}

/**
 * Keeps the values in step with the names in the text. A name that people type over takes its value along,
 * and a name that is gone keeps its value, so it is there again after undo.
 */
export function followNames(fields: PromptValue[], before: string, after: string, /** Names that older versions still use. */ kept: string[]): PromptValue[] {
  const [old, now] = [namesIn(before), namesIn(after)];
  const gone = old.filter((name) => !now.includes(name));
  const fresh = now.filter((name) => !fields.some((field) => field.name === name));
  if (fresh.length === 0) return fields;
  const renamed = gone.length === 1 && fresh.length === 1 ? fields.find(({ name }) => name === gone[0]) : undefined;
  if (renamed && !kept.includes(renamed.name)) return fields.map((field) => (field === renamed ? { ...field, name: fresh[0] } : field));
  return [...fields, ...fresh.map((name) => ({ name, value: renamed?.value ?? "" }))];
}

// Each variable has its own color, the same in the text and at its field.
const tints = [
  "bg-blue-soft text-blue-ink",
  "bg-purple-soft text-purple-ink",
  "bg-orange-soft text-orange-ink",
  "bg-teal-soft text-teal-ink",
  "bg-pink-soft text-pink-ink",
  "bg-green-soft text-green-ink",
];

export const tintOf = (name: string, fields: PromptValue[]) =>
  tints[Math.max(fields.findIndex((field) => field.name === name), 0) % tints.length];
