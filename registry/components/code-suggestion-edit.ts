import type { CodeLine, TokenKind } from "@/components/presets/code-block-highlight";

/** Trades the text between two places in the code for a new text. With the same place twice it only adds. */
export interface CodeEdit {
  from: number;
  to: number;
  text: string;
  /** Why it is better, in a short sentence. */
  note?: string;
}

/** The next word of a suggestion with the space before it, and what is left after taking it. */
export function splitWord({ from, to, text, note }: CodeEdit): { word: CodeEdit; rest?: CodeEdit } {
  const word = text.match(/^\s*(?:[\p{L}\p{N}_$]+|[^\p{L}\p{N}_$\s]+)/u)?.[0] ?? text;
  const rest = text.slice(word.length);
  const next = from + word.length;
  return { word: { from, to, text: word }, rest: rest ? { from: next, to: next, text: rest, note } : undefined };
}

/** In the order of the code. Two changes of the same place do not go together, so the first one stays. */
export function inOrder(edits: CodeEdit[]): CodeEdit[] {
  const kept: CodeEdit[] = [];
  for (const edit of [...edits].sort((a, b) => a.from - b.from)) {
    const last = kept.at(-1);
    if (!last || edit.from > last.to || (edit.from === last.to && last.from < last.to && edit.from < edit.to)) kept.push(edit);
  }
  return kept;
}

/** Where the other changes are after the code was written somewhere. The ones that were written over go away. */
export function moveAlong(edits: CodeEdit[], before: string, now: string): CodeEdit[] {
  let start = 0;
  while (start < before.length && start < now.length && before[start] === now[start]) start += 1;
  let end = before.length;
  const moved = now.length - before.length;
  while (end > start && end + moved > start && before[end - 1] === now[end + moved - 1]) end -= 1;
  return edits.flatMap((edit) => {
    if (edit.to < start || (edit.to === start && edit.from < edit.to)) return edit;
    return edit.from > end || (edit.from === end && start < end) ? { ...edit, from: edit.from + moved, to: edit.to + moved } : [];
  });
}

/** All changes as a single one, so one undo takes all of them back. */
export function asOne(edits: CodeEdit[], code: string): { edit: CodeEdit; places: { from: number; to: number }[] } {
  const from = edits[0].from;
  let at = from;
  let text = "";
  const places = edits.map((edit) => {
    text += code.slice(at, edit.from) + edit.text;
    at = edit.to;
    return { from: from + text.length - edit.text.length, to: from + text.length };
  });
  return { edit: { from, to: at, text }, places };
}

/** When people type what was suggested, the rest of it stays. */
export function afterTyping({ from, to, text, note }: CodeEdit, before: string, now: string): CodeEdit | undefined {
  const count = now.length - before.length;
  if (from !== to || count <= 0 || count >= text.length) return;
  if (now !== before.slice(0, from) + text.slice(0, count) + before.slice(from)) return;
  return { from: from + count, to: from + count, text: text.slice(count), note };
}

export interface Run {
  text: string;
  kind: TokenKind;
  mark?: "old" | "new";
  /** Which change it belongs to. */
  change?: number;
}
export interface CodeRow {
  /** New lines have none yet. */
  number?: number;
  runs: Run[];
}

/** The lines on the screen: the code, with the suggestions where they would go. */
export function toRows(code: string, lines: CodeLine[], edits: CodeEdit[] = []): CodeRow[] {
  const rows: CodeRow[] = [];
  const push = (run: Run) => run.text && rows[rows.length - 1].runs.push(run);
  let at = 0;
  let waiting = 0;

  function insert({ from, to, text }: CodeEdit) {
    const change = waiting++;
    if (!text) return;
    // Whole lines stand below the ones they replace. Anything smaller stands behind its old words.
    const whole = from < to && (from === 0 || code[from - 1] === "\n") && (to === code.length || code[to] === "\n");
    text.split("\n").forEach((part, index) => {
      if (index > 0 || whole) rows.push({ runs: [] });
      push({ text: part, kind: "plain", mark: "new", change });
    });
  }

  code.split("\n").forEach((line, index) => {
    rows.push({ number: index + 1, runs: [] });
    const known = lines[index];
    for (const { kind, text } of known?.text === line ? known.tokens : [{ kind: "plain" as const, text: line }]) {
      const end = at + text.length;
      const cuts = edits.flatMap(({ from, to }) => [from, to]).filter((cut) => cut > at && cut < end);
      for (const cut of [...cuts, end]) {
        if (cut === at) continue;
        if (at === edits[waiting]?.to) insert(edits[waiting]);
        const change = edits.findIndex(({ from, to }) => at >= from && cut <= to);
        push({ text: code.slice(at, cut), kind, ...(change >= 0 && { mark: "old" as const, change }) });
        at = cut;
      }
    }
    if (at === edits[waiting]?.to) insert(edits[waiting]);
    at += 1;
  });
  return rows;
}

/** From a place in the shown lines to the place in the code. New text is not in the code yet, so it does not count. */
export function toPlace(rows: CodeRow[], shown: number): number {
  let place = 0;
  let left = shown;
  for (const [index, { number, runs }] of rows.entries()) {
    if (index > 0) {
      if (left === 0) return place;
      left -= 1;
      if (number !== undefined) place += 1;
    }
    for (const { text, mark } of runs) {
      const step = Math.min(left, text.length);
      left -= step;
      if (mark !== "new") place += step;
      if (left === 0 && step < text.length) return place;
    }
  }
  return place;
}
