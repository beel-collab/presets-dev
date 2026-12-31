"use client";

import { type KeyboardEvent, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AppSidebar, type AppSidebarFrame } from "@/components/presets/app-sidebar";
import { Button } from "@/components/presets/button";
import { addDays, addMonths, getWeekday, getWeekStart } from "@/components/presets/calendar-dates";
import { EmptyState } from "@/components/presets/empty-state";
import { byStart, type CalendarEvent, dayOf, eventWriter, lastDayOf } from "@/components/presets/event-dates";
import { EventEditor } from "@/components/presets/event-editor";
import { useEventLift } from "@/components/presets/event-lift";
import { CalendarFilter, type EventCalendar, useIsWide } from "@/components/presets/event-parts";
import { type SaveEvent, useEvents } from "@/components/presets/event-state";
import { EventToolbar } from "@/components/presets/event-toolbar";
import { DayCard, DayList, NextDays, Nothing } from "@/components/presets/month-calendar-day";
import { useMonthDrag } from "@/components/presets/month-calendar-drag";
import { eventsOn, getMonthWeeks, monthOf } from "@/components/presets/month-calendar-layout";
import { MonthPicker } from "@/components/presets/month-calendar-picker";
import { MonthCalendarWeeks } from "@/components/presets/month-calendar-weeks";
import { SkeletonText } from "@/components/presets/skeleton";
import { toast } from "@/components/presets/toast";
import { cn } from "@/lib/utils";

// What one event is called on the buttons.
const noun = "event";
// Your server can give it another id later. Then map one to the other in onSave.
const newId = () => `new-${Date.now()}`;

export interface MonthCalendarProps extends AppSidebarFrame {
  /** The events to start with. They are read once, when loading is over. Leave them out while you load. */
  events?: CalendarEvent[];
  /** Leave them out while you load. */
  calendars?: EventCalendar[];
  /** Today, as "2026-03-11". The calendar opens on this month. */
  today: string;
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

/** A month to plan with. Events are bars over their days, and a full day opens in its own place. */
export function MonthCalendar({
  events: start,
  calendars = none,
  today,
  timeZone,
  loading: isLoading = false,
  onRetry,
  onSave,
  locale = "en-US",
  weekStartsOn = getWeekStart(locale),
  ...frame
}: MonthCalendarProps) {
  const isMissing = !start || calendars === none;
  const loading = isLoading || (isMissing && !onRetry);
  const { events, apply, undo, canUndo } = useEvents(start ?? [], isLoading || isMissing, onSave);
  const [date, setDate] = useState(today);
  const [hidden, setHidden] = useState<string[]>([]);
  /** The event in the form. Without `before` it is new. */
  const [editing, setEditing] = useState<{ event: CalendarEvent; before?: CalendarEvent }>();
  /** The day that is open on a wide screen. */
  const [card, setCard] = useState({ date: today, isOpen: false });
  const [tabStop, setTabStop] = useState<string>();
  const [message, setMessage] = useState("");

  const root = useRef<HTMLDivElement>(null);
  const nextFocus = useRef<{ id?: string; date: string }>(undefined);
  const isWide = useIsWide(root, 672) ?? true;
  // Here the weeks have more height than they can use.
  const isTall = useIsWide(root, 1150, "clientHeight");
  const writer = useMemo(() => eventWriter(locale), [locale]);
  const month = monthOf(date);
  const weeks = useMemo(() => getMonthWeeks(month, weekStartsOn), [month, weekStartsOn]);

  const findEvent = (id?: string) => (id && root.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)) || null;
  const findDay = (day: string) => root.current?.querySelector<HTMLElement>(`[data-day="${day}"]`) ?? null;
  const makeNew = (day: string, end = day): CalendarEvent => ({ id: newId(), title: "", calendar: calendars.find(({ id }) => !hidden.includes(id))?.id ?? calendars[0]?.id ?? "", start: day, end });

  const drag = useMonthDrag({
    root,
    makeNew,
    // The click that ends the drag must not count as a click next to the form.
    onNew: (event) => setTimeout(() => add(event)),
    onDrop: (before, after) => {
      setCard((now) => ({ ...now, isOpen: false }));
      nextFocus.current = { id: after.id, date: dayOf(after.start) };
      save(before, after);
    },
    onTurn: goBy,
  });

  const { lifted, lift, cancel, onLiftedKey } = useEventLift({
    moves: { ArrowUp: [-7, 0], ArrowDown: [7, 0], ArrowLeft: [-1, 0], ArrowRight: [1, 0] },
    writer,
    onSave: save,
    onSay: setMessage,
    onStep: (event) => {
      const day = dayOf(event.start);
      nextFocus.current = { id: event.id, date: day };
      if (!weeks.flat().includes(day)) setDate(day);
    },
  });

  const active = drag.preview?.event ?? editing?.event ?? lifted;
  const visible = useMemo(() => {
    const shown = events.filter(({ id, calendar }) => id !== active?.id && !hidden.includes(calendar));
    return active ? [...shown, active] : shown;
  }, [events, hidden, active]);
  const inView = useMemo(() => visible.filter((event) => dayOf(event.start) <= weeks[weeks.length - 1][6] && lastDayOf(event) >= weeks[0][0]).sort(byStart), [visible, weeks]);
  const stop = inView.some(({ id }) => id === tabStop) ? tabStop : inView[0]?.id;

  // An event that moves is drawn again. It keeps the focus, and when there is no room for it, its day gets it.
  useLayoutEffect(() => {
    const next = nextFocus.current;
    if (!next) return;
    nextFocus.current = undefined;
    (findEvent(next.id) ?? findDay(next.date))?.focus();
  });

  function save(before: CalendarEvent | undefined, after: CalendarEvent) {
    const name = `“${after.title}”`;
    const when = writer.writeWhen(after, writer.shortDay);
    const isMoved = before && (before.start !== after.start || before.end !== after.end);
    const text = before ? (isMoved ? `Moved ${name} to ${when}` : `Changed ${name}`) : `Added ${name}, ${when}`;
    setMessage(text);
    setTabStop(after.id);
    if (!isWide) setDate(dayOf(after.start));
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
    const at = inView.findIndex(({ id }) => id === event.id);
    const next = isWide ? (inView[at + 1] ?? inView[at - 1]) : undefined;
    nextFocus.current = { id: next?.id, date: isWide ? dayOf(event.start) : date };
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
    const day = done.before ? dayOf(done.before.start) : date;
    if (!weeks.flat().includes(day) || !isWide) setDate(day);
    nextFocus.current = { id: done.before?.id, date: day };
  }

  function goBy(step: number) {
    const next = addMonths(date, step);
    setDate(next);
    setMessage(writer.month(next));
  }

  function add(event: CalendarEvent) {
    setCard((now) => ({ ...now, isOpen: false }));
    setEditing({ event });
  }

  function open(event: CalendarEvent) {
    if (drag.isAfterDrag() || editing || lifted) return;
    const saved = events.find(({ id }) => id === event.id);
    if (!saved) return;
    setTabStop(saved.id);
    setCard((now) => ({ ...now, isOpen: false }));
    setEditing({ event: saved, before: saved });
  }

  /** The keys that work on a day and on an event. */
  function onPageKey(event: KeyboardEvent) {
    let next: string;
    if (event.key === "PageDown" || event.key === "PageUp") next = addMonths(date, event.key === "PageDown" ? 1 : -1);
    else if (event.key.toLowerCase() === "t") next = today;
    else return false;
    event.preventDefault();
    setDate(next);
    setMessage(writer.month(next));
    nextFocus.current = { date: next };
    return true;
  }

  function onDayKey(event: KeyboardEvent, day: string) {
    if (event.metaKey || event.ctrlKey || event.altKey || onPageKey(event)) return;
    const column = (getWeekday(day) - weekStartsOn + 7) % 7;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -column, End: 6 - column }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = addDays(day, step);
    setDate(next);
    nextFocus.current = { date: next };
  }

  function onEventKey(key: KeyboardEvent, event: CalendarEvent) {
    if (onLiftedKey(key) || key.metaKey || key.ctrlKey || key.altKey || onPageKey(key)) return;
    const at = inView.findIndex(({ id }) => id === event.id);
    const day = dayOf(event.start);
    let next: CalendarEvent | undefined;
    if (key.key === " ") lift(event);
    else if (key.key === "Delete" || key.key === "Backspace") remove(event);
    else if (key.key === "ArrowRight") next = inView.slice(at + 1).find(({ id }) => findEvent(id));
    else if (key.key === "ArrowLeft") next = inView.slice(0, at).findLast(({ id }) => findEvent(id));
    else if (key.key === "ArrowDown") next = inView.find((other) => dayOf(other.start) >= addDays(day, 7) && findEvent(other.id));
    else if (key.key === "ArrowUp") next = inView.findLast((other) => dayOf(other.start) <= addDays(day, -7) && findEvent(other.id));
    else return;
    key.preventDefault();
    if (next) findEvent(next.id)?.focus();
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

  const isDragging = drag.preview?.kind === "move";
  const list = { calendars, writer, onOpen: open, away: isDragging ? active?.id : undefined };
  const listed = isDragging ? events.filter(({ calendar }) => !hidden.includes(calendar)) : visible;
  const dayEvents = eventsOn(listed, date);

  return (
    <AppSidebar {...frame}>
      {/* The top bar of the small layout is 3.5rem high. */}
      <div
        ref={root}
        onPointerDown={(event) => {
          // This press closes the form or the day. It must not make something new.
          if (!editing && !card.isOpen && !loading) drag.onPointerDown(event, visible);
        }}
        className={cn("@container h-[calc(100dvh-3.5rem)] w-full @2xl:bg-muted @2xl:dark:bg-background @4xl:h-dvh", drag.preview && "cursor-grabbing select-none [&_*]:cursor-[inherit]!")}
      >
        <div className="flex h-full flex-col">
          <EventToolbar
            title={writer.month(date)}
            pickerFocus="[aria-pressed='true']"
            picker={(close) => (
              <MonthPicker
                month={month}
                today={today}
                events={events}
                locale={locale}
                onPick={(next) => {
                  setDate(next === monthOf(today) ? today : next);
                  close();
                }}
              />
            )}
            isWide={isWide}
            stepsOnPhone
            steps={["Last month", "Next month"]}
            onStep={goBy}
            isNow={isWide ? month === monthOf(today) : date === today}
            onToday={() => setDate(today)}
            undoText={canUndo?.text}
            onUndo={() => goBack()}
            noun={noun}
            isReady={!loading && !onRetry}
            onAdd={() => add(makeNew(date))}
          >
            <CalendarFilter calendars={calendars} hidden={hidden} onHiddenChange={setHidden} />
          </EventToolbar>

          {onRetry && !loading ? (
            <EmptyState kind="error" as="h2" title="The calendar did not load" description="Check your connection and try again." action={<Button onClick={onRetry}>Try again</Button>} className="m-auto" />
          ) : (
            <>
              <MonthCalendarWeeks
                root={root}
                weeks={weeks}
                month={month}
                date={date}
                today={today}
                events={visible}
                calendars={calendars}
                writer={writer}
                isWide={isWide}
                loading={loading}
                tabStop={stop}
                active={active}
                isDragging={isDragging}
                onDay={(day) => {
                  if (drag.isAfterDrag()) return;
                  setDate(day);
                  if (isWide) setCard({ date: day, isOpen: true });
                }}
                onDayKey={onDayKey}
                onOpen={open}
                onFocus={(event) => setTabStop(event.id)}
                onBlur={() => {
                  // Focus went somewhere else while the event was up.
                  requestAnimationFrame(() => {
                    if (lifted && !findEvent(lifted.id)?.matches(":focus") && !findDay(dayOf(lifted.start))?.matches(":focus")) cancel();
                  });
                }}
                onEventKey={onEventKey}
                onSwipe={goBy}
              />
              {isWide && isTall && !loading && (
                <NextDays
                  {...list}
                  today={today}
                  events={listed}
                  onOpen={(event) => {
                    if (!weeks.flat().includes(dayOf(event.start))) setDate(dayOf(event.start));
                    open(event);
                  }}
                  onDay={(day) => {
                    setDate(day);
                    setCard({ date: day, isOpen: true });
                  }}
                />
              )}
              {!isWide && (
                <section aria-labelledby="month-calendar-day" className="min-h-0 flex-1 overflow-y-auto px-2 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
                  <h2 id="month-calendar-day" className="px-2 pb-1 text-sm font-medium">
                    {writer.longDay(date)}
                  </h2>
                  {loading ? <SkeletonText lines={3} className="px-2 pt-2" /> : dayEvents.length ? <DayList {...list} date={date} events={dayEvents} /> : <Nothing>Nothing planned</Nothing>}
                </section>
              )}
            </>
          )}
          <p id="month-calendar-keys" hidden>
            Press Enter to open, Space to move, Delete to delete, and the arrow keys to go to other events.
          </p>
          <p id="month-calendar-day-keys" hidden>
            Press Enter to open the day, and the arrow keys to go to other days.
          </p>
          <p role="status" className="sr-only">
            {message}
          </p>
        </div>
        <DayCard
          {...list}
          date={card.date}
          events={eventsOn(listed, card.date)}
          isOpen={isWide && card.isOpen}
          isAside={Boolean(drag.preview)}
          anchor={() => findDay(card.date)?.parentElement ?? null}
          noun={noun}
          onAdd={() => add(makeNew(card.date))}
          onClose={() => setCard((now) => ({ ...now, isOpen: false }))}
          onPointerDown={(event) => drag.onPointerDown(event, visible)}
          focusAfter={() => (editing || nextFocus.current ? false : (findDay(card.date) ?? true))}
        />
      </div>
      <EventEditor
        event={editing?.event}
        isNew={!editing?.before}
        noun={noun}
        calendars={calendars}
        isWide={isWide}
        anchor={() => (editing ? (findEvent(editing.event.id) ?? findDay(dayOf(editing.event.start))) : null)}
        writer={writer}
        locale={locale}
        weekStartsOn={weekStartsOn}
        timeZone={timeZone}
        onChange={(event) => {
          setEditing((now) => now && { ...now, event });
          if (!weeks.flat().includes(dayOf(event.start))) setDate(dayOf(event.start));
        }}
        onSave={saveForm}
        onCancel={() => setEditing(undefined)}
        onDelete={() => editing?.before && remove(editing.before)}
        focusAfter={() => (nextFocus.current ? null : (findEvent(tabStop) ?? findDay(date)))}
      />
    </AppSidebar>
  );
}
