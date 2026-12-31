import { type KeyboardEvent, type RefObject, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { itemToward } from "@/components/presets/file-browser-drag";
import type { BrowserFile } from "@/components/presets/file-browser-state";

export const isField = (target: EventTarget) => (target as Element).tagName === "INPUT";

interface Actions {
  isList: boolean;
  open: (id: string) => void;
  goUp: () => void;
  rename: (id: string) => void;
  remove: (ids: string[]) => void;
  /** Left out when there is nothing to take back. */
  undo?: () => void;
}

/** What is chosen, which item has the focus, and the keys for both. */
export function useChoice(area: RefObject<HTMLElement | null>, shown: BrowserFile[]) {
  const [ids, setIds] = useState<string[]>([]);
  /** The item that Tab goes to. */
  const [active, setActive] = useState<string>();
  /** Where a range starts. */
  const [anchor, setAnchor] = useState<string>();
  const typed = useRef({ text: "", time: 0 });

  // In the order people see. What is not here any more is not chosen, either.
  const chosen = shown.filter(({ id }) => ids.includes(id)).map(({ id }) => id);
  const tabStop = shown.some(({ id }) => id === active) ? active : shown[0]?.id;

  const rowOf = (id?: string) => (id === undefined ? null : (area.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`) ?? null));
  /** The best place for the focus when nothing better is known. */
  const place = () => rowOf(active) ?? area.current?.querySelector<HTMLElement>("[data-id][tabindex='0']") ?? area.current;

  function focus(id?: string) {
    if (id !== undefined) flushSync(() => setActive(id));
    const element = rowOf(id) ?? place();
    element?.focus({ preventScroll: true });
    element?.scrollIntoView({ block: "nearest" });
  }
  function choose(next: string[], from = next[0]) {
    setIds(next);
    setAnchor(from);
  }
  function range(to: string) {
    const at = shown.findIndex(({ id }) => id === to);
    const from = Math.max(shown.findIndex(({ id }) => id === (anchor ?? tabStop)), 0);
    setIds(shown.slice(Math.min(from, at), Math.max(from, at) + 1).map(({ id }) => id));
  }
  function toggle(id: string) {
    choose(chosen.includes(id) ? chosen.filter((one) => one !== id) : [...chosen, id], id);
    setActive(id);
  }

  function onKeyDown(event: KeyboardEvent, { isList, open, goUp, rename, remove, undo }: Actions) {
    // A dialog or a menu that was opened from here has its own keys.
    if (isField(event.target) || !event.currentTarget.contains(event.target as Node)) return;
    const { key } = event;
    const isCommand = event.metaKey || event.ctrlKey;
    const isInside = area.current?.contains(event.target as Node) && !(event.target as Element).closest("button");
    const at = shown.findIndex(({ id }) => id === tabStop);

    /** The next name that starts with the typed letters. */
    function find() {
      const { text, time } = typed.current;
      const isMore = event.timeStamp - time < 700;
      typed.current = { text: isMore ? text + key.toLowerCase() : key.toLowerCase(), time: event.timeStamp };
      const start = at + (isMore ? 0 : 1);
      const found = [...shown.slice(start), ...shown.slice(0, start)].find(({ name }) => name.toLowerCase().startsWith(typed.current.text));
      if (!found) return;
      choose([found.id]);
      focus(found.id);
    }
    function step() {
      const to = area.current && itemToward(area.current, isList, tabStop!, key)?.dataset.id;
      if (!to) return;
      if (event.shiftKey) range(to);
      else if (!isCommand) choose([to]);
      focus(to);
    }

    let act: (() => void) | undefined;
    if (key === "Escape" && chosen.length)
      act = () => {
        setIds([]);
        if (!isInside) focus();
      };
    else if (isCommand && key.toLowerCase() === "z" && !event.shiftKey) act = undo;
    else if (!isInside) return;
    else if ((key === "Backspace" && !isCommand) || (key === "ArrowUp" && event.altKey)) act = goUp;
    else if (tabStop === undefined) return;
    else if (isCommand && key.toLowerCase() === "a") act = () => choose(shown.map(({ id }) => id), tabStop);
    else if (key === " ") act = () => toggle(tabStop);
    else if (key === "Enter") act = () => open(tabStop);
    else if (key === "F2") act = () => rename(tabStop);
    else if (key === "Delete" || key === "Backspace") act = () => remove(chosen.length ? chosen : [tabStop]);
    else if (key.startsWith("Arrow") || key === "Home" || key === "End") act = step;
    else if (key.length === 1 && !isCommand && !event.altKey) act = find;
    if (!act) return;
    event.preventDefault();
    act();
  }

  return { chosen, tabStop, setActive, rowOf, place, focus, choose, range, toggle, clear: () => choose([]), onKeyDown };
}
