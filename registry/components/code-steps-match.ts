import type { CodeLine, TokenKind } from "@/components/presets/code-block-highlight";

/** A word or a sign. Spaces have no id, because nobody sees them move. */
export interface CodePiece {
  id?: number;
  text: string;
  kind: TokenKind;
}

/** The longest list of pairs that are the same in both lists and in the same order. */
function pairs<T>(a: T[], b: T[], same: (a: T, b: T) => boolean) {
  const best = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--) best[i][j] = same(a[i], b[j]) ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
  const found: [T, T][] = [];
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (same(a[i], b[j])) found.push([a[i++], b[j++]]);
    else if (best[i + 1][j] >= best[i][j + 1]) i++;
    else j++;
  }
  return found;
}

const isSame = (a: CodePiece, b: CodePiece) => a.text === b.text;
const textOf = (line: CodePiece[]) => line.map(({ text }) => text).join("").trim();
const seen = (line: CodePiece[]) => line.filter(({ text }) => text.trim());

/** Splits the lines into pieces. A piece that was already there before keeps its id. */
export function toPieces(lines: CodeLine[], before: CodePiece[][] = []): CodePiece[][] {
  const next = lines.map(({ tokens }) => tokens.flatMap(({ kind, text }) => (text.match(/\s+|[\w$]+|./gu) ?? []).map((part): CodePiece => ({ text: part, kind }))));
  const keep = (from: CodePiece[], to: CodePiece[]) => pairs(seen(from), seen(to), isSame).forEach(([a, b]) => (b.id = a.id));

  // First the lines that stayed as they were, then the lines that are mostly the same.
  const same = pairs(before.filter((line) => textOf(line)), next.filter((line) => textOf(line)), (a, b) => textOf(a) === textOf(b));
  same.forEach(([a, b]) => keep(a, b));
  const old = new Set(before.filter((line) => !same.some(([a]) => a === line)));
  const left = new Set(next.filter((line) => !same.some(([, b]) => b === line)));
  for (const line of left) {
    let match: CodePiece[] | undefined;
    let most = 0.5;
    for (const other of old) {
      const shared = pairs(seen(other), seen(line), isSame).reduce((sum, [{ text }]) => sum + text.length, 0);
      const score = (2 * shared) / (seen(other).concat(seen(line)).reduce((sum, { text }) => sum + text.length, 0) || 1);
      // A bracket alone is in every file. Following it to another place would only distract.
      if (score > most && shared > 3) [match, most] = [other, score];
    }
    if (!match) continue;
    keep(match, line);
    old.delete(match);
  }

  // Then the longer words that went to another line, such as a value that got a line of its own.
  const used = new Set(next.flat().map(({ id }) => id));
  const free = (list: CodePiece[][], isFree: (piece: CodePiece) => boolean) =>
    list.flatMap((line, at) => line.flatMap((piece) => (piece.text.length > 3 && isFree(piece) ? [{ piece, at }] : [])));
  pairs(
    free(before, ({ id }) => id !== undefined && !used.has(id)),
    free(next, ({ id, text }) => id === undefined && text.trim() !== ""),
    (a, b) => isSame(a.piece, b.piece) && Math.abs(a.at - b.at) < 5,
  ).forEach(([a, b]) => (b.piece.id = a.piece.id));

  // Counted from here, so the server and the browser give the same ids.
  let last = Math.max(0, ...before.flat().map(({ id }) => id ?? 0));
  for (const piece of next.flat()) if (piece.text.trim()) piece.id ??= ++last;
  return next;
}

/** The numbers of the lines that are not in the code before, starting at 0. A line that only moved in or out does not count. */
export function newLines(before: string, code: string) {
  const read = (text: string) => text.split(/\r?\n/).map((line, at) => ({ text: line.trim(), at }));
  const old = new Set(pairs(read(before), read(code), (a, b) => a.text === b.text).map(([, line]) => line.at));
  return read(code).flatMap(({ text, at }) => (text && !old.has(at) ? [at] : []));
}
