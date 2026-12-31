import type { CSSProperties } from "react";

/** A place in an element with data-live, so it is the same words on every screen size. */
export interface LivePoint {
  /** The data-live name of the element. Without it the point counts from the whole area. */
  on?: string;
  /** Shares of the width and the height of the element, from 0 to 1. */
  x: number;
  y: number;
}

/** Letters in the text of an element with data-live. */
export interface LiveSelection {
  on: string;
  from: number;
  to: number;
}

const find = (area: HTMLElement, on?: string) => (on === undefined ? area : area.querySelector<HTMLElement>(`[data-live="${CSS.escape(on)}"]`));

/** The area can be drawn smaller or larger, such as in a zoomed board. Boxes from the browser then need this to fit into it. */
const zoomOf = (area: HTMLElement) => area.offsetWidth / area.getBoundingClientRect().width || 1;

/** In pixels from the corner of the area. Undefined when the element is not on this page. */
export function pointToPixels(area: HTMLElement, { on, x, y }: LivePoint) {
  const box = find(area, on)?.getBoundingClientRect();
  if (!box) return;
  const from = area.getBoundingClientRect();
  const zoom = zoomOf(area);
  return { x: (box.left - from.left + box.width * x) * zoom, y: (box.top - from.top + box.height * y) * zoom };
}

export function pixelsToPoint(area: HTMLElement, target: EventTarget, clientX: number, clientY: number): LivePoint {
  const element = (target instanceof Element && target.closest<HTMLElement>("[data-live]")) || area;
  const box = element.getBoundingClientRect();
  const share = (value: number) => Math.round(Math.min(Math.max(value, 0), 1) * 10000) / 10000;
  return { on: element.dataset.live, x: share((clientX - box.left) / (box.width || 1)), y: share((clientY - box.top) / (box.height || 1)) };
}

/** One box for each line of the selected text. */
export function selectionToBoxes(area: HTMLElement, { on, from, to }: LiveSelection) {
  const element = find(area, on);
  if (!element || to <= from) return [];
  const range = document.createRange();
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let at = 0;
  let open = false;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const end = at + node.textContent!.length;
    if (!open && from < end) {
      range.setStart(node, Math.max(from - at, 0));
      open = true;
    }
    if (open) range.setEnd(node, Math.min(to, end) - at);
    if (to <= end) break;
    at = end;
  }
  if (!open) return [];
  const corner = area.getBoundingClientRect();
  const zoom = zoomOf(area);
  const boxes: { x: number; y: number; width: number; height: number }[] = [];
  for (const { left, top, width, height } of range.getClientRects()) {
    if (width < 1) continue;
    const box = { x: (left - corner.left) * zoom, y: (top - corner.top) * zoom, width: width * zoom, height: height * zoom };
    const last = boxes.at(-1);
    // Bold words and links have boxes of their own. On one line they become one.
    if (last && Math.abs(last.y + last.height / 2 - (box.y + box.height / 2)) < box.height / 2) {
      const right = Math.max(last.x + last.width, box.x + box.width);
      last.x = Math.min(last.x, box.x);
      last.width = right - last.x;
    } else boxes.push(box);
  }
  return boxes;
}

/** What this person has selected in the browser right now. */
export function readSelection(area: HTMLElement): LiveSelection | null {
  const range = getSelection()?.rangeCount ? getSelection()!.getRangeAt(0) : undefined;
  if (!range || range.collapsed) return null;
  const start = range.startContainer.parentElement?.closest<HTMLElement>("[data-live]");
  if (!start || !area.contains(start)) return null;
  const before = document.createRange();
  before.setStart(start, 0);
  before.setEnd(range.startContainer, range.startOffset);
  const from = before.toString().length;
  // A selection over several elements ends where the first one does.
  const length = start.contains(range.endContainer) ? range.toString().length : start.textContent!.length - from;
  return length > 0 ? { on: start.dataset.live!, from, to: from + length } : null;
}

const colors = ["blue", "orange", "green", "purple", "pink", "teal", "yellow"];

/** The same color as the avatar of this person, because both come from the name. */
export function colorOf(name: string) {
  let sum = 0;
  for (const letter of name) sum = (sum * 83 + letter.codePointAt(0)!) % 9973;
  const color = colors[sum % colors.length];
  return { "--live-ink": `var(--${color}-ink)`, "--live-soft": `var(--${color}-soft)` } as CSSProperties;
}

/** The nearest box that scrolls, or the page. */
export function scrollerOf(element: HTMLElement) {
  for (let box: HTMLElement | null = element; box; box = box.parentElement) {
    if (box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(box).overflowY)) return box;
  }
  return document.documentElement;
}
