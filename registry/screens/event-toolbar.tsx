"use client";

import { type ReactNode, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { EventIcon } from "@/components/presets/event-parts";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/presets/popover";
import { cn } from "@/lib/utils";

interface EventToolbarProps {
  /** The days or the month people look at. */
  title: string;
  /** What opens under the title, to go somewhere else. */
  picker: (close: () => void) => ReactNode;
  /** What gets the focus in the picker. */
  pickerFocus: string;
  isWide: boolean;
  /** Keeps the two arrows on a phone too. Only where they go on by what the title says, such as a month. */
  stepsOnPhone?: boolean;
  /** The names of the two arrows, such as ["Last week", "Next week"]. */
  steps: [string, string];
  onStep: (step: number) => void;
  /** Today is in view. */
  isNow: boolean;
  onToday: () => void;
  /** What Undo brings back. */
  undoText?: string;
  onUndo: () => void;
  noun: string;
  isReady: boolean;
  onAdd: () => void;
  /** The calendars to show and hide. */
  children: ReactNode;
}

/** The top of a calendar. The week and the month use the same one. */
export function EventToolbar({ title, picker, pickerFocus, isWide, stepsOnPhone = false, steps, onStep, isNow, onToday, undoText, onUndo, noun, isReady, onAdd, children }: EventToolbarProps) {
  const [isPicking, setIsPicking] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-x-1 gap-y-2 px-2 pt-2 pb-1 @2xl:px-4 @2xl:pt-4 @2xl:pb-3">
      <div className="flex min-w-0 items-center gap-x-1 @max-2xl:flex-1 @max-2xl:gap-x-0">
        <h1 className="min-w-0">
          <Popover open={isPicking} onOpenChange={setIsPicking}>
            <PopoverTrigger className="flex h-8 pointer-coarse:h-9 max-w-full cursor-pointer items-center gap-1.5 rounded-(--radius-button) px-2 text-lg font-semibold tracking-tight outline-ring transition-colors hover:bg-accent focus-visible:outline-2 data-popup-open:bg-accent @2xl:text-xl">
              <span className="truncate">{title}</span>
              <span className="sr-only">. Go somewhere else</span>
              <EventIcon path="m7 10 5 5 5-5" className="text-muted-foreground" />
            </PopoverTrigger>
            <PopoverContent ref={box} align="start" aria-label="Go to" className="w-auto p-3" initialFocus={() => box.current?.querySelector<HTMLElement>(pickerFocus)}>
              {picker(() => setIsPicking(false))}
            </PopoverContent>
          </Popover>
        </h1>
        {(isWide || stepsOnPhone) &&
          ([-1, 1] as const).map((step) => (
            <Button key={step} data-step={step} variant="ghost" size="icon" aria-label={steps[step < 0 ? 0 : 1]} onClick={() => onStep(step)} className="shrink-0 text-muted-foreground @max-2xl:w-8">
              <EventIcon path={step < 0 ? "m14 7-5 5 5 5" : "m10 7 5 5-5 5"} />
            </Button>
          ))}
      </div>
      <Button variant="secondary" size="sm" disabled={isNow} focusableWhenDisabled onClick={onToday} className="mx-1">
        Today
      </Button>
      <div className="flex min-w-0 @max-5xl:order-last @max-5xl:basis-full @5xl:mx-auto">{children}</div>
      <Button
        variant="ghost"
        size="icon"
        aria-label={undoText ? `Undo: ${undoText}` : "Undo"}
        title="Undo"
        disabled={!undoText}
        focusableWhenDisabled
        onClick={onUndo}
        // On a phone it is only there when there is something to undo, so the name of the month has room.
        className={cn("text-muted-foreground @2xl:@max-5xl:ml-auto", !undoText && "@max-2xl:hidden")}
      >
        <EventIcon path="M8 4 4 8l4 4M4 8h10a5.5 5.5 0 0 1 0 11H9" />
      </Button>
      <Button disabled={!isReady} onClick={onAdd} size={isWide ? "default" : "icon"} aria-label={`New ${noun}`} className="@max-2xl:mr-1">
        {isWide ? `New ${noun}` : <EventIcon path="M12 5v14M5 12h14" className="size-5" />}
      </Button>
    </div>
  );
}
