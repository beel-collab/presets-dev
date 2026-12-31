"use client";

import { useEffect, useRef, useState } from "react";
import type { CalendarEvent } from "@/components/presets/event-dates";
import { toast } from "@/components/presets/toast";

export interface EventChange {
  /** Missing for a new event. */
  before?: CalendarEvent;
  /** Missing for a deleted event. */
  after?: CalendarEvent;
  /** What happened, such as "Moved “Wheel for beginners”". */
  text: string;
}
/** Saves one change, such as with fetch(`/api/events/${change.after?.id}`). Throw an error when it did not work. */
export type SaveEvent = (change: EventChange) => Promise<unknown>;

interface Work {
  /** What the server has. */
  saved?: CalendarEvent;
  /** Goes up with every change, so an old answer is not mistaken for a new one. */
  version: number;
  last: Promise<void>;
}

/** The events. A change shows at once, is saved after that, and goes back when it could not be saved. */
export function useEvents(start: CalendarEvent[], loading: boolean, onSave: SaveEvent) {
  const [events, setEvents] = useState(start);
  const [past, setPast] = useState<EventChange[]>([]);
  // A message can offer Undo long after it was drawn, so it looks here.
  const latestPast = useRef(past);
  useEffect(() => {
    latestPast.current = past;
  }, [past]);
  const work = useRef(new Map<string, Work>());

  const [wasLoading, setWasLoading] = useState(loading);
  if (wasLoading !== loading) {
    setWasLoading(loading);
    if (!loading) setEvents(start);
  }

  function put(id: string, event?: CalendarEvent) {
    setEvents((all) => {
      const others = all.filter((one) => one.id !== id);
      return event ? [...others, event] : others;
    });
  }

  function send(change: EventChange) {
    const id = (change.after ?? change.before)?.id;
    if (!id) return;
    put(id, change.after);
    const own = work.current.get(id) ?? { saved: change.before, version: 0, last: Promise.resolve() };
    work.current.set(id, own);
    const version = ++own.version;
    // Changes to one event wait for each other, so the last one also arrives last.
    own.last = own.last.then(async () => {
      try {
        await onSave(change);
        own.saved = change.after;
      } catch {
        // A newer change is on its way and carries the whole event, so this one no longer matters.
        if (own.version !== version) return;
        put(id, own.saved);
        setPast((all) => all.filter((one) => one !== change));
        toast(`Not saved: ${change.text}`, {
          type: "error",
          description: "The calendar shows what it was before.",
          action: { label: "Try again", onClick: () => apply({ ...change, before: own.saved }) },
        });
      }
    });
  }

  /** Everything that changes an event goes through here, so everything can be undone. */
  function apply(change: EventChange) {
    setPast((all) => [...all.slice(-49), change]);
    send(change);
  }

  function undo(change = latestPast.current.at(-1)) {
    // It may be undone already, or it was never saved.
    if (!change || !latestPast.current.includes(change)) return;
    setPast((all) => all.filter((one) => one !== change));
    send({ before: change.after, after: change.before, text: `Undone: ${change.text}` });
    return change;
  }

  return { events, apply, undo, canUndo: past.at(-1) };
}
