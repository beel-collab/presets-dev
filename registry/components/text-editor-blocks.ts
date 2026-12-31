export type BlockKind = "p" | "h2" | "h3" | "blockquote" | "pre";
export type ListKind = "ul" | "ol";

// Browsers change paragraphs, lists and quotes in different ways. These do it the same everywhere.
// The text always has this shape: p, h2, h3, pre, ul, ol and blockquote at the top, words right inside li, and inner lists at the end of their li.

/** Has no width. It gives the cursor a place next to code, so typing can go on outside it. */
export const gap = "\u200b";
const lines = "p,h2,h3,pre,li";
const isList = (node: Node | null): node is HTMLElement => node instanceof Element && /^(UL|OL)$/.test(node.tagName);

/** The selected part of the text, or undefined when the selection is somewhere else. */
export function getRange(root: HTMLElement) {
  const selection = document.getSelection();
  if (!selection?.rangeCount) return undefined;
  const range = selection.getRangeAt(0);
  return root.contains(range.startContainer) && root.contains(range.endContainer) ? range : undefined;
}

export function setSelection(start: Node, from: number, end = start, to = from) {
  document.getSelection()?.setBaseAndExtent(start, from, end, to);
}

export function setRange(range: Range) {
  setSelection(range.startContainer, range.startOffset, range.endContainer, range.endOffset);
}

/** What was put in the place of an element while the text changes, so the cursor can follow. */
let replaced = new Map<Node, Node>();
let isChanged = false;

/** Changes the text and puts the selection back on the same words. */
export function change(root: HTMLElement, work: () => void) {
  const range = getRange(root);
  const { startContainer: start, startOffset: from, endContainer: end, endOffset: to } = range ?? { startContainer: root, startOffset: 0, endContainer: root, endOffset: 0 };
  const lineOf = (node: Node) => (node instanceof Element ? node : node.parentElement)?.closest(lines);
  const [startLine, endLine] = [lineOf(start), lineOf(end)];
  replaced = new Map();
  isChanged = false;
  work();
  // Setting it for nothing would switch off a bold that was turned on for the next letter.
  if (!isChanged || !range) return;
  const now = (node: Node): Node => {
    const next = replaced.get(node);
    return next ? now(next) : node;
  };
  const place = (node: Node, offset: number, line?: Element | null): [Node, number] => {
    const found = now(node);
    const length = found instanceof Text ? found.length : found.childNodes.length;
    if (root.contains(found)) return [found, Math.min(offset, length)];
    // The words themselves are gone, so it goes to the line they were in.
    const near = line && now(line);
    return [near && root.contains(near) ? near : root, 0];
  };
  setSelection(...place(start, from, startLine), ...place(end, to, endLine));
}

function rename(element: Element, tag: string) {
  if (element.tagName.toLowerCase() === tag) return element as HTMLElement;
  const next = document.createElement(tag);
  next.append(...element.childNodes);
  element.replaceWith(next);
  replaced.set(element, next);
  isChanged = true;
  return next;
}

function unwrap(element: Element) {
  const first = element.firstChild ?? element.parentNode;
  if (first) replaced.set(element, first);
  element.replaceWith(...element.childNodes);
  isChanged = true;
}

/** An empty line needs a break, or it would have no height and no place for the cursor. */
function fill(line: Element) {
  const own = [...line.childNodes].filter((node) => !isList(node));
  if (own.some((node) => node.textContent || node.nodeName === "BR" || (node instanceof Element && node.querySelector("br")))) return;
  line.prepend(document.createElement("br"));
  isChanged = true;
}

/** Brings what a browser left behind back into the one shape. */
export function normalize(root: HTMLElement) {
  for (const element of root.querySelectorAll("span,font,u,div,h1,h4,h5,h6,p p,li p,li h2,li h3,li li,ul>ul,ul>ol,ol>ul,ol>ol")) {
    if (!root.contains(element)) continue;
    const parent = element.parentElement as HTMLElement;
    if (/^(SPAN|FONT|U)$/.test(element.tagName)) unwrap(element);
    else if (isList(element)) {
      const item = element.previousElementSibling ?? parent.insertBefore(document.createElement("li"), element);
      item.append(element);
      isChanged = true;
    } else if (element.tagName === "LI" && parent.tagName === "LI") {
      parent.after(element);
      isChanged = true;
    } else if (parent.closest("li") && element.tagName !== "LI") {
      if (element.previousSibling && !isList(element.previousSibling)) element.before(document.createElement("br"));
      unwrap(element);
    } else if (element.tagName === "DIV") {
      if (element.querySelector("p,div,ul,ol,h2,h3,blockquote,pre")) unwrap(element);
      else rename(element, "p");
    } else if (/^H/.test(element.tagName)) rename(element, element.tagName === "H1" ? "h2" : "h3");
    else if (element.tagName === "P") unwrap(element);
  }
  for (const holder of [root, ...root.querySelectorAll("blockquote")]) {
    let line: HTMLElement | undefined;
    for (const node of [...holder.childNodes]) {
      if (node instanceof Element && node.matches("p,h2,h3,pre,ul,ol,blockquote")) line = undefined;
      else {
        isChanged = true;
        if (!line) node.before((line = document.createElement("p")));
        line.append(node);
      }
    }
    if (!holder.firstChild) {
      if (holder === root) holder.append(document.createElement("p"));
      else holder.remove();
      isChanged = true;
    }
  }
  for (const list of root.querySelectorAll("ul,ol")) if (!list.querySelector("li")) list.remove();
  // Two lists that touch are one, except when somebody made one of each kind.
  for (const list of root.querySelectorAll("ul+ul,ol+ol")) {
    list.previousElementSibling?.append(...list.childNodes);
    list.remove();
    isChanged = true;
  }
  for (const quote of root.querySelectorAll("blockquote+blockquote")) {
    quote.previousElementSibling?.append(...quote.childNodes);
    quote.remove();
    isChanged = true;
  }
  for (const item of root.querySelectorAll(lines)) fill(item);
}

/** The words of a line without its inner lists. */
export function ownRange(line: Element) {
  const range = document.createRange();
  range.selectNodeContents(line);
  const inner = [...line.childNodes].find(isList);
  if (inner) range.setEndBefore(inner);
  return range;
}

/** The paragraphs, headings and list items that are selected, also when only partly. */
export function selectedLines(root: HTMLElement) {
  const range = getRange(root);
  if (!range) return [];
  const found = [...root.querySelectorAll<HTMLElement>(lines)].filter((line) => {
    const own = ownRange(line);
    return range.compareBoundaryPoints(Range.END_TO_START, own) <= 0 && range.compareBoundaryPoints(Range.START_TO_END, own) >= 0;
  });
  // A selection that ends right before a line does not mean that line.
  if (found.length > 1 && range.compareBoundaryPoints(Range.END_TO_START, ownRange(found[found.length - 1])) === 0) found.pop();
  return found;
}

/** Cuts a list or a quote in two and puts `child` between the parts. */
function takeOut(child: Element) {
  const holder = child.parentElement as HTMLElement;
  const rest = holder.cloneNode() as HTMLElement;
  while (child.nextSibling) rest.append(child.nextSibling);
  holder.after(child);
  if (rest.firstChild) child.after(rest);
  if (!holder.firstChild) holder.remove();
  isChanged = true;
}

export function outdent(item: HTMLElement) {
  const list = item.parentElement as HTMLElement;
  const outer = list.parentElement as HTMLElement;
  // The items below it stay below it.
  const rest = list.cloneNode() as HTMLElement;
  while (item.nextSibling) rest.append(item.nextSibling);
  if (rest.firstChild) item.append(rest);
  outer.after(item);
  if (!list.firstChild) list.remove();
  isChanged = true;
}

export function indent(item: HTMLElement) {
  const before = item.previousElementSibling;
  if (!before) return;
  let list: Element | null = before.lastElementChild;
  if (!isList(list)) before.append((list = (item.parentElement as HTMLElement).cloneNode() as HTMLElement));
  list.append(item);
  isChanged = true;
}

export const isInner = (item: Element) => Boolean(item.parentElement?.parentElement?.closest("li"));

/** Makes a list item a paragraph of its own. */
function takeOutItem(item: HTMLElement) {
  while (isInner(item)) outdent(item);
  takeOut(item);
  const line = rename(item, "p");
  const inner = [...line.childNodes].filter(isList);
  line.after(...inner);
  return line;
}

export function toText(line: HTMLElement) {
  let result = line;
  if (line.tagName === "LI") result = takeOutItem(line);
  else if (line.tagName === "PRE") {
    const rows = (line.textContent ?? "").replace(/\n$/, "").split("\n");
    result = rename(line, "p");
    result.replaceChildren(...rows.flatMap((row, index) => (index ? [document.createElement("br"), row] : [row])));
  } else result = rename(line, "p");
  while (result.parentElement?.tagName === "BLOCKQUOTE") takeOut(result);
  return result;
}

export function setBlock(root: HTMLElement, kind: BlockKind) {
  const all = selectedLines(root);
  if (kind === "blockquote") {
    if (all.every((line) => line.closest("blockquote"))) {
      for (const line of all) {
        let top = line;
        while (top.parentElement?.tagName !== "BLOCKQUOTE") top = top.parentElement as HTMLElement;
        takeOut(top);
      }
      return;
    }
    const tops = new Set(all.map((line) => [...root.children].find((child) => child.contains(line))));
    let quote: HTMLElement | undefined;
    for (const top of tops) {
      if (!top) continue;
      if (!quote) top.before((quote = document.createElement("blockquote")));
      if (top.tagName === "BLOCKQUOTE") quote.append(...top.childNodes);
      else quote.append(top.tagName === "PRE" ? rename(top, "p") : top);
      if (top.tagName === "BLOCKQUOTE") top.remove();
    }
    isChanged = true;
    return;
  }
  const isSame = all.every((line) => line.tagName.toLowerCase() === kind);
  let code: HTMLElement | undefined;
  for (const line of all) {
    if (kind === "p" || isSame) toText(line);
    else if (kind !== "pre") rename(line.tagName === "LI" ? takeOutItem(line) : line.tagName === "PRE" ? toText(line) : line, kind);
    else {
      const text = line.tagName === "PRE" ? line : toText(line);
      for (const br of text.querySelectorAll("br")) br.replaceWith("\n");
      const words = text.textContent ?? "";
      text.textContent = words;
      // Several lines are one block of code.
      if (code) {
        code.append("\n", words);
        text.remove();
      } else code = rename(text, "pre");
      isChanged = true;
    }
  }
}

export function toggleList(root: HTMLElement, kind: ListKind) {
  const all = selectedLines(root);
  if (all.every((line) => line.parentElement?.tagName.toLowerCase() === kind)) {
    for (const line of all) takeOutItem(line);
    return;
  }
  for (const line of all) {
    const parent = line.parentElement as HTMLElement;
    if (line.tagName === "LI") {
      rename(parent, kind);
      continue;
    }
    const item = rename(line.tagName === "PRE" ? toText(line) : line, "li");
    const before = item.previousElementSibling;
    if (before?.tagName.toLowerCase() === kind) before.append(item);
    else {
      const list = document.createElement(kind);
      item.replaceWith(list);
      list.append(item);
    }
  }
}
