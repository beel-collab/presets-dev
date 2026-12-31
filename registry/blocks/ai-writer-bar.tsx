"use client";

import { type KeyboardEvent, type RefObject, useEffect, useRef } from "react";
import { Button } from "@/components/presets/button";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { cn } from "@/lib/utils";

export interface WriterBarProps {
  /** What people can ask for with one press. */
  wishes: string[];
  wish: string;
  onWishChange: (wish: string) => void;
  onAsk: (wish: string) => void;
  onStop: () => void;
  onClose: () => void;
  working: boolean;
  /** Why there is no change, such as an error. */
  note?: { text: string; isError?: boolean };
  /** The page it lies on. It finds the marked words in there. */
  page: RefObject<HTMLElement | null>;
}

/** Lies under the chosen words. People press a wish or write their own. */
export function WriterBar({ wishes, wish, onWishChange, onAsk, onStop, onClose, working, note, page }: WriterBarProps) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function place() {
      const bar = root.current;
      const lines = page.current?.querySelector("mark")?.getClientRects();
      if (!bar || !lines?.length || !page.current) return;
      const around = page.current.getBoundingClientRect();
      const [first, last] = [lines[0], lines[lines.length - 1]];
      const start = lines.length > 1 ? around.left : first.left;
      bar.style.top = `${last.bottom - around.top + 10}px`;
      bar.style.left = `${Math.max(0, Math.min(start - around.left - 12, around.width - bar.offsetWidth))}px`;
    }
    place();
    const observer = new ResizeObserver(place);
    if (page.current) observer.observe(page.current);
    return () => observer.disconnect();
  });

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    if (working) onStop();
    else onClose();
  }

  return (
    <div
      ref={root}
      role="group"
      aria-label="Change the chosen words"
      data-writer-bar
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="absolute z-10 w-96 max-w-full rounded-xl border border-transparent bg-popover shadow-(--shadow-popup) text-sm text-popover-foreground outline-none transition-[opacity,translate] duration-150 motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0"
    >
      {working ? (
        <div className="flex h-11 items-center justify-between gap-3 pr-2 pl-4">
          <TextShimmer>{`${wish || "Rewriting"}`}</TextShimmer>
          <Button data-stop variant="ghost" size="sm" onClick={onStop}>
            Stop
          </Button>
        </div>
      ) : (
        <>
          <form
            className="flex h-11 items-center gap-1 pr-2 pl-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (wish.trim()) onAsk(wish.trim());
            }}
          >
            <input
              value={wish}
              onChange={(event) => onWishChange(event.target.value)}
              aria-label="How should these words change?"
              placeholder="Say how it should change"
              autoComplete="off"
              className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground sm:text-sm"
            />
            <Button type="submit" size="icon" aria-label="Rewrite" disabled={!wish.trim()} focusableWhenDisabled className="size-8 rounded-full">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 19V5m-6 6 6-6 6 6" />
              </svg>
            </Button>
          </form>
          <p role={note?.isError ? "alert" : "status"} className={cn("px-4 pb-2.5 empty:hidden", note?.isError ? "text-destructive" : "text-muted-foreground")}>
            {note?.text}
          </p>
          <div className="flex flex-wrap gap-1.5 px-3 pt-0.5 pb-3">
            {wishes.map((one) => (
              <Button
                key={one}
                variant="secondary"
                size="sm"
                className="h-7 rounded-full px-3 font-normal pointer-coarse:h-10 pointer-coarse:px-3"
                onClick={() => onAsk(one)}
              >
                {one}
              </Button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
