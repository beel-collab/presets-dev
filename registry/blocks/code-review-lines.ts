import { createHighlighter, type Token, type TokenKind } from "@/components/presets/code-block-highlight";
import { diffLines, diffWords, type WordPiece } from "@/components/presets/code-diff-lines";
import type { ReviewFile, ReviewPlace } from "@/components/presets/code-review-types";

export interface Row {
  key: string;
  kind: "same" | "added" | "removed";
  pieces: { text: string; kind: TokenKind; changed: boolean }[];
  /** The number people see. It moves when a suggestion adds lines above. */
  line: number;
  /** The numbers comments use. They count in the text as it was loaded, so they never move. */
  before?: number;
  after?: number;
}

/** A suggestion that is in the code: the lines it takes the place of, and the new text. */
export interface Edit {
  id: string;
  from: number;
  to: number;
  text: string;
}

const toLines = (text?: string) => (text ? text.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n") : []);

/** The lines after the edits. Each one knows which line it was before. */
function editLines(after: string | undefined, edits: Edit[]) {
  const now: { text: string; key: string; at: number }[] = [];
  const lines = toLines(after);
  for (let at = 1; at <= lines.length; at++) {
    const edit = edits.find(({ from }) => from === at);
    if (!edit) now.push({ text: lines[at - 1], key: `new ${at}`, at });
    else {
      const texts = edit.text === "" ? [] : edit.text.split("\n");
      texts.forEach((text, index) => now.push({ text, key: `${edit.id} ${index}`, at: Math.min(at + index, edit.to) }));
      at = edit.to;
    }
  }
  return now;
}

export function editText(after: string, edits: Edit[]) {
  const end = after.includes("\r\n") ? "\r\n" : "\n";
  return editLines(after, edits).map(({ text }) => text).join(end) + (after.endsWith("\n") ? end : "");
}

/** The code on these lines, as it was loaded. */
export const codeAt = (file: ReviewFile, { side, from, to }: Omit<ReviewPlace, "path">) => toLines(file[side]).slice(from - 1, to).join("\n");

export function readRows(file: Pick<ReviewFile, "path" | "before" | "after">, edits: Edit[] = []): Row[] {
  const old = toLines(file.before);
  const now = editLines(file.after, edits);
  const texts = [old.join("\n"), now.map(({ text }) => text).join("\n")];
  const lang = file.path.slice(file.path.lastIndexOf(".") + 1);
  const [oldTokens, nowTokens] = texts.map((text) => createHighlighter()(text, lang).map(({ tokens }) => tokens));

  return diffLines(texts[0], texts[1]).flatMap((part): Row[] => {
    if (part.kind === "same") {
      return part.lines.map((_, index) => {
        const [x, y] = [part.before + index, part.after + index];
        return { key: now[y].key, kind: "same", pieces: toPieces(nowTokens[y]), line: y + 1, before: x + 1, after: now[y].at };
      });
    }
    // The first removed line belongs to the first added line, and so on.
    const words = part.removed.length > 200 ? [] : part.removed.map((line, index) => (part.added[index] === undefined ? undefined : diffWords(line, part.added[index])));
    return [
      ...part.removed.map((_, index): Row => {
        const x = part.before + index;
        return { key: `old ${x + 1}`, kind: "removed", pieces: toPieces(oldTokens[x], words[index]?.before), line: x + 1, before: x + 1 };
      }),
      ...part.added.map((_, index): Row => {
        const y = part.after + index;
        return { key: now[y].key, kind: "added", pieces: toPieces(nowTokens[y], words[index]?.after), line: y + 1, after: now[y].at };
      }),
    ];
  });
}

/** Cuts the tokens where a changed word starts or ends. */
function toPieces(tokens: Token[] = [], words?: WordPiece[]): Row["pieces"] {
  if (!words) return tokens.map((token) => ({ ...token, changed: false }));
  let end = 0;
  const ends = words.map(({ text }) => (end += text.length));
  let at = 0;
  return tokens.flatMap(({ kind, text }) => {
    const pieces: Row["pieces"] = [];
    for (let rest = text; rest; ) {
      const word = ends.findIndex((end) => end > at);
      const part = word < 0 ? rest : rest.slice(0, ends[word] - at);
      pieces.push({ kind, text: part, changed: words[word]?.changed ?? false });
      rest = rest.slice(part.length);
      at += part.length;
    }
    return pieces;
  });
}

/** The number of a row on one side. Rows that are only on the other side take the nearest one above. */
export function numberNear(rows: Row[], index: number, side: ReviewPlace["side"]) {
  for (let at = index; at >= 0; at--) if (rows[at][side] !== undefined) return rows[at][side];
  return rows.find((row) => row[side] !== undefined)?.[side];
}

/** The row a thread sits under. */
export function rowOf(rows: Row[], { side, to }: Pick<ReviewPlace, "side" | "to">) {
  let found = rows[0];
  for (const row of rows) if ((row[side] ?? Infinity) <= to) found = row;
  return found?.key;
}

export const isIn = (row: Row, { side, from, to }: Omit<ReviewPlace, "path">) => {
  const number = row[side];
  return number !== undefined && number >= from && number <= to;
};

/** Lines that stay in view around a change and around a thread. */
const around = 3;

/** Puts long parts where nothing happens in groups. `keep` says which rows stay in view with the lines around them, `stay` which ones stay alone. */
export function foldRows(rows: Row[], keep: (row: Row) => boolean, stay: (row: Row) => boolean): (Row | Row[])[] {
  const shown = new Uint8Array(rows.length);
  rows.forEach((row, index) => {
    if (row.kind !== "same" || keep(row)) shown.fill(1, Math.max(index - around, 0), index + around + 1);
    else if (stay(row)) shown[index] = 1;
  });
  const result: (Row | Row[])[] = [];
  for (let at = 0; at < rows.length; ) {
    let end = at;
    while (end < rows.length && !shown[end]) end++;
    // Folding two or three lines would save nothing.
    if (end - at > 3) result.push(rows.slice(at, end));
    else result.push(...rows.slice(at, end));
    if (end < rows.length) result.push(rows[end]);
    at = end + 1;
  }
  return result;
}
