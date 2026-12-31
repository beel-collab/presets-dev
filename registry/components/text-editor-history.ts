import { getRange, setSelection } from "@/components/presets/text-editor-blocks";

type Place = [path: number[], offset: number];
interface Step {
  html: string;
  selection?: [Place, Place];
}

/** Where a place in the text is, as the way from the top, so it can be found again in a new copy. */
function toPlace(root: HTMLElement, node: Node, offset: number): Place {
  const path: number[] = [];
  for (let at = node; at !== root && at.parentNode; at = at.parentNode) path.unshift([...at.parentNode.childNodes].indexOf(at as ChildNode));
  return [path, offset];
}

function fromPlace(root: HTMLElement, [path, offset]: Place): [Node, number] {
  let node: Node = root;
  for (const index of path) node = node.childNodes[index] ?? node;
  return [node, Math.min(offset, node instanceof Text ? node.length : node.childNodes.length)];
}

function readSelection(root: HTMLElement): Step["selection"] {
  const range = getRange(root);
  return range && [toPlace(root, range.startContainer, range.startOffset), toPlace(root, range.endContainer, range.endOffset)];
}

/** Undo and redo. The browser has its own, but that one does not know about changes made by code. */
export function createHistory(root: HTMLElement) {
  let steps: Step[] = [{ html: root.innerHTML }];
  let index = 0;
  let started = 0;
  let last = 0;

  function go(to: number) {
    if (!steps[to]) return false;
    index = to;
    last = 0;
    const { html, selection } = steps[index];
    root.innerHTML = html;
    if (selection) setSelection(...fromPlace(root, selection[0]), ...fromPlace(root, selection[1]));
    return true;
  }

  return {
    /** Call it after each change. Letters typed one after the other are one step. */
    save(isTyping = false) {
      const html = root.innerHTML;
      const step = { html, selection: readSelection(root) };
      const now = Date.now();
      if (html === steps[index].html) {
        steps[index] = step;
        return;
      }
      const isSameStep = isTyping && index > 0 && now - last < 1000 && now - started < 4000;
      steps = steps.slice(0, isSameStep ? index : index + 1);
      steps.push(step);
      // Long texts and long days: the oldest steps go first.
      if (steps.length > 200) steps.shift();
      index = steps.length - 1;
      if (!isSameStep) started = now;
      last = isTyping ? now : 0;
    },
    /** Remembers where the cursor is, so undo comes back to it. */
    move() {
      if (last === 0) steps[index].selection = readSelection(root);
    },
    undo: () => go(index - 1),
    redo: () => go(index + 1),
  };
}
