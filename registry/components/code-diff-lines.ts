/** Lines that are the same in both files, or a change. The numbers are the places in each file, starting at 0. */
export type DiffPart =
  | { kind: "same"; before: number; after: number; lines: string[] }
  | { kind: "change"; id: number; before: number; after: number; removed: string[]; added: string[] };

export interface WordPiece {
  text: string;
  changed: boolean;
}

/** More differences than this in one stretch, and it first splits on lines that appear once in both files. */
const maxEdits = 500;

/** For each item of `a`, the place of the same item in `b`, or -1. */
function match(a: string[], b: string[]) {
  const found = new Int32Array(a.length).fill(-1);

  function walk(aStart: number, aEnd: number, bStart: number, bEnd: number) {
    while (aStart < aEnd && bStart < bEnd && a[aStart] === b[bStart]) found[aStart++] = bStart++;
    while (aStart < aEnd && bStart < bEnd && a[aEnd - 1] === b[bEnd - 1]) found[--aEnd] = --bEnd;
    if (aStart === aEnd || bStart === bEnd || shortest(aStart, aEnd, bStart, bEnd)) return;
    let [aNext, bNext] = [aStart, bStart];
    const anchors = uniqueInBoth(aStart, aEnd, bStart, bEnd);
    if (anchors.length === 0) return;
    for (const [aAt, bAt] of anchors) {
      walk(aNext, aAt, bNext, bAt);
      found[aAt] = bAt;
      [aNext, bNext] = [aAt + 1, bAt + 1];
    }
    walk(aNext, aEnd, bNext, bEnd);
  }

  /** The shortest list of edits (Myers). Gives up when there are too many, because its cost grows with their square. */
  function shortest(aStart: number, aEnd: number, bStart: number, bEnd: number) {
    const [n, m] = [aEnd - aStart, bEnd - bStart];
    const limit = Math.min(n + m, maxEdits);
    const reach = new Int32Array(2 * limit + 3);
    const middle = limit + 1;
    const history: Int32Array[] = [];
    for (let edits = 0; edits <= limit; edits++) {
      history.push(reach.slice(middle - edits - 1, middle + edits + 2));
      for (let k = -edits; k <= edits; k += 2) {
        const down = k === -edits || (k !== edits && reach[middle + k - 1] < reach[middle + k + 1]);
        let x = down ? reach[middle + k + 1] : reach[middle + k - 1] + 1;
        while (x < n && x - k < m && a[aStart + x] === b[bStart + x - k]) x++;
        reach[middle + k] = x;
        if (x < n || x - k < m) continue;
        // Walk back from the end and write down the steps where both files agree.
        let y = x - k;
        for (let back = edits; back >= 0; back--) {
          const old = history[back];
          const at = x - y + back + 1;
          const from = x - y === -back || (x - y !== back && old[at - 1] < old[at + 1]) ? old[at + 1] : old[at - 1] + 1;
          const start = back === 0 ? 0 : from;
          while (x > start && y > 0) found[aStart + --x] = bStart + --y;
          if (back === 0) break;
          if (x - y === -back || (x - y !== back && old[at - 1] < old[at + 1])) y--;
          else x--;
        }
        return true;
      }
    }
    return false;
  }

  /** Pairs of items that appear once in each file, in the same order in both. */
  function uniqueInBoth(aStart: number, aEnd: number, bStart: number, bEnd: number) {
    const seen = new Map<string, { a: number; b: number }>();
    for (let index = aStart; index < aEnd; index++) seen.set(a[index], { a: seen.has(a[index]) ? -1 : index, b: -2 });
    for (let index = bStart; index < bEnd; index++) {
      const item = seen.get(b[index]);
      if (item) item.b = item.b === -2 ? index : -1;
    }
    const pairs = [...seen.values()].filter((item) => item.a >= 0 && item.b >= 0).sort((one, two) => one.a - two.a);
    // The longest run that also goes up in the second file.
    const ends: number[] = [];
    const previous = new Int32Array(pairs.length).fill(-1);
    pairs.forEach((pair, index) => {
      let [low, high] = [0, ends.length];
      while (low < high) {
        const half = (low + high) >> 1;
        if (pairs[ends[half]].b < pair.b) low = half + 1;
        else high = half;
      }
      if (low > 0) previous[index] = ends[low - 1];
      ends[low] = index;
    });
    const run: [number, number][] = [];
    for (let index = ends[ends.length - 1] ?? -1; index >= 0; index = previous[index]) run.push([pairs[index].a, pairs[index].b]);
    return run.reverse();
  }

  walk(0, a.length, 0, b.length);
  return found;
}

const toLines = (text: string) => (text === "" ? [] : text.split(/\r?\n/));

export function diffLines(before: string, after: string): DiffPart[] {
  const [a, b] = [toLines(before), toLines(after)];
  const found = match(a, b);
  const parts: DiffPart[] = [];
  let [x, y, id] = [0, 0, 0];
  while (x < a.length || y < b.length) {
    const start = { before: x, after: y };
    if (x < a.length && found[x] === y) {
      while (x < a.length && found[x] === y) [x, y] = [x + 1, y + 1];
      parts.push({ kind: "same", ...start, lines: a.slice(start.before, x) });
    } else {
      while (x < a.length && found[x] === -1) x++;
      y = x < a.length ? found[x] : b.length;
      parts.push({ kind: "change", id: id++, ...start, removed: a.slice(start.before, x), added: b.slice(start.after, y) });
    }
  }
  parts.forEach((part, index) => slide(part, parts[index - 1], parts[index + 1]));
  return parts;
}

/** "add }, blank, function {" reads better as "add blank, function {, }", so new blocks move down while the text stays the same. */
function slide(part: DiffPart, previous: DiffPart | undefined, next: DiffPart | undefined) {
  if (part.kind !== "change" || (part.removed.length && part.added.length)) return;
  if (previous?.kind !== "same" || next?.kind !== "same") return;
  const block = part.added.length ? part.added : part.removed;
  while (next.lines.length > 1 && block[0] === next.lines[0]) {
    previous.lines.push(block.shift()!);
    block.push(next.lines.shift()!);
    for (const item of [part, next]) [item.before, item.after] = [item.before + 1, item.after + 1];
  }
}

/** Marks the words that differ between two lines. Undefined when the lines have too little in common to compare. */
export function diffWords(before: string, after: string): { before: WordPiece[]; after: WordPiece[] } | undefined {
  if (before.length + after.length > 2000) return;
  const split = (line: string) => line.match(/[\p{L}\p{N}_]+|\s+|[^\p{L}\p{N}_\s]/gu) ?? [];
  const [a, b] = [split(before), split(after)];
  const found = match(a, b);
  const kept = a.reduce((sum, word, index) => sum + (found[index] >= 0 ? word.trim().length : 0), 0);
  const longest = Math.max(before.replace(/\s/g, "").length, after.replace(/\s/g, "").length);
  if (longest === 0 || kept / longest < 0.4) return;
  const inBoth = new Set(found);
  return {
    before: join(a, (index) => found[index] < 0),
    after: join(b, (index) => !inBoth.has(index)),
  };
}

function join(words: string[], isChanged: (index: number) => boolean) {
  const pieces: WordPiece[] = [];
  words.forEach((text, index) => {
    // A space between two changed words belongs to them.
    const changed = isChanged(index) || (!text.trim() && index > 0 && index < words.length - 1 && isChanged(index - 1) && isChanged(index + 1));
    const last = pieces[pieces.length - 1];
    if (last?.changed === changed) last.text += text;
    else pieces.push({ text, changed });
  });
  return pieces;
}

export type DiffAnswer = "accepted" | "rejected";

/** The file after the answers. Parts without an answer keep their old lines. */
export function applyAnswers(before: string, parts: DiffPart[], answers: Record<number, DiffAnswer>) {
  const lines = parts.flatMap((part) => (part.kind === "same" ? part.lines : answers[part.id] === "accepted" ? part.added : part.removed));
  return lines.join(before.includes("\r\n") ? "\r\n" : "\n");
}
