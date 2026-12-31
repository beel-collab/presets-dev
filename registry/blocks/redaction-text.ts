/** One private part of a text. */
export interface PrivatePart {
  /** Where it starts and ends in the text. */
  from: number;
  to: number;
  /** What it is, such as "Name". It is also what the AI reads instead: [Name 1]. */
  kind: string;
  /** False for a part that was found, but is sent as it is. */
  hidden?: boolean;
  /** People cannot show it. */
  always?: boolean;
}

/** The same words are one value, in however many places they are. */
export interface PrivateValue {
  words: string;
  /** What the AI reads instead, such as "Name 1". */
  label: string;
  kind: string;
  places: number;
  hidden: boolean;
  always: boolean;
}

export interface SafeText {
  /** The text with [Name 1] instead of the hidden words. */
  text: string;
  /** What is behind each of them, as { "[Name 1]": "the words" }. Keep it away from the AI. */
  originals: Record<string, string>;
}

const same = (words: string) => words.toLowerCase();

/** In order, and joined where they overlap. When one of the two is hidden, all of it is hidden. */
export function tidy(parts: PrivatePart[]): PrivatePart[] {
  const done: PrivatePart[] = [];
  for (const part of [...parts].sort((a, b) => a.from - b.from || b.to - a.to)) {
    const last = done.at(-1);
    if (part.to <= part.from) continue;
    if (last && part.from < last.to) {
      done[done.length - 1] = { ...last, to: Math.max(last.to, part.to), hidden: last.hidden !== false || part.hidden !== false, always: last.always || part.always };
    } else done.push(part);
  }
  return done;
}

export function valuesOf(text: string, parts: PrivatePart[]): Map<string, PrivateValue> {
  const values = new Map<string, PrivateValue>();
  const counts: Record<string, number> = {};
  for (const { from, to, kind, hidden = true, always = false } of parts) {
    const words = text.slice(from, to);
    const old = values.get(same(words));
    if (old) values.set(same(words), { ...old, places: old.places + 1, hidden: old.hidden || hidden || always, always: old.always || always });
    else {
      counts[kind] = (counts[kind] ?? 0) + 1;
      values.set(same(words), { words, kind, label: `${kind} ${counts[kind]}`, places: 1, hidden: hidden || always, always });
    }
  }
  return values;
}

export const valueAt = (values: Map<string, PrivateValue>, text: string, { from, to }: PrivatePart) => values.get(same(text.slice(from, to)))!;

export function placesOf(text: string, words: string): { from: number; to: number }[] {
  const plain = words.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (!plain) return [];
  const find = (pattern: string) => [...text.matchAll(new RegExp(pattern, "giu"))].map(({ index, 0: found }) => ({ from: index, to: index + found.length }));
  const whole = find(`(?<![\\p{L}\\p{N}])${plain}(?![\\p{L}\\p{N}])`);
  // Some languages have no spaces between words.
  return whole.length ? whole : find(plain);
}

/** What the AI gets. */
export function safeText(text: string, given: PrivatePart[]): SafeText {
  const parts = tidy(given);
  const values = valuesOf(text, parts);
  const originals: Record<string, string> = {};
  let safe = "";
  let at = 0;
  for (const part of parts) {
    const { hidden, label, words } = valueAt(values, text, part);
    if (!hidden) continue;
    safe += `${text.slice(at, part.from)}[${label}]`;
    originals[`[${label}]`] = words;
    at = part.to;
  }
  return { text: safe + text.slice(at), originals };
}

/** Puts the hidden words back into an answer of the AI. */
export const putBack = (answer: string, originals: Record<string, string>) => answer.replace(/\[[^[\]]+\]/g, (label) => (Object.hasOwn(originals, label) ? originals[label] : label));
