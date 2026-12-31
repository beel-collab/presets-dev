"use client";

import { type KeyboardEvent, useEffect, useRef } from "react";
import type { Moment } from "@/components/presets/date-time-picker-zone";
import { cn } from "@/lib/utils";

export interface TimeChoice {
  moment: Partial<Moment> & { time: string };
  taken: boolean;
  /** Tells two times apart that read the same. */
  note?: string;
}

interface TimeListProps {
  choices: TimeChoice[];
  shown: Partial<Moment> | null;
  /** Where the list opens. */
  start: string;
  write: (time: string) => string;
  onPick: (moment: TimeChoice["moment"]) => void;
}

/** The times next to the calendar. */
export function TimeList({ choices, shown, start, write, onPick }: TimeListProps) {
  const list = useRef<HTMLDivElement>(null);
  const opened = useRef(false);
  const isPicked = ({ moment }: TimeChoice) => moment.time === shown?.time && moment.offset === shown.offset;
  const picked = choices.findIndex((choice) => isPicked(choice) && !choice.taken);
  const next = choices.findIndex(({ moment, taken }) => moment.time >= start && !taken);
  // The time itself, or the first one after it that is open.
  const near = picked >= 0 ? picked : next >= 0 ? next : choices.length - 1;
  const day = shown?.date;

  useEffect(() => {
    const box = list.current;
    const option = box?.children[near] as HTMLElement | undefined;
    if (!box || !option || box.contains(document.activeElement)) return;
    const smooth = opened.current && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    opened.current = true;
    // In the middle, and moved a little so that the last row is cut in half. That shows that the list goes on.
    const row = option.offsetHeight || 1;
    const top = option.offsetTop - (box.clientHeight - row) / 2;
    const end = (top + box.clientHeight - (box.firstElementChild as HTMLElement).offsetTop) / row;
    box.scrollTo({ top: top + (Math.floor(end) + 0.5 - end) * row, behavior: smooth ? "smooth" : "instant" });
  }, [near, day]);

  function move(event: KeyboardEvent<HTMLDivElement>) {
    const options = [...event.currentTarget.children] as HTMLElement[];
    const now = options.indexOf(event.target as HTMLElement);
    const next = { ArrowDown: now + 1, ArrowUp: now - 1, PageDown: now + 6, PageUp: now - 6, Home: 0, End: options.length - 1 }[event.key];
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (now >= 0 && !choices[now].taken) onPick(choices[now].moment);
    }
    if (next === undefined) return;
    event.preventDefault();
    options[Math.min(Math.max(next, 0), options.length - 1)]?.focus();
  }

  if (!choices.length) {
    return <p className="p-3 text-pretty text-muted-foreground">No open times on this day. Choose another day.</p>;
  }

  return (
    <div
      ref={list}
      role="listbox"
      aria-label="Times"
      // Firefox gives a box that scrolls a stop of its own for the Tab key.
      tabIndex={-1}
      onKeyDown={move}
      className="relative min-h-0 flex-1 scroll-py-1 outline-hidden overflow-y-auto overscroll-contain p-1"
    >
      {choices.map((choice, position) => {
        const { moment, taken, note } = choice;
        const selected = isPicked(choice);
        return (
          <div
            key={`${moment.time}${moment.offset ?? ""}`}
            role="option"
            tabIndex={position === near ? 0 : -1}
            aria-selected={selected}
            aria-disabled={taken || undefined}
            onClick={() => !taken && onPick(moment)}
            className={cn(
              "flex items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-base tabular-nums outline-hidden select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:text-sm pointer-coarse:py-2.5",
              taken ? "cursor-not-allowed text-muted-foreground/60 line-through" : "cursor-pointer hover:bg-accent focus-visible:bg-accent",
              selected && !taken && "bg-primary font-semibold text-primary-foreground hover:bg-primary focus-visible:bg-primary",
            )}
          >
            {write(moment.time)}
            {note && <span className={cn("text-xs text-muted-foreground", selected && "text-primary-foreground")}>{note}</span>}
          </div>
        );
      })}
    </div>
  );
}
