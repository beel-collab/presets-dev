export interface ListItem {
  text: string;
  /** Only for task lists. */
  done?: boolean;
}

type Content =
  | { kind: "paragraph" | "quote"; text: string }
  | { kind: "heading"; level: number; text: string }
  | { kind: "code"; lang: string; code: string }
  | { kind: "list"; start?: number; items: ListItem[] }
  | { kind: "table"; align: ("left" | "center" | "right" | undefined)[]; head: string[]; rows: string[][] }
  | { kind: "rule" };

/** A block and the text it was made from. */
export type Block = Content & { source: string };

const fence = /^(\s*)(`{3,}|~{3,})\s*([^`\s]*)[^`]*$/;
const heading = /^\s{0,3}(#{1,6})\s+(.+?)(?:\s+#+)?\s*$/;
const rule = /^\s*([-*_])(?:\s*\1){2,}\s*$/;
const quote = /^\s*> ?/;
const item = /^(\s*)([-*+•]|\d{1,9}[.)])(?:(\s+)(.*))?$/;
const task = /^\[([ xX])\]\s+/;
const divider = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;

/**
 * A last line that could still turn into something else: a list mark, a rule, the start of a code block, a table row.
 * It waits for its next letters, so people never see a mark turn into something else.
 */
const undecided =
  /^[\s>]*(?:[-*+•]\s*(?:\[[ xX]?\]?\s*)?|--+|[*_]{1,3}|#{1,6}|\d{1,9}[.)]?|`{1,2}|~{1,2}|`{3,}[^`]*|~{3,}[^~]*|\|.*)?\s*$/;

function cells(line: string) {
  return line
    .trim()
    .replace(/^\||(?<!\\)\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replaceAll("\\|", "|"));
}

const isTable = (lines: string[], at: number) =>
  lines[at].includes("|") &&
  at + 1 < lines.length &&
  lines[at + 1].includes("|") &&
  divider.test(lines[at + 1]) &&
  cells(lines[at]).length === cells(lines[at + 1]).length;

const indentOf = (line: string) => line.replaceAll("\t", "    ").search(/\S/);

/** Takes up to `size` spaces from the start. A tab counts as four. */
function outdent(line: string, size: number) {
  let at = 0;
  for (let taken = 0; taken < size && /[ \t]/.test(line[at] ?? ""); at++) taken += line[at] === "\t" ? 4 : 1;
  return line.slice(at);
}

/** Splits text into blocks. With `live`, the end of the text may still be growing. */
export function parseBlocks(text: string, live = false): Block[] {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  if (live && undecided.test(lines[lines.length - 1])) lines.pop();
  // The head of a table looks like plain text until the line under it is there.
  if (live && /^[\s>]*\|/.test(lines.at(-1) ?? "") && !lines.at(-2)?.includes("|")) lines.pop();

  const blocks: Block[] = [];
  let at = 0;

  function startsBlock(line: string, index: number) {
    const mark = line.match(item)?.[2];
    return (
      fence.test(line) || heading.test(line) || rule.test(line) || quote.test(line) || isTable(lines, index) ||
      // "1986." at the start of a line is a year, not a list.
      (mark !== undefined && (!/\d/.test(mark) || parseInt(mark) === 1))
    );
  }

  while (at < lines.length) {
    const line = lines[at];
    const from = at;
    const add = (content: Content) => blocks.push({ ...content, source: lines.slice(from, at).join("\n") });
    let match;

    if (!line.trim()) {
      at++;
    } else if ((match = line.match(fence))) {
      const [, indent, mark, lang] = match;
      const end = new RegExp(`^\\s*${mark[0]}{${mark.length},}\\s*$`);
      const code: string[] = [];
      for (at++; at < lines.length && !end.test(lines[at]); at++) code.push(outdent(lines[at], indent.length));
      const closed = at < lines.length;
      at++;
      add({ kind: "code", lang, code: closed ? code.join("\n") : code.join("\n").trimEnd() });
    } else if ((match = line.match(heading))) {
      at++;
      add({ kind: "heading", level: match[1].length, text: match[2] });
    } else if (rule.test(line)) {
      at++;
      add({ kind: "rule" });
    } else if (quote.test(line)) {
      while (at < lines.length && quote.test(lines[at])) at++;
      add({ kind: "quote", text: lines.slice(from, at).map((one) => one.replace(quote, "")).join("\n") });
    } else if ((match = line.match(item))) {
      const base = indentOf(line);
      const ordered = /\d/.test(match[2]);
      const isSibling = (one: string) => {
        const mark = one.match(item)?.[2];
        return mark !== undefined && indentOf(one) < base + 2 && /\d/.test(mark) === ordered && !rule.test(one);
      };
      const items: string[][] = [];
      let offset = 0;
      while (at < lines.length) {
        const one = lines[at];
        if (isSibling(one)) {
          const [, before, mark, space = " ", rest = ""] = one.match(item)!;
          offset = before.length + mark.length + (space.length > 4 ? 1 : space.length);
          items.push([rest]);
        } else if (!one.trim()) {
          const next = lines.findIndex((after, index) => index > at && after.trim());
          if (next === -1 || !(isSibling(lines[next]) || indentOf(lines[next]) >= base + 2)) break;
          items[items.length - 1].push("");
        } else if (indentOf(one) >= base + 2) {
          items[items.length - 1].push(outdent(one, offset));
        } else if (!startsBlock(one, at) && lines[at - 1].trim()) {
          items[items.length - 1].push(one.trim());
        } else break;
        at++;
      }
      add({
        kind: "list",
        start: ordered ? parseInt(match[2]) : undefined,
        items: items.map((content) => {
          const full = content.join("\n");
          const box = full.match(task);
          return box ? { text: full.slice(box[0].length), done: box[1] !== " " } : { text: full };
        }),
      });
    } else if (isTable(lines, at)) {
      const head = cells(line);
      const align = cells(lines[at + 1]).map((cell) => {
        const [left, right] = [cell.startsWith(":"), cell.endsWith(":")];
        return left && right ? "center" : right ? "right" : left ? "left" : undefined;
      });
      const rows: string[][] = [];
      for (at += 2; at < lines.length && lines[at].includes("|"); at++) {
        const row = cells(lines[at]);
        rows.push(head.map((_, column) => row[column] ?? ""));
      }
      add({ kind: "table", align, head, rows });
    } else {
      do at++;
      while (at < lines.length && lines[at].trim() && !startsBlock(lines[at], at));
      add({ kind: "paragraph", text: lines.slice(from, at).map((one) => one.trimStart()).join("\n").trimEnd() });
    }
  }
  return blocks;
}
