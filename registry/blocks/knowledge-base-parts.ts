export type SourceKind = "file" | "page" | "note";

/** One thing the assistant answers from. */
export interface KnowledgeSource {
  id: string;
  kind: SourceKind;
  name: string;
  /** The address of a page. */
  url?: string;
  /** The size of a file, in bytes. */
  size?: number;
  /** The words of a note. */
  text?: string;
  /** "outdated" means it changed after it was read, and the assistant still uses the old text. */
  state: "reading" | "ready" | "outdated" | "failed";
  /** Why it failed, or why it is out of date. */
  problem?: string;
  /** What people can give you, so it works the next time. */
  needs?: "password";
  /** How many pieces of text it was cut into. 0 when it was never read. */
  passages: number;
  /** The day it was read, such as "2026-12-18". Without it, it was read just now. */
  readAt?: string;
}

/** One piece of text that fits a question. */
export interface Passage {
  id: string;
  /** The id of its source. */
  source: string;
  text: string;
  /** Where it stands, such as "Page 3". */
  place?: string;
}

export interface ReadOptions {
  /** Only for a file that people chose just now. */
  file?: File;
  password?: string;
  /** Stops when people cancel. Give it to fetch. */
  signal: AbortSignal;
  /** Call it with how much is read, from 0 to 1. */
  onProgress: (share: number) => void;
}

export interface KnowledgeServer {
  /** Reads a new source, or an old one again. Throw a ReadError to say why it did not work. */
  read: (source: KnowledgeSource, options: ReadOptions) => Promise<{ passages: number; name?: string }>;
  /** Stops using a source. Keep it for a while, because people can undo. */
  remove: (source: KnowledgeSource) => Promise<unknown>;
  restore: (source: KnowledgeSource) => Promise<unknown>;
  /** The passages the assistant would read before it answers, the best one first. */
  search: (question: string, signal: AbortSignal) => Promise<Passage[]>;
}

export class ReadError extends Error {
  needs?: "password";
  constructor(message: string, needs?: "password") {
    super(message);
    this.needs = needs;
  }
}

const small = new Set("a about am an and any are at be by can could did do does for from get has have how i if in is it me my need of on or our should that the there they this to us was we what when where which who why will with would you your".split(" "));
const wordPattern = /[\p{L}\p{N}]+/gu;

/** "Costs" and "cost" count as the same word. */
export const rootOf = (word: string) => {
  const low = word.toLowerCase();
  return low.length < 4 ? low : low.replace(/(ing|ed|es|s|e)$/, "");
};

/** The words of a question that say what it is about. */
export const wordsOf = (question: string) => new Set((question.match(wordPattern) ?? []).filter((word) => !small.has(word.toLowerCase())).map(rootOf));

/** Cuts a text into pieces, and says which of them are words of the question. */
export function markWords(text: string, question: string) {
  const words = wordsOf(question);
  return text
    .split(/([\p{L}\p{N}]+)/u)
    .filter(Boolean)
    .map((part) => ({ part, isMarked: words.has(rootOf(part)) }));
}

const address = /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(:\d+)?([/?#]\S*)?$/i;

/** The addresses in a text, or none when it is something else, such as a note. */
export function readAddresses(text: string) {
  const lines = text.split(/\s*\n\s*|\s+(?=https?:\/\/)/).filter(Boolean);
  return lines.length > 0 && lines.every((line) => address.test(line)) ? [...new Set(lines.map((line) => (/^https?:/i.test(line) ? line : `https://${line}`)))] : [];
}

export const shortAddress = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");

/** The first line of a note is its name. */
export function nameOfNote(text: string) {
  const [line] = text.trim().split("\n");
  return line.length > 60 ? `${line.slice(0, 60).replace(/\s+\S*$/, "")}…` : line;
}

/** Lets only some tasks run at the same time, so 50 new files do not start at once. */
export function createLine(places: number) {
  const waiting: (() => void)[] = [];
  let free = places;
  return async function run<Result>(task: () => Promise<Result>) {
    if (free > 0) free--;
    else await new Promise<void>((resolve) => waiting.push(resolve));
    try {
      return await task();
    } finally {
      const next = waiting.shift();
      if (next) next();
      else free++;
    }
  };
}
