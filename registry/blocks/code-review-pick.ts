"use client";

import { type KeyboardEvent, type MouseEvent, type PointerEvent, useEffect, useRef } from "react";
import { numberNear, type Row } from "@/components/presets/code-review-lines";
import type { ReviewPlace } from "@/components/presets/code-review-types";

/** Lines someone is choosing. It grows from `start` to the line they are at now. */
export interface Picked extends ReviewPlace {
  start: number;
  /** The mouse button is still down. */
  isDragging?: boolean;
}

interface Options {
  path: string;
  rows: Row[];
  picked?: Picked;
  onPick: (picked: Picked | undefined) => void;
  /** Opens the box to write in. */
  onWrite: (place: ReviewPlace) => void;
}

const keyOf = (target: EventTarget | null) => (target as Element | null)?.closest?.("[data-line]")?.getAttribute("data-line");

/** Picks lines with a mouse, a finger or the keyboard. Put the result on the box around the lines. */
export function usePickLines({ path, rows, picked, onPick, onWrite }: Options) {
  const drag = useRef<AbortController>(null);
  const pointer = useRef("");
  useEffect(() => () => drag.current?.abort(), []);

  function pick(key: string, from?: Picked, isDragging = false): Picked | undefined {
    const index = rows.findIndex((row) => row.key === key);
    if (index < 0) return from;
    // Comments on a removed line belong to the old text, all others to the new one.
    const side = from?.side ?? (rows[index].kind === "removed" ? "before" : "after");
    const number = numberNear(rows, index, side);
    if (number === undefined) return from;
    const start = from?.start ?? number;
    return { path, side, start, from: Math.min(start, number), to: Math.max(start, number), isDragging };
  }

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    pointer.current = event.pointerType;
    const key = keyOf(event.target);
    if (!key || event.pointerType === "touch" || event.button !== 0 || !(event.target as Element).closest("button")) return;
    let now = pick(key, event.shiftKey ? picked : undefined, true);
    onPick(now);
    drag.current?.abort();
    const { signal } = (drag.current = new AbortController());
    const box = event.currentTarget;
    addEventListener(
      "pointermove",
      (move) => {
        const over = document.elementFromPoint(move.clientX, move.clientY);
        const at = box.contains(over) && keyOf(over);
        if (at) onPick((now = pick(at, now, true)));
      },
      { signal },
    );
    addEventListener("pointercancel", () => {
      drag.current?.abort();
      onPick(undefined);
    }, { signal });
    addEventListener("pointerup", () => {
      drag.current?.abort();
      if (now) onWrite(now);
    }, { signal });
  }

  function onClick(event: MouseEvent<HTMLElement>) {
    const key = keyOf(event.target);
    const by = pointer.current;
    pointer.current = "";
    if (!key) return;
    const line = pick(key);
    if (by === "touch") {
      // A long press selects text, and that must not pick a line.
      if (!getSelection()?.isCollapsed) return;
      const isSame = picked && picked.from === picked.to && line?.side === picked.side && line.from === picked.from;
      onPick(isSame ? undefined : pick(key, picked));
    } else if (!by && line) {
      // Enter, Space or a screen reader.
      const isPicked = picked?.side === line.side && line.from >= picked.from && line.from <= picked.to;
      onWrite(isPicked ? picked : line);
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const key = keyOf(event.target);
    if (!key || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "Enter" || event.key === " ") pointer.current = "";
    if (event.key === "Escape" && picked) return onPick(undefined);
    const lines = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-line]")];
    const at = lines.findIndex((line) => line.dataset.line === key);
    const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: lines.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const line = lines[next];
    if (!line) return;
    if (event.shiftKey) onPick(pick(line.dataset.line!, picked ?? pick(key)));
    else if (picked) onPick(undefined);
    line.querySelector("button")?.focus();
  }

  return { onPointerDown, onClick, onKeyDown };
}
