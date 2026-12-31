import {
  type BlockKind, change, gap, getRange, indent, isInner, type ListKind, outdent, ownRange, selectedLines, setBlock, setRange, setSelection, toggleList, toText,
} from "@/components/presets/text-editor-blocks";
import { htmlToMarkdown, markdownToHtml, safeUrl } from "@/components/presets/text-editor-markdown";

export type Mark = "bold" | "italic" | "strikeThrough";

export interface Format {
  block: BlockKind;
  list?: ListKind;
  bold: boolean;
  italic: boolean;
  strikeThrough: boolean;
  code: boolean;
  /** The address of the link the cursor is in. */
  link?: string;
}
export const noFormat: Format = { block: "p", bold: false, italic: false, strikeThrough: false, code: false };

let running = 0;
/** The browser's own editing commands. They are old, but every browser has them. Here they do marks, links and pasting. */
export function run(command: string, value?: string) {
  running++;
  try {
    return document.execCommand(command, false, value);
  } finally {
    running--;
  }
}
/** A command of our own is changing the text right now. Browsers refuse a second one inside it. */
export const isRunning = () => running > 0;

const clean = (text?: string | null) => text?.replaceAll(gap, "") ?? "";
const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/** Puts the cursor after the last letter. */
export function goToEnd(root: Node) {
  let last = root;
  while (last.lastChild && last.lastChild.nodeName !== "BR") last = last.lastChild;
  setSelection(last, last instanceof Text ? last.length : 0);
}

function closest<Found extends Element = HTMLElement>(root: HTMLElement, selector: string) {
  const range = getRange(root);
  if (!range) return undefined;
  let node: Node | null = range.startContainer;
  if (node === root) node = root.childNodes[range.startOffset] ?? root.lastChild;
  // Selecting a word next to a link can start at the end of the words before it.
  else if (!range.collapsed && node instanceof Text && range.startOffset === node.length && node.nextSibling && range.intersectsNode(node.nextSibling)) node = node.nextSibling;
  const element = node instanceof Element ? node : node?.parentElement;
  const found = element?.closest<Found>(selector);
  return found && found !== (root as Element) && root.contains(found) ? found : undefined;
}

export const getLink = (root: HTMLElement) => closest<HTMLAnchorElement>(root, "a[href]");

export function readFormat(root: HTMLElement): Format {
  const line = selectedLines(root)[0];
  const tag = line?.tagName.toLowerCase();
  const isHeading = tag === "h2" || tag === "h3";
  const isOn = (mark: Mark) => document.queryCommandState(mark);
  return {
    block: isHeading || tag === "pre" ? tag : line?.closest("blockquote") ? "blockquote" : "p",
    list: tag === "li" ? (line.parentElement?.tagName.toLowerCase() as ListKind) : undefined,
    // A heading is always bold, so it does not count.
    bold: !isHeading && isOn("bold"),
    italic: isOn("italic"),
    strikeThrough: isOn("strikeThrough"),
    code: Boolean(closest(root, "code")),
    link: getLink(root)?.getAttribute("href") ?? undefined,
  };
}

export function toggleMark(root: HTMLElement, mark: Mark) {
  if (closest(root, "pre") || (mark === "bold" && closest(root, "h2,h3"))) return;
  run(mark);
}

/** Moves the cursor out of the code it is at the end of. */
export function leaveCode(root: HTMLElement) {
  const code = closest(root, "code");
  const range = getRange(root);
  if (!code || !range?.collapsed) return false;
  const rest = document.createRange();
  rest.selectNodeContents(code);
  rest.setStart(range.endContainer, range.endOffset);
  if (clean(rest.toString())) return false;
  const next = code.nextSibling instanceof Text ? code.nextSibling : document.createTextNode("");
  if (!next.data.startsWith(gap)) next.insertData(0, gap);
  code.after(next);
  setSelection(next, 1);
  return true;
}

export function toggleCode(root: HTMLElement) {
  const range = getRange(root);
  // Across several paragraphs it would join them.
  if (!range || closest(root, "pre") || selectedLines(root).length > 1) return;
  const code = closest(root, "code");
  if (code) {
    if (leaveCode(root)) return;
    const words = document.createTextNode(clean(code.textContent));
    code.replaceWith(words);
    setSelection(words, 0, words, words.length);
    return;
  }
  const words = document.createTextNode(range.toString() || gap);
  const added = document.createElement("code");
  added.append(words);
  range.deleteContents();
  range.insertNode(added);
  if (words.data === gap) setSelection(words, 1);
  else setSelection(words, 0, words, words.length);
}

export function setLink(root: HTMLElement, address: string) {
  const link = getLink(root);
  const range = getRange(root);
  if (!range) return;
  if (link) {
    link.setAttribute("href", address);
    goToEnd(link);
    return;
  }
  if (range.collapsed) run("insertHTML", `<a href="${escapeHtml(address)}">${escapeHtml(address.replace(/^(https?:\/\/|mailto:)/, ""))}</a>`);
  else run("createLink", address);
  document.getSelection()?.collapseToEnd();
}

export function removeLink(root: HTMLElement) {
  const link = getLink(root);
  if (!link) return;
  const last = link.lastChild;
  link.replaceWith(...link.childNodes);
  if (last) goToEnd(last);
}

/** A new line in the same paragraph. */
export function lineBreak(root: HTMLElement) {
  const range = getRange(root);
  if (!range) return false;
  range.deleteContents();
  const isCode = Boolean(closest(root, "pre"));
  const rest = document.createRange();
  const line = selectedLines(root)[0];
  if (!line) return false;
  rest.setStart(range.startContainer, range.startOffset);
  const own = ownRange(line);
  rest.setEnd(own.endContainer, own.endOffset);
  const added = isCode ? document.createTextNode("\n") : document.createElement("br");
  const isLast = !clean(rest.toString()) && !rest.cloneContents().querySelector("br");
  range.insertNode(added);
  // The last break of a line has no height, so it needs a second one.
  if (isLast) added.after(added.cloneNode());
  const after = document.createRange();
  after.setStartAfter(added);
  setRange(after);
  return true;
}

/** Puts in copied text. Colors, fonts and anything else a text cannot save stay out. */
export function insertCopied(root: HTMLElement, data: DataTransfer) {
  const text = data.getData("text/plain").replace(/\r\n?/g, "\n");
  if (closest(root, "pre")) {
    const range = getRange(root);
    const added = document.createTextNode(text);
    range?.deleteContents();
    range?.insertNode(added);
    return setSelection(added, added.length);
  }
  const url = /^https?:\S+$/i.test(text.trim()) ? safeUrl(text) : undefined;
  if (url) return setLink(root, url);
  const html = data.getData("text/html");
  let markdown = html ? htmlToMarkdown(new DOMParser().parseFromString(html, "text/html").body) : "";
  if (!markdown) {
    if (!text.includes("\n")) return void run("insertText", text);
    // Each line stays a line of its own, as in the text it comes from.
    markdown = text.includes("```") ? text : text.replace(/([^\n\\])\n(?=[^\n])(?!\s*([-*+>#]|\d+[.)])\s)/g, "$1\\\n");
  }
  const result = markdownToHtml(markdown);
  const single = result.match(/^<p>((?:(?!<p>)[\s\S])*)<\/p>$/)?.[1];
  if (single === undefined) return void run("insertHTML", result);
  run("insertHTML", `${/^\s/.test(text) ? "&nbsp;" : ""}${single}${/\s$/.test(text) ? "&nbsp;" : ""}`);
}

/** The words between the start of the line and the cursor. */
function textBefore(root: HTMLElement) {
  const range = getRange(root);
  const line = selectedLines(root)[0];
  if (!range?.collapsed || !line) return undefined;
  const before = ownRange(line);
  const rest = before.cloneRange();
  before.setEnd(range.startContainer, range.startOffset);
  rest.setStart(range.startContainer, range.startOffset);
  return { before, line, text: clean(before.toString()), after: clean(rest.toString()) };
}

const signs: Record<string, BlockKind | ListKind> = { "#": "h2", "##": "h3", "###": "h3", ">": "blockquote", "```": "pre", "-": "ul", "*": "ul", "1.": "ol", "1)": "ol" };

/** Turns signs such as "- " or "## " at the start of a line into a list or a heading. Call it after a space was typed. */
export function readSigns(root: HTMLElement) {
  const found = textBefore(root);
  const kind = found?.line.tagName === "P" && signs[found.text.replace(/[\s\u00a0]$/, "")];
  if (!found || !kind) return false;
  found.before.deleteContents();
  change(root, () => {
    if (kind === "ul" || kind === "ol") toggleList(root, kind);
    else setBlock(root, kind);
  });
  return true;
}

/** Turns `words` into code. Call it after a backtick was typed. */
export function readBackticks(root: HTMLElement) {
  const range = getRange(root);
  const node = range?.startContainer;
  if (!range?.collapsed || !(node instanceof Text) || closest(root, "code,pre")) return false;
  const found = node.data.slice(0, range.startOffset).match(/`([^`]+)`$/);
  if (!found) return false;
  range.setStart(node, range.startOffset - found[0].length);
  range.deleteContents();
  const code = document.createElement("code");
  code.append(found[1]);
  range.insertNode(code);
  goToEnd(code);
  return leaveCode(root);
}

/** Backspace and Delete when all of the text is selected. The new text should not be a heading or a list again. */
export function deleteAll(root: HTMLElement) {
  const range = getRange(root);
  const count = (text: string | null) => clean(text).replace(/\s/g, "").length;
  if (!range || range.collapsed || count(range.toString()) < count(root.textContent)) return false;
  const line = document.createElement("p");
  line.append(document.createElement("br"));
  root.replaceChildren(line);
  setSelection(line, 0);
  return true;
}

/** Backspace at the start of a heading, a quote or a list makes it plain text. True when it did. */
export function backspace(root: HTMLElement) {
  const found = textBefore(root);
  if (!found || found.text) return false;
  const { line } = found;
  // A line break in front of the cursor is something to delete.
  if (found.before.cloneContents().querySelector("br") && found.after) return false;
  const isFirst = line.parentElement?.tagName === "BLOCKQUOTE" && !line.previousElementSibling;
  if (line.tagName === "P" && !isFirst) return false;
  change(root, () => void (line.tagName === "LI" && isInner(line) ? outdent(line) : toText(line)));
  return true;
}

/** Enter where the browsers do not agree, or do it badly. True when it is done. */
export function enter(root: HTMLElement) {
  const found = textBefore(root);
  if (!found) return false;
  const { line, text, after } = found;
  if (line.tagName === "PRE") {
    if (!text.endsWith("\n") || after.trim()) return lineBreak(root);
    // Enter on an empty last line leaves the code.
    line.textContent = text.slice(0, -1);
    startLine(line);
    return true;
  }
  if (!text && !after && (line.tagName === "LI" || line.closest("blockquote"))) {
    change(root, () => void (line.tagName === "LI" && isInner(line) ? outdent(line) : toText(line)));
    return true;
  }
  if (/^H/.test(line.tagName) && !after) {
    startLine(line);
    return true;
  }
  return false;
}

function startLine(after: Element) {
  const line = document.createElement("p");
  line.append(document.createElement("br"));
  after.after(line);
  setSelection(line, 0);
}

/** Tab in a list moves the items one level. False when there is nothing to move, so Tab goes on to the next control. */
export function moveItems(root: HTMLElement, back: boolean) {
  const items = selectedLines(root).filter((line) => line.tagName === "LI" && (back ? isInner(line) : line.previousElementSibling));
  // An item takes its inner items with it.
  const tops = items.filter((item) => !items.some((other) => other !== item && other.contains(item)));
  if (!tops.length) return false;
  change(root, () => tops.forEach(back ? outdent : indent));
  return true;
}

export function isEmpty(root: HTMLElement) {
  return !clean(root.textContent).trim() && root.children.length < 2 && root.firstElementChild?.tagName !== "PRE" && !root.querySelector("br + br,ul,ol,blockquote,h2,h3");
}

export function prepare() {
  run("defaultParagraphSeparator", "p");
  run("styleWithCSS", "false");
}
