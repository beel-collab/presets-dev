"use client";

import { type RefObject, useEffect, useEffectEvent, useState } from "react";

export interface FileDrag {
  /** How many files. 0 when the browser does not say. */
  count: number;
  /** The types, such as "image/png". They can be empty. */
  types: string[];
  /** Whether the pointer is on the drop area itself. */
  over: boolean;
}

interface Options {
  /** Takes files that are dropped or pasted anywhere on the page, not only on the area. */
  wholePage: boolean;
  disabled: boolean;
  /** `point` is where they were dropped. */
  onFiles: (files: File[], point?: { x: number; y: number }) => void;
}

/** Follows files that are dragged over the page, and takes the ones that are dropped or pasted. */
export function useFileDrop(area: RefObject<HTMLElement | null>, { wholePage, disabled, onFiles }: Options) {
  const [drag, setDrag] = useState<FileDrag>();
  const takeFiles = useEffectEvent(onFiles);

  useEffect(() => {
    if (disabled) return;
    const isOver = (event: DragEvent) => Boolean(area.current?.contains(event.target as Node));

    function move(event: DragEvent) {
      if (!event.dataTransfer?.types.includes("Files")) return;
      const over = isOver(event);
      if (!wholePage && !over) return setDrag(undefined);
      // Without this the browser opens the file instead.
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
      const files = [...event.dataTransfer.items].filter(({ kind }) => kind === "file");
      setDrag((now) => (now && now.over === over && now.count === files.length ? now : { over, count: files.length, types: files.map(({ type }) => type) }));
    }
    function leave(event: DragEvent) {
      // No related target means that the files left the window.
      if (!event.relatedTarget) setDrag(undefined);
    }
    function drop(event: DragEvent) {
      setDrag(undefined);
      if (!event.dataTransfer?.files.length || event.defaultPrevented || (!wholePage && !isOver(event))) return;
      event.preventDefault();
      takeFiles([...event.dataTransfer.files], { x: event.clientX, y: event.clientY });
    }
    function paste(event: ClipboardEvent) {
      const files = [...(event.clipboardData?.files ?? [])];
      const mine = wholePage || area.current?.contains(event.target as Node);
      if (!files.length || event.defaultPrevented || !mine) return;
      event.preventDefault();
      takeFiles(files);
    }

    const controller = new AbortController();
    const { signal } = controller;
    window.addEventListener("dragover", move, { signal });
    window.addEventListener("dragleave", leave, { signal });
    window.addEventListener("drop", drop, { signal });
    window.addEventListener("paste", paste, { signal });
    return () => controller.abort();
  }, [area, wholePage, disabled]);

  return disabled ? undefined : drag;
}
