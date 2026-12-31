import { type KeyboardEvent, type MouseEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import type { Filter, Target } from "@/components/presets/bulk-actions-server";

/** Some rows by id. With `all`, it is the other way around: everything that matches, without these. */
interface Selection {
  all: boolean;
  ids: ReadonlySet<string>;
}

const nothing: Selection = { all: false, ids: new Set() };

/** What is selected, on every page, and the ways to select it: one, a range with Shift, or by dragging over the boxes. */
export function useSelection(rows: { id: string }[], total: number, first: string[] = []) {
  const [selection, setSelection] = useState<Selection>(() => ({ all: false, ids: new Set(first) }));
  /** Where a range starts. */
  const anchor = useRef<string>(null);
  const isShift = useRef(false);
  const drag = useRef<{ from: number; on: boolean; before: Selection; moved: boolean }>(null);

  const isSelected = (id: string, { all, ids } = selection) => ids.has(id) !== all;

  function mark(ids: string[], on: boolean, base = selection) {
    const next = new Set(base.ids);
    for (const id of ids) {
      if (on === base.all) next.delete(id);
      else next.add(id);
    }
    setSelection({ all: base.all, ids: next });
  }

  const range = (a: number, b: number) => rows.slice(Math.min(a, b), Math.max(a, b) + 1).map(({ id }) => id);
  const indexOf = (target: EventTarget) => Number((target as Element).closest<HTMLElement>("[data-index]")?.dataset.index ?? -1);

  useEffect(() => {
    const stop = () => {
      if (drag.current && !drag.current.moved) drag.current = null;
      // The click comes after this, and it still has to know about the drag.
      else setTimeout(() => (drag.current = null));
    };
    window.addEventListener("pointerup", stop);
    return () => window.removeEventListener("pointerup", stop);
  }, []);

  return {
    count: selection.all ? total - selection.ids.size : selection.ids.size,
    isAll: selection.all,
    isSelected: (id: string) => isSelected(id),
    toggle(index: number, on: boolean) {
      const from = isShift.current ? rows.findIndex(({ id }) => id === anchor.current) : -1;
      mark(from < 0 ? [rows[index].id] : range(from, index), on);
      anchor.current = rows[index].id;
    },
    mark,
    selectAll: () => setSelection({ all: true, ids: new Set() }),
    select: (ids: string[]) => setSelection({ all: false, ids: new Set(ids) }),
    clear: () => setSelection(nothing),
    /** What the server gets. */
    target: (match: Filter): Target => (selection.all ? { match, except: [...selection.ids] } : { ids: [...selection.ids] }),

    /** For the table body. */
    handlers: {
      onPointerDown(event: PointerEvent) {
        isShift.current = event.shiftKey;
        const from = indexOf(event.target);
        // A finger scrolls the page, so only the mouse and the pen select by dragging.
        if (event.button || event.shiftKey || event.pointerType === "touch" || from < 0 || !(event.target as Element).closest("[data-check]")) return;
        drag.current = { from, on: !isSelected(rows[from].id), before: selection, moved: false };
      },
      onPointerMove(event: PointerEvent) {
        const now = drag.current;
        const to = indexOf(event.target);
        if (!now || to < 0 || (!now.moved && to === now.from)) return;
        now.moved = true;
        // From the first state each time, so going back takes rows out again.
        mark(range(now.from, to), now.on, now.before);
        anchor.current = rows[now.from].id;
      },
      onClickCapture(event: MouseEvent) {
        if (!drag.current?.moved) return;
        event.preventDefault();
        event.stopPropagation();
      },
      onKeyDown(event: KeyboardEvent<HTMLElement>) {
        isShift.current = event.shiftKey;
        const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
        const from = indexOf(event.target);
        if (!step || from < 0) return;
        const to = from + step;
        event.preventDefault();
        if (!rows[to]) return;
        event.currentTarget.querySelector<HTMLElement>(`[data-index="${to}"] [role=checkbox]`)?.focus();
        // With Shift, the next row becomes like this one.
        if (event.shiftKey) mark([rows[to].id], isSelected(rows[from].id));
      },
    },
  };
}
