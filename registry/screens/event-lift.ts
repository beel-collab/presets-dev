"use client";

import { type KeyboardEvent, useState } from "react";
import { type CalendarEvent, type EventWriter, isAllDay, lengthOf, moveEvent } from "@/components/presets/event-dates";

interface Options {
  /** What each arrow key does, in days and minutes. */
  moves: Record<string, [days: number, minutes: number]>;
  writer: EventWriter;
  onSave: (before: CalendarEvent, after: CalendarEvent) => void;
  /** Called after each step, to keep the event in view and give it the focus again. */
  onStep: (event: CalendarEvent) => void;
  /** What screen readers should say. */
  onSay: (text: string) => void;
}

/** Moves events with the keys: Space lifts, the arrows move, Shift with an arrow changes the length, Space puts down. */
export function useEventLift({ moves, writer, onSave, onStep, onSay }: Options) {
  const [lifted, setLifted] = useState<{ event: CalendarEvent; before: CalendarEvent }>();

  function lift(event: CalendarEvent) {
    setLifted({ event, before: event });
    onSay(`“${event.title}” lifted. ${writer.writeWhen(event)}. Move it with the arrow keys, or hold Shift to change how long it is. Press Space to put it down or Escape to cancel.`);
  }

  function cancel() {
    if (!lifted) return;
    setLifted(undefined);
    onSay(`“${lifted.before.title}” stays where it was.`);
  }

  /** Returns true when a lifted event used the key. */
  function onLiftedKey(key: KeyboardEvent) {
    if (!lifted || key.key === "Tab") return false;
    const { event, before } = lifted;
    const step = moves[key.key];
    key.preventDefault();
    key.stopPropagation();
    if (key.key === "Escape") {
      cancel();
      onStep(before);
    } else if (key.key === " " || key.key === "Enter") {
      if (event.start === before.start && event.end === before.end) cancel();
      else {
        setLifted(undefined);
        onSave(before, event);
      }
      onStep(event);
    } else if (step) {
      const [days, minutes] = step;
      const next = moveEvent(event, days, minutes);
      const after = key.shiftKey ? { ...event, end: next.end } : next;
      // It cannot end before it starts.
      if (isAllDay(after) ? after.end < after.start : lengthOf(after) < 15) return true;
      setLifted({ event: after, before });
      onSay(writer.writeWhen(after));
      onStep(after);
    }
    return true;
  }

  return { lifted: lifted?.event, lift, cancel, onLiftedKey };
}
