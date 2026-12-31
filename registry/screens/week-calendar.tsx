"use client";

import { type KeyboardEvent, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Calendar } from "@/components/presets/calendar";
import { addDays, getWeekStart } from "@/components/presets/calendar-dates";
import { EmptyState } from "@/components/presets/empty-state";
import { type CalendarEvent, dayOf, eventWriter, getWeek, isAllDay, lastDayOf, toMinutes, toMoment } from "@/components/presets/event-dates";
import { EventEditor } from "@/components/presets/event-editor";
import { useEventLift } from "@/components/presets/event-lift";
import { CalendarFilter, type EventCalendar, useIsWide } from "@/components/presets/event-parts";
import { type SaveEvent, useEvents } from "@/components/presets/event-state";
import { EventToolbar } from "@/components/presets/event-toolbar";
import { toast } from "@/components/presets/toast";
import { TopBar, type TopBarFrame } from "@/components/presets/top-bar";
import { useWeekDrag } from "@/components/presets/week-calendar-drag";
import { type Spot, WeekCalendarGrid } from "@/components/presets/week-calendar-grid";
import { WeekCalendarStrip } from "@/components/presets/week-calendar-strip";

// What one event is called on the buttons.
const noun = "meeting";
// Your server can give it another id later. Then map one to the other in onSave.
const newId = () => `new-${Date.now()}`;

/** Working hours for the day people look at first: the calendar scrolls there, and marks nothing before it. */
const openFrom = 8;
export interface WeekCalendarProps extends TopBarFrame {
  /** The events to start with. They are read once, when loading is over. Leave them out while you load. */
  events?: CalendarEvent[];
  /** Leave them out while you load. */
  calendars?: EventCalendar[];
  /** The time it is now, such as "2026-03-11T10:40". It draws the line, and the week opens on this day. */
  now: string;
  /** Where the times are, for the nights when the clock changes. */
  timeZone: string;
  loading?: boolean;
  /** Shows a message with a button to try again. */
  onRetry?: () => void;
  /** Saves one change. Throw an error when it did not work. */
  onSave: SaveEvent;
  locale?: string;
  /** 0 is Sunday, 1 is Monday. Follows the locale when left out. */
  weekStartsOn?: number;
}

const none: EventCalendar[] = [];

/** A week of appointments. People drag over empty time to make one, and the others move aside. */
export function WeekCalendar({
  events: start,
  calendars = none,
  now,
  timeZone,
  loading: isLoading = false,
  onRetry,
  onSave,
  locale = "en-US",
  weekStartsOn = getWeekStart(locale),
  ...frame
}: WeekCalendarProps) {
  const isMissing = !start || calendars === none;
  const loading = isLoading || (isMissing && !onRetry);
  const { events, apply, undo, canUndo } = useEvents(start ?? [], isLoading || isMissing, onSave);
  const [date, setDate] = useState(dayOf(now));
  const [hidden, setHidden] = useState<string[]>([]);
  /** The event in the form. Without `before` it is new. */
  const [editing, setEditing] = useState<{ event: CalendarEvent; before?: CalendarEvent }>();
  const [tabStop, setTabStop] = useState<string>();
  const [spot, setSpot] = useState<Spot>({ date: dayOf(now), from: 13 * 60, minutes: 60 });
  const [message, setMessage] = useState("");

  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const nextFocus = useRef<string>(undefined);
  const isWide = useIsWide(root, 672) ?? true;
  const writer = useMemo(() => eventWriter(locale), [locale]);
  const days = useMemo(() => (isWide ? getWeek(date, weekStartsOn) : [date]), [isWide, date, weekStartsOn]);

  const drag = useWeekDrag({
    scroller,
    days,
    makeNew: (from, to) => ({ id: newId(), title: "", calendar: calendars.find(({ id }) => !hidden.includes(id))?.id ?? calendars[0]?.id ?? "", start: from, end: to }),
    // The click that ends the drag must not count as a click next to the form.
    onNew: (event) => setTimeout(() => setEditing({ event })),
    onDrop: (before, after) => {
      nextFocus.current = after.id;
      save(before, after);
    },
    writeTimes: (event) => (isAllDay(event) ? "All day" : writer.writeTimes(event.start, event.end)),
  });

  const { lifted, lift, cancel, onLiftedKey } = useEventLift({
    moves: { ArrowUp: [0, -15], ArrowDown: [0, 15], ArrowLeft: [-1, 0], ArrowRight: [1, 0] },
    writer,
    onSave: save,
    onSay: setMessage,
    onStep: (event) => {
      nextFocus.current = event.id;
      if (!days.includes(dayOf(event.start))) setDate(dayOf(event.start));
    },
  });

  const active = drag.preview?.event ?? editing?.event ?? lifted;
  const visible = useMemo(() => {
    const shown = events.filter(({ id, calendar }) => id !== active?.id && !hidden.includes(calendar));
    return active ? [...shown, active] : shown;
  }, [events, hidden, active]);
  const inView = visible.filter((event) => dayOf(event.start) <= days[days.length - 1] && lastDayOf(event) >= days[0]);
  const stop = inView.some(({ id }) => id === tabStop) ? tabStop : inView.reduce<CalendarEvent | undefined>((first, event) => (!first || event.start < first.start ? event : first), undefined)?.id;

  const findEvent = (id: string) => root.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`) ?? null;
  const findSpot = () => root.current?.querySelector<HTMLElement>("[data-spot]") ?? null;

  // The day starts with the working hours in view.
  useLayoutEffect(() => {
    const element = scroller.current;
    const hours = element?.querySelector<HTMLElement>("[data-hours]");
    if (element && hours) element.scrollTop = (hours.offsetHeight * (openFrom - 0.25)) / 24;
  }, [loading, onRetry, isWide]);

  // An event that moves to another day is drawn again. It keeps the focus.
  useLayoutEffect(() => {
    if (nextFocus.current === undefined) return;
    const element = nextFocus.current === "spot" ? findSpot() : findEvent(nextFocus.current);
    if (!element) return;
    nextFocus.current = undefined;
    element.focus({ preventScroll: true });
    element.scrollIntoView({ block: "nearest" });
  });

  function save(before: CalendarEvent | undefined, after: CalendarEvent) {
    const name = `“${after.title}”`;
    const isMoved = before && (before.start !== after.start || before.end !== after.end);
    const text = before ? (isMoved ? `Moved ${name} to ${writer.writeWhen(after, writer.shortDay)}` : `Changed ${name}`) : `Added ${name}, ${writer.writeWhen(after, writer.shortDay)}`;
    setMessage(text);
    setTabStop(after.id);
    // What people just made must not be hidden.
    setHidden((all) => all.filter((id) => id !== after.calendar));
    apply({ before, after, text });
  }

  function saveForm() {
    if (!editing) return;
    const { event, before } = editing;
    setEditing(undefined);
    if (!before || JSON.stringify(before) !== JSON.stringify(event)) save(before, { ...event, title: event.title.trim() });
  }

  function remove(event: CalendarEvent) {
    const order = [...inView].sort((a, b) => a.start.localeCompare(b.start));
    const at = order.findIndex(({ id }) => id === event.id);
    const next = order[at + 1] ?? order[at - 1];
    nextFocus.current = next?.id ?? "spot";
    setTabStop(next?.id);
    setEditing(undefined);
    const change = { before: events.find(({ id }) => id === event.id), text: `Deleted “${event.title}”` };
    apply(change);
    toast(change.text, { action: { label: "Undo", onClick: () => goBack(change) } });
  }

  function goBack(change = canUndo) {
    const done = undo(change);
    if (!done) return;
    setMessage(`Undone: ${done.text}`);
    if (done.before) {
      show(dayOf(done.before.start));
      nextFocus.current = done.before.id;
    } else nextFocus.current = "spot";
  }

  /** Goes to a day. On a wide screen, that is the week around it. */
  function show(next: string) {
    setDate(next);
    setSpot((now) => ({ ...now, date: next }));
  }

  function goBy(step: number) {
    const next = addDays(date, step * (isWide ? 7 : 1));
    show(next);
    setMessage(isWide ? writer.range(getWeek(next, weekStartsOn)[0], getWeek(next, weekStartsOn)[6]) : writer.longDay(next));
  }

  function add(at: Spot = spot) {
    const from = toMinutes(at.date) + at.from;
    setEditing({ event: { id: newId(), title: "", calendar: calendars.find(({ id }) => !hidden.includes(id))?.id ?? calendars[0]?.id ?? "", start: toMoment(from), end: toMoment(from + at.minutes) } });
  }

  /** The keys that work on an event and on an empty place. */
  function onPageKey(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return false;
    if (event.key === "PageDown" || event.key === "PageUp") goBy(event.key === "PageDown" ? 1 : -1);
    else if (event.key.toLowerCase() === "t") show(dayOf(now));
    else return false;
    event.preventDefault();
    nextFocus.current = "spot";
    return true;
  }

  function onSpotKey(event: KeyboardEvent) {
    if (onPageKey(event)) return;
    const arrows: Record<string, [days: number, minutes: number]> = { ArrowUp: [0, -30], ArrowDown: [0, 30], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    const arrow = arrows[event.key];
    if (!arrow || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    const next = { ...spot };
    if (event.shiftKey) next.minutes = Math.min(Math.max(spot.minutes + arrow[1], 30), 1440 - spot.from);
    else {
      next.date = addDays(spot.date, arrow[0]);
      next.from = Math.min(Math.max(spot.from + arrow[1], 0), 1440 - spot.minutes);
    }
    setSpot(next);
    if (!days.includes(next.date)) setDate(next.date);
    nextFocus.current = "spot";
    const from = toMinutes(next.date) + next.from;
    setMessage(`${writer.longDay(next.date)}, ${writer.writeTimes(toMoment(from), toMoment(from + next.minutes))}`);
  }

  function onEventKey(key: KeyboardEvent, event: CalendarEvent) {
    if (onLiftedKey(key) || onPageKey(key) || key.metaKey || key.ctrlKey || key.altKey) return;
    if (key.key === " ") lift(event);
    else if (key.key === "Delete" || key.key === "Backspace") remove(event);
    else if (key.key.startsWith("Arrow")) {
      const order = [...inView].sort((a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id));
      const day = dayOf(event.start);
      const time = event.start.slice(11);
      const far = (other: CalendarEvent) => Math.abs(toMinutes(`2000-01-01T${other.start.slice(11) || "00:00"}`) - toMinutes(`2000-01-01T${time || "00:00"}`));
      const at = order.findIndex(({ id }) => id === event.id);
      let next: CalendarEvent | undefined;
      if (key.key === "ArrowDown") next = order[at + 1];
      else if (key.key === "ArrowUp") next = order[at - 1];
      else {
        // The closest day on that side with something in it, and there what starts at about the same time.
        const others = order.filter((other) => (key.key === "ArrowRight" ? dayOf(other.start) > day : dayOf(other.start) < day));
        const side = key.key === "ArrowRight" ? others[0] : others.at(-1);
        next = side && others.filter((other) => dayOf(other.start) === dayOf(side.start)).reduce((best, other) => (far(other) < far(best) ? other : best));
      }
      if (next) nextFocus.current = next.id;
      setTabStop(next?.id ?? event.id);
    } else return;
    key.preventDefault();
  }

  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.shiftKey || event.key.toLowerCase() !== "z") return;
      // In a text, these keys undo the typing.
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea")) return;
      event.preventDefault();
      if (!lifted && !editing && !drag.preview) goBack();
    }
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  });

  return (
    <TopBar {...frame}>
      {/* The bar on top is 3.5rem high, and so is the one at the bottom on phones. */}
      <div ref={root} className="flex h-[calc(100dvh-7rem-1px-env(safe-area-inset-bottom))] flex-col @2xl:h-[calc(100dvh-3.5rem)] @2xl:bg-muted @2xl:dark:bg-background">
        <EventToolbar
          title={isWide ? writer.range(days[0], days[6]) : writer.month(date)}
          pickerFocus="[data-date][tabindex='0']"
          picker={(close) => (
            <Calendar
              value={date}
              locale={locale}
              weekStartsOn={weekStartsOn}
              onValueChange={(next) => {
                show(next);
                close();
              }}
            />
          )}
          isWide={isWide}
          steps={["Last week", "Next week"]}
          onStep={goBy}
          isNow={days.includes(dayOf(now))}
          onToday={() => show(dayOf(now))}
          undoText={canUndo?.text}
          onUndo={() => goBack()}
          noun={noun}
          isReady={!loading && !onRetry}
          onAdd={() => add({ ...spot, date: days.includes(spot.date) ? spot.date : date })}
        >
          <CalendarFilter calendars={calendars} hidden={hidden} onHiddenChange={setHidden} />
        </EventToolbar>
        {!isWide && <WeekCalendarStrip date={date} today={dayOf(now)} events={events} calendars={calendars} weekStartsOn={weekStartsOn} writer={writer} onShow={show} />}

        {onRetry && !loading ? (
          <EmptyState kind="error" as="h2" title="The meetings did not load" description="Check your connection and try again." action={<Button onClick={onRetry}>Try again</Button>} className="m-auto" />
        ) : (
          <WeekCalendarGrid
            scroller={scroller}
            days={days}
            events={visible}
            loading={loading}
            isWide={isWide}
            now={now}
            timeZone={timeZone}
            hint={visible.length || events.length ? undefined : `${isWide ? "Drag over a free time" : "Hold a free time"} to add the first ${noun}`}
            spot={spot}
            onSpotKey={onSpotKey}
            onAdd={() => add()}
            onSwipe={goBy}
            onPointerDown={(event, all) => {
              // This press closes the form. It must not make something new.
              if (!editing) drag.onPointerDown(event, all);
            }}
            calendars={calendars}
            writer={writer}
            tabStop={stop}
            active={active?.id}
            isDragging={drag.preview?.kind === "move"}
            onOpen={(event) => {
              if (drag.isAfterDrag() || editing || lifted) return;
              const saved = events.find(({ id }) => id === event.id);
              if (saved) setEditing({ event: saved, before: saved });
            }}
            onFocus={(event) => setTabStop(event.id)}
            onBlur={() => {
              // Focus went somewhere else while the event was up.
              requestAnimationFrame(() => {
                if (lifted && !findEvent(lifted.id)?.matches(":focus")) cancel();
              });
            }}
            onKeyDown={onEventKey}
          />
        )}
        <p id="week-calendar-keys" hidden>
          Press Enter to open, Space to move, Delete to delete, and the arrow keys to go to other events.
        </p>
        <p id="week-calendar-spot-keys" hidden>
          Use the arrow keys to go to another time, hold Shift to make it longer, and press Enter to add something here.
        </p>
        <p role="status" className="sr-only">
          {message}
        </p>
      </div>
      <EventEditor
        event={editing?.event}
        isNew={!editing?.before}
        noun={noun}
        calendars={calendars}
        isWide={isWide}
        anchor={() => (editing ? findEvent(editing.event.id) : null)}
        writer={writer}
        locale={locale}
        weekStartsOn={weekStartsOn}
        timeZone={timeZone}
        onChange={(event) => {
          setEditing((now) => now && { ...now, event });
          if (!days.includes(dayOf(event.start))) setDate(dayOf(event.start));
        }}
        onSave={saveForm}
        onCancel={() => {
          setEditing(undefined);
          if (editing?.before && !days.includes(dayOf(editing.before.start))) show(dayOf(editing.before.start));
        }}
        onDelete={() => editing?.before && remove(editing.before)}
        focusAfter={() => (nextFocus.current ? null : ((tabStop && findEvent(tabStop)) || findSpot()))}
      />
    </TopBar>
  );
}
