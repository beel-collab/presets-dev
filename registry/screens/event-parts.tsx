"use client";

import { type RefObject, useLayoutEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** The soft fill, the text and the strong left edge of an event. */
export const eventLooks = {
  blue: "border-info bg-blue-soft text-blue-ink",
  orange: "border-chart-2 bg-orange-soft text-orange-ink",
  purple: "border-chart-3 bg-purple-soft text-purple-ink",
  green: "border-chart-4 bg-green-soft text-green-ink",
  pink: "border-chart-5 bg-pink-soft text-pink-ink",
  teal: "border-chart-6 bg-teal-soft text-teal-ink",
  // For time that is not work, such as days off.
  stripe:
    "border-muted-foreground bg-muted bg-[repeating-linear-gradient(-45deg,color-mix(in_oklab,var(--foreground)_4%,transparent)_0_4px,transparent_4px_9px)] text-foreground",
};

/** The same colors at full strength, for dots and thin lines. */
export const eventColors = {
  blue: "bg-info",
  orange: "bg-chart-2",
  purple: "bg-chart-3",
  green: "bg-chart-4",
  pink: "bg-chart-5",
  teal: "bg-chart-6",
  stripe: "bg-muted-foreground",
};

export interface EventCalendar {
  id: string;
  /** A person, a room or a subject. */
  name: string;
  look: keyof typeof eventLooks;
}

/** Whether an element is at least this wide, or this high. Known before the first paint, so nothing jumps. */
export function useIsWide(ref: RefObject<HTMLElement | null>, size: number, side: "clientWidth" | "clientHeight" = "clientWidth") {
  const [isWide, setIsWide] = useState<boolean>();
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => element[side] && setIsWide(element[side] >= size);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, size, side]);
  return isWide;
}

export function EventSwatch({ look, className }: { look: EventCalendar["look"]; className?: string }) {
  return <span aria-hidden="true" className={cn("inline-block size-2.5 shrink-0 rounded-full", eventColors[look], className)} />;
}

interface CalendarFilterProps {
  calendars: EventCalendar[];
  hidden: string[];
  onHiddenChange: (hidden: string[]) => void;
  className?: string;
}

/** One button for each calendar, to show and hide it. */
export function CalendarFilter({ calendars, hidden, onHiddenChange, className }: CalendarFilterProps) {
  return (
    <div role="group" aria-label="Calendars to show" className={cn("flex min-w-0 gap-1 overflow-x-auto [scrollbar-width:none]", className)}>
      {calendars.map(({ id, name, look }) => {
        const isShown = !hidden.includes(id);
        return (
          <button
            key={id}
            type="button"
            aria-pressed={isShown}
            onClick={() => onHiddenChange(isShown ? [...hidden, id] : hidden.filter((other) => other !== id))}
            className="flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-(--radius-button) px-2.5 text-sm whitespace-nowrap text-muted-foreground outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 aria-pressed:text-foreground pointer-coarse:h-10"
          >
            {isShown ? <EventSwatch look={look} /> : <span aria-hidden="true" className="size-2.5 rounded-full inset-ring inset-ring-muted-foreground" />}
            {name}
          </button>
        );
      })}
    </div>
  );
}

export function EventIcon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
