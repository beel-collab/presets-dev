"use client";

import { type FormEvent, type ReactNode, type RefObject, useId, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { DatePicker } from "@/components/presets/date-picker";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/presets/drawer";
import { addDays } from "@/components/presets/calendar-dates";
import {
  type CalendarEvent,
  clockChange,
  dayOf,
  type EventWriter,
  isAllDay,
  isOnClock,
  lengthOf,
  moveEvent,
  realLength,
  toMinutes,
  toMoment,
} from "@/components/presets/event-dates";
import { type EventCalendar, EventIcon, EventSwatch } from "@/components/presets/event-parts";
import { Input } from "@/components/presets/input";
import { Popover, PopoverContent } from "@/components/presets/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Switch } from "@/components/presets/switch";
import { Textarea } from "@/components/presets/textarea";
import { TimePicker } from "@/components/presets/time-picker";

/** What is wrong with the times, in words. Nothing when they are fine. */
export function getTimeProblem(event: CalendarEvent, timeZone: string) {
  if (isAllDay(event)) return event.end < event.start ? "The last day is before the first day." : undefined;
  if (event.end <= event.start) return "It ends before it starts.";
  if (!isOnClock(event.start, timeZone) || !isOnClock(event.end, timeZone)) return "The clock goes forward that night and skips this time.";
}

export interface EventEditorProps {
  /** The event people are changing. Nothing closes the editor. */
  event?: CalendarEvent;
  isNew: boolean;
  calendars: EventCalendar[];
  /** What one event is called, such as "class". */
  noun: string;
  /** Shows it next to the event. Otherwise it comes from the bottom of the screen. */
  isWide: boolean;
  /** The event on the page. */
  anchor: () => Element | null;
  writer: EventWriter;
  locale: string;
  weekStartsOn: number;
  timeZone: string;
  /** Called with every change, so the calendar can show it. */
  onChange: (event: CalendarEvent) => void;
  onSave: () => void;
  onCancel: () => void;
  onDelete: () => void;
  /** What gets the focus after closing. */
  focusAfter: () => HTMLElement | null;
}

/** The form of one event. A click next to it keeps the changes, and Escape throws them away. */
export function EventEditor({ event, isNew, noun, isWide, anchor, onSave, onCancel, onDelete, focusAfter, ...fields }: EventEditorProps) {
  // The last event stays inside while the form closes.
  const [shown, setShown] = useState({ event, isNew });
  if (event && (event !== shown.event || isNew !== shown.isNew)) setShown({ event, isNew });
  const title = useRef<HTMLInputElement>(null);
  const isComplete = event && event.title.trim() !== "" && !getTimeProblem(event, fields.timeZone);

  function onOpenChange(open: boolean, reason: string) {
    if (open) return;
    if (isComplete && (reason === "outside-press" || reason === "focus-out")) onSave();
    else onCancel();
  }

  const name = shown.isNew ? `New ${noun}` : `Change ${noun}`;
  const form = shown.event && (
    <EventFields {...fields} key={shown.event.id} event={shown.event} noun={noun} isNew={shown.isNew} title={title} onSave={onSave} onDelete={onDelete} />
  );
  const focus = { initialFocus: title, finalFocus: () => focusAfter() ?? true };

  if (isWide)
    return (
      <Popover open={Boolean(event)} onOpenChange={(open, { reason }) => onOpenChange(open, reason)}>
        <PopoverContent anchor={anchor} side="right" align="start" aria-label={name} className="w-92" {...focus}>
          {form}
        </PopoverContent>
      </Popover>
    );
  return (
    <Drawer snapPoints={[1]} open={Boolean(event)} onOpenChange={(open, { reason }) => onOpenChange(open, reason)}>
      <DrawerContent {...focus}>
        <DrawerTitle className="px-4 pt-1 pb-3">{name}</DrawerTitle>
        <div className="min-h-0 overflow-y-auto px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">{form}</div>
      </DrawerContent>
    </Drawer>
  );
}

interface EventFieldsProps extends Pick<EventEditorProps, "calendars" | "noun" | "isNew" | "writer" | "locale" | "weekStartsOn" | "timeZone" | "onChange" | "onSave" | "onDelete"> {
  event: CalendarEvent;
  title: RefObject<HTMLInputElement | null>;
}

function EventFields({ event, noun, isNew, calendars, writer, locale, weekStartsOn, timeZone, title, onChange, onSave, onDelete }: EventFieldsProps) {
  const [hasMissingTitle, setHasMissingTitle] = useState(false);
  const problemId = useId();
  const allDay = isAllDay(event);
  const problem = getTimeProblem(event, timeZone);
  const change = (part: Partial<CalendarEvent>) => onChange({ ...event, ...part });

  function submit(submitted: FormEvent) {
    submitted.preventDefault();
    if (!event.title.trim()) {
      setHasMissingTitle(true);
      title.current?.focus();
    } else if (!problem) onSave();
  }

  /** The end moves along, so the length stays the same. */
  function changeStart(start: string) {
    const minutes = toMinutes(start) - toMinutes(event.start);
    if (allDay) onChange(moveEvent(event, minutes / 1440));
    else change({ start, end: toMoment(toMinutes(event.end) + minutes) });
  }

  function changeAllDay(next: boolean) {
    const day = dayOf(event.start);
    if (next) change({ start: day, end: dayOf(event.end) });
    else change({ start: `${day}T09:00`, end: `${event.end}T10:00` });
  }

  function changeEndTime(time: string) {
    const end = `${dayOf(event.end)}T${time}`;
    // From 10 PM to 1 AM means the next day.
    const goesOn = end <= event.start && dayOf(event.end) === dayOf(event.start);
    change({ end: goesOn ? `${addDays(dayOf(event.end), 1)}T${time}` : end });
  }

  const real = allDay ? 0 : realLength(event, timeZone);
  const nights = [dayOf(event.start), dayOf(event.end)].map((day) => clockChange(day, timeZone)).find(Boolean);
  const dates = { locale, weekStartsOn, className: "min-w-0 flex-1" };

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-3">
      <div>
        <Input
          ref={title}
          value={event.title}
          onValueChange={(text) => {
            setHasMissingTitle(false);
            change({ title: text });
          }}
          placeholder="Title"
          aria-label="Title"
          aria-invalid={hasMissingTitle || undefined}
          aria-describedby={hasMissingTitle ? `${problemId}-title` : undefined}
          autoComplete="off"
          className="font-medium"
        />
        {hasMissingTitle && (
          <p id={`${problemId}-title`} role="alert" className="mt-1.5 text-sm text-destructive">
            Give it a title first.
          </p>
        )}
      </div>
      <Select
        items={calendars.map(({ id, name }) => ({ value: id, label: name }))}
        value={event.calendar}
        onValueChange={(calendar) => calendar && change({ calendar })}
      >
        <SelectTrigger aria-label="Calendar">
          <span className="flex min-w-0 items-center gap-2.5">
            <EventSwatch look={calendars.find(({ id }) => id === event.calendar)?.look ?? "blue"} />
            <SelectValue />
          </span>
        </SelectTrigger>
        <SelectContent>
          {calendars.map(({ id, name, look }) => (
            <SelectItem key={id} value={id}>
              <span className="flex items-center gap-2.5">
                <EventSwatch look={look} />
                {name}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div role="group" aria-label="When" aria-describedby={problem ? problemId : undefined} className="flex flex-col gap-2">
        <Row label="Starts">
          <DatePicker {...dates} aria-label="First day" value={dayOf(event.start)} onValueChange={(day) => day && changeStart(day + event.start.slice(10))} />
          {!allDay && <TimePicker className="w-32 shrink-0 sm:w-29" locale={locale} aria-label="Starts at" step={15} value={event.start.slice(11)} onValueChange={(time) => time && changeStart(`${dayOf(event.start)}T${time}`)} />}
        </Row>
        <Row label="Ends">
          <DatePicker {...dates} aria-label="Last day" value={dayOf(event.end)} onValueChange={(day) => day && change({ end: day + event.end.slice(10) })} />
          {!allDay && <TimePicker className="w-32 shrink-0 sm:w-29" locale={locale} aria-label="Ends at" step={15} value={event.end.slice(11)} onValueChange={(time) => time && changeEndTime(time)} />}
        </Row>
        <div className="flex min-h-6 items-center justify-between gap-3 pl-13">
          {problem ? (
            <p id={problemId} role="alert" className="text-sm text-destructive">
              {problem}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              {allDay ? writer.writeLength(lengthOf(event) + 1440) : writer.writeLength(real)}
              {nights && !allDay && real !== lengthOf(event) && `. The clock goes ${nights.isMissing ? "forward" : "back"} that night.`}
            </p>
          )}
          <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm">
            All day
            <Switch checked={allDay} onCheckedChange={changeAllDay} />
          </label>
        </div>
      </div>

      <Input value={event.place ?? ""} onValueChange={(place) => change({ place })} placeholder="Place" aria-label="Place" autoComplete="off" />
      <Textarea value={event.note ?? ""} onChange={({ target }) => change({ note: target.value })} placeholder="Note" aria-label="Note" rows={2} className="min-h-0" />

      <div className="mt-1 flex items-center gap-2">
        {!isNew && (
          <Button type="button" variant="ghost" size="icon" aria-label={`Delete ${noun}`} title="Delete" onClick={onDelete} className="-ml-2 text-muted-foreground">
            <EventIcon path="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5" />
          </Button>
        )}
        <Button type="submit" className="ml-auto">
          {isNew ? `Add ${noun}` : "Save"}
        </Button>
      </div>
    </form>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span aria-hidden="true" className="w-11 shrink-0 text-sm text-muted-foreground">
        {label}
      </span>
      {children}
    </div>
  );
}
