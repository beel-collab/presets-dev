"use client";

import { type FormEvent, type KeyboardEvent, type ReactNode, useId, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Alert } from "@/components/presets/alert";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { fitsWish, type MeetingWish, readWish, type WishPart, withoutPart, wishedMinutes, wishedPeople, wishWords } from "@/components/presets/meeting-finder-ask";
import { FitLane, MeetingPicture } from "@/components/presets/meeting-finder-picture";
import { bestTimes, daysOf, type Fit, fitAt, hoursToShow, type MeetingPerson, rangeOf } from "@/components/presets/meeting-finder-times";
import { lengthName, meetingWriter, reasonOf, shortNames } from "@/components/presets/meeting-finder-words";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export interface Meeting {
  /** Exact moments, such as "2027-03-17T13:00:00.000Z". */
  start: string;
  end: string;
  /** The ids of the people who must come, and of those who may. */
  required: string[];
  optional: string[];
}

export type { MeetingPerson, MeetingWish };
export { readWish };

const nobody: MeetingPerson[] = [];

/** Something people change by hand. */
interface Change {
  minutes?: number;
  mayCome?: Record<string, boolean>;
  wish?: MeetingWish;
}

export interface MeetingFinderProps {
  /** What the meeting is about. */
  title: string;
  /** Everyone, with their time zone and when they are busy. One of them is you. Leave it out while you load the calendars. */
  people?: MeetingPerson[];
  /** The first day to look at, such as "2027-03-15", and how many days. */
  from: string;
  days?: number;
  /** No time before this moment is suggested. Pass the time now when the first day is today. */
  earliest?: string;
  /** Minutes people can choose from, in steps of 15. */
  lengths?: number[];
  defaultLength?: number;
  /**
   * Shows a field where people write what they need, such as "45 minutes with Owen, not Friday". Give back what it means.
   * readWish knows usual English words. For everything else, ask an AI here. Throw an error when it did not work.
   */
  onAsk?: (text: string) => MeetingWish | Promise<MeetingWish>;
  /** What the field starts with, and what it means. */
  defaultAsk?: string;
  defaultWish?: MeetingWish;
  /** Books the meeting. Look at the calendars once more on your server, since somebody can be busy by now. Throw an error when it did not work. */
  onBook: (meeting: Meeting) => Promise<unknown>;
  /** Takes the booking back. Without it, there is no button for that. Throw an error when it did not work. */
  onCancel?: (meeting: Meeting) => Promise<unknown>;
  locale?: string;
  loading?: boolean;
  className?: string;
}

/** Everyone's day on one line, each with their own clock, and a meeting that slides over all of them. */
export function MeetingFinder({
  title,
  people: loaded,
  from,
  days: count = 5,
  earliest,
  lengths = [30, 45, 60, 90],
  defaultLength = 45,
  onAsk,
  defaultAsk,
  defaultWish,
  onBook,
  onCancel,
  locale = "en-US",
  loading,
  className,
}: MeetingFinderProps) {
  const given = loaded ?? nobody;
  const [mayCome, setMayCome] = useState<Record<string, boolean>>(() => wishedPeople(defaultWish ?? {}, given));
  const people = useMemo(() => given.map((person) => ({ ...person, mayCome: mayCome[person.id] ?? person.mayCome })), [given, mayCome]);
  const [wish, setWish] = useState<MeetingWish>(defaultWish ?? {});
  const [minutes, setMinutes] = useState(wishedMinutes(wish) ?? defaultLength);
  /** The start people chose. Without one, it is the best time. */
  const [chosen, setChosen] = useState<number>();
  const [day, setDay] = useState<string>();
  const [state, setState] = useState<"open" | "saving" | "booked" | "failed">("open");
  /** Taking the booking back did not work. */
  const [isStuck, setIsStuck] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const result = useRef<HTMLDivElement>(null);

  const timeZone = given.find(({ you }) => you)?.timeZone ?? given[0]?.timeZone ?? "UTC";
  const days = useMemo(() => daysOf(given, from, count, timeZone), [given, from, count, timeZone]);
  const soonest = earliest ? Date.parse(earliest) : undefined;
  const allows = useMemo(() => fitsWish(wish, timeZone), [wish, timeZone]);
  const best = useMemo(() => bestTimes(days, minutes, people, 3, soonest, allows), [days, minutes, people, soonest, allows]);
  const hours = useMemo(() => hoursToShow(days, people, timeZone), [days, people, timeZone]);
  const write = useMemo(() => meetingWriter(locale, timeZone), [locale, timeZone]);

  if (loading || !loaded) return <Loading className={className} />;

  /** The meeting when it starts at this moment, as good or bad as it is. */
  function fitOf(start: number, minutes: number, people: MeetingPerson[]) {
    const day = days.find(({ starts }) => starts[0] <= start && starts.at(-1)! >= start);
    return day && fitAt(day, Math.min(day.starts.indexOf(start), day.starts.length - minutes / 15), minutes, people);
  }

  const picked = chosen === undefined ? undefined : fitOf(chosen, minutes, people);
  const shown = days.find(({ date }) => date === (day ?? picked?.date ?? best[0]?.date)) ?? days[0];
  const range = rangeOf(shown, hours, timeZone);
  // A day without a choice shows its best time, or its middle.
  const middle = fitAt(shown, Math.max(0, Math.round((range.start + range.end - minutes / 15) / 2)), minutes, people);
  const fit = (picked?.date === shown.date ? picked : undefined) ?? best.find(({ date }) => date === shown.date) ?? bestTimes([shown], minutes, people, 1, soonest, allows)[0] ?? middle;
  const names = shortNames(people);
  const locked = state === "saving" || state === "booked";
  const you = people.find(({ you }) => you);

  /** If there is a good time after this change. */
  function helps(next: Change) {
    const others = people.map((person) => ({ ...person, mayCome: next.mayCome?.[person.id] ?? person.mayCome }));
    return bestTimes(days, next.minutes ?? minutes, others, 1, soonest, next.wish ? fitsWish(next.wish, timeZone) : allows).length > 0;
  }

  /** People who change something by hand mean it more than what they wrote before. */
  function change(next: Change) {
    let nextWish = next.wish ?? wish;
    if (next.minutes) nextWish = withoutPart(nextWish, "minutes");
    if (next.mayCome) nextWish = withoutPart(nextWish, "people");
    setWish(nextWish);
    const nextPeople = given.map((person) => ({ ...person, mayCome: (next.mayCome ?? mayCome)[person.id] ?? person.mayCome }));
    if (next.minutes) setMinutes(next.minutes);
    if (next.mayCome) setMayCome(next.mayCome);
    setState("open");
    // The chosen time stays while it still works. Otherwise the best one takes over.
    const same = fit && fitOf(fit.start, next.minutes ?? minutes, nextPeople);
    if (same?.works && fitsWish(nextWish, timeZone)(same)) return setChosen(same.start);
    setChosen(undefined);
    setDay(undefined);
  }

  function understand(next: MeetingWish) {
    setWish(next);
    setMinutes(wishedMinutes(next) ?? minutes);
    if (next.required || next.optional) setMayCome(wishedPeople(next, given));
    setState("open");
    setChosen(undefined);
    setDay(undefined);
  }

  function forget(part: WishPart) {
    const next = withoutPart(wish, part);
    setWish(next);
    if (part === "minutes") setMinutes(defaultLength);
    if (part === "people") setMayCome({});
    setChosen(undefined);
    setDay(undefined);
  }

  /** The button goes away when it helped, so the focus moves to the best time. */
  function fix(next: Change) {
    flushSync(() => change(next));
    root.current?.querySelector<HTMLElement>("[data-best] button")?.focus({ preventScroll: true });
  }

  function choose(start: number, date: string) {
    setChosen(start);
    setDay(date);
    setState("open");
  }

  async function save() {
    if (!fit || state === "saving") return;
    const booked = state === "booked";
    const meeting = {
      start: new Date(fit.start).toISOString(),
      end: new Date(fit.end).toISOString(),
      required: people.filter(({ mayCome }) => !mayCome).map(({ id }) => id),
      optional: people.filter(({ mayCome }) => mayCome).map(({ id }) => id),
    };
    choose(fit.start, fit.date);
    setState("saving");
    setIsStuck(false);
    try {
      await (booked ? onCancel?.(meeting) : onBook(meeting));
      flushSync(() => setState(booked ? "open" : "booked"));
      // Without a way back there is no button any more, so the focus goes to the result.
      if (!booked && !onCancel) result.current?.focus({ preventScroll: true });
    } catch {
      flushSync(() => {
        setState(booked ? "booked" : "failed");
        setIsStuck(booked);
      });
    }
  }

  return (
    <Card ref={root} data-slot="meeting-finder" className={cn("@container w-full max-w-5xl gap-0 overflow-clip p-0 text-sm", className)}>
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-4 @2xl:px-5 @2xl:pt-5">
        <div className="min-w-0">
          <h2 className="text-lg/6 font-semibold text-pretty wrap-anywhere">{title}</h2>
          <p className="mt-0.5 text-muted-foreground">Find a time for {people.length === 1 ? "one person" : `${people.length} people`}</p>
        </div>
        <SegmentedControl
          aria-label="How long"
          value={`${minutes}`}
          onValueChange={(value) => change({ minutes: Number(value) })}
          disabled={locked}
          className="@max-sm:w-full @max-sm:[&_:has(>.truncate)]:px-1"
          options={[...new Set([...lengths, minutes])].sort((a, b) => a - b).map((minutes) => ({ value: `${minutes}`, label: lengthName(minutes, locale) }))}
        />
      </header>

      {onAsk && <Ask onAsk={onAsk} defaultText={defaultAsk} understood={wishWords(wish, names, locale)} count={best.length} disabled={locked} onUnderstand={understand} onForget={forget} />}

      <div className="px-4 @2xl:px-5">
        {best.length > 0 ? (
          <ul data-best aria-label="Best times" className="grid gap-2 @2xl:grid-cols-3 @2xl:gap-3">
            {best.map((one, index) => (
              <li key={index} className="min-w-0">
                <Suggestion fit={one} current={fit?.start === one.start} disabled={locked} day={write.shortDay(one.start)} range={write.range(one.start, one.end)} reason={reasonOf(one, names, locale)} onChoose={() => choose(one.start, one.date)} />
              </li>
            ))}
          </ul>
        ) : (
          <NoTime
            onFix={fix}
            fixes={[
              ...(wish.after || wish.before ? [{ label: "Any time of day", next: { wish: withoutPart(wish, "time") } }] : []),
              ...(wish.days || wish.notDays ? [{ label: "Any day", next: { wish: withoutPart(wish, "days") } }] : []),
              ...lengths
                .filter((length) => length < minutes)
                .slice(-1)
                .map((length) => ({ label: `Make it ${lengthName(length, locale)}`, next: { minutes: length } })),
              ...people.filter((person) => !person.mayCome && !person.you).map((person) => ({ label: `Without ${names.get(person.id)}`, next: { mayCome: { ...mayCome, [person.id]: true } } })),
            ].filter(({ next }) => helps(next))}
          />
        )}
      </div>

      <div role="group" aria-label="Day" className="mt-5 flex gap-1 overflow-x-auto px-4 py-1 [scrollbar-width:none] @2xl:px-4">
        {days.map((one) => (
          <button
            key={one.date}
            type="button"
            aria-pressed={one === shown}
            aria-disabled={locked || undefined}
            onClick={() => !locked && setDay(one.date)}
            className="min-w-11 flex-1 cursor-pointer rounded-md px-1.5 pt-2 pb-2.5 @lg:px-2 text-muted-foreground outline-ring transition-colors hover:bg-accent focus-visible:outline-2 aria-disabled:cursor-default aria-pressed:bg-secondary aria-pressed:text-foreground motion-reduce:transition-none"
          >
            <span className="block truncate text-center font-medium">
              <span className="@max-lg:hidden">{write.shortDay(one.starts[48])}</span>
              <span className="@lg:hidden">
                {write.weekday(one.starts[48])} <span className="block text-base/6 font-semibold">{write.dayNumber(one.starts[48])}</span>
              </span>
            </span>
            <FitLane day={one} range={rangeOf(one, hours, timeZone)} people={people} className="mt-2 h-1.5" />
          </button>
        ))}
      </div>

      {fit && (
        <MeetingPicture
          day={shown}
          range={range}
          people={people}
          fit={fit}
          locked={locked}
          booked={state === "booked"}
          write={write}
          reason={reasonOf(fit, names, locale)}
          onMove={(start) => choose(start, shown.date)}
          onMayCome={(id, value) => change({ mayCome: { ...mayCome, [id]: value } })}
          timeZone={timeZone}
          locale={locale}
        />
      )}

      {fit && (
        <footer className={cn("flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t p-4 transition-colors duration-300 motion-reduce:transition-none @2xl:px-5", state === "booked" && "bg-[color-mix(in_oklab,var(--blue-soft)_55%,var(--card))]")}>
          <div ref={result} tabIndex={-1} className="min-w-0 flex-[1_1_18rem] outline-none">
            <p className="text-base/6 font-semibold text-pretty">
              {write.day(fit.start)}, <span className="whitespace-nowrap tabular-nums">{write.range(fit.start, fit.end)}</span>
            </p>
            {state === "failed" || (state === "booked" && isStuck) ? (
              <p role="alert" className="text-destructive">
                {isStuck ? "It is still booked. Taking it back did not work. Try again." : "Nothing is booked. Somebody may be busy by now. Try again, or choose another time."}
              </p>
            ) : (
              <p role="status" className="text-pretty text-muted-foreground">
                {state === "booked" ? "Booked. Everyone gets an invite on their own clock." : `${reasonOf(fit, names, locale)}.`}
              </p>
            )}
          </div>
          {(state !== "booked" || onCancel) && (
            <Button variant={state === "booked" || !fit.works ? "secondary" : "default"} loading={state === "saving"} onClick={save} className="pointer-coarse:h-11 @max-sm:w-full">
              {state === "booked" ? "Take it back" : fit.works ? "Book this time" : "Book it anyway"}
            </Button>
          )}
          {you && <span className="sr-only">All times are on your clock.</span>}
        </footer>
      )}
    </Card>
  );
}

/** The field where people write what they need, and what it was read as. A wrong part goes away with one press. */
function Ask({ onAsk, defaultText = "", understood, count, disabled, onUnderstand, onForget }: { onAsk: NonNullable<MeetingFinderProps["onAsk"]>; defaultText?: string; understood: { part: WishPart; words: string }[]; count: number; disabled: boolean; onUnderstand: (wish: MeetingWish) => void; onForget: (part: WishPart) => void }) {
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(defaultText);
  const [state, setState] = useState<"idle" | "reading" | "read" | "unclear" | "failed">("idle");

  async function ask(event: FormEvent | KeyboardEvent) {
    event.preventDefault();
    if (state === "reading" || disabled) return;
    if (!text.trim()) return field.current?.focus();
    setState("reading");
    try {
      const wish = await onAsk(text.trim());
      const isClear = Object.values(wish).some((value) => (Array.isArray(value) ? value.length > 0 : value));
      if (isClear) onUnderstand(wish);
      setState(isClear ? "read" : "unclear");
    } catch {
      setState("failed");
    }
  }

  return (
    <form onSubmit={ask} className="px-4 pb-4 @2xl:px-5">
      <label htmlFor={id} className="font-medium">
        What do you need?
      </label>
      <div className="mt-2 flex items-end gap-1.5 rounded-lg border border-input bg-background p-1.5 ps-3.5 outline-ring transition-colors has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:-outline-offset-1 motion-reduce:transition-none">
        {/* It grows with the text, so nobody has to scroll to read what they wrote. */}
        <textarea
          ref={field}
          rows={1}
          onKeyDown={(event) => event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing && ask(event)}
          id={id}
          value={text}
          onChange={(event) => setText(event.target.value)}
          disabled={disabled}
          placeholder="An hour with Owen, after lunch"
          autoComplete="off"
          enterKeyHint="search"
          aria-describedby={`${id}-news`}
          className="field-sizing-content max-h-32 min-w-0 flex-1 resize-none bg-transparent py-1.5 leading-5 outline-none placeholder:text-muted-foreground disabled:opacity-60 pointer-coarse:py-2 pointer-coarse:text-base/5"
        />
        <Button type="submit" size="sm" loading={state === "reading"} disabled={disabled} className="pointer-coarse:h-9">
          Find times
        </Button>
      </div>
      {understood.length > 0 && state !== "unclear" && state !== "failed" && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="me-1 text-muted-foreground">Understood</span>
          {understood.map(({ part, words }) => (
            <Button
              key={part}
              size="sm"
              variant="secondary"
              disabled={disabled}
              className="transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0 pointer-coarse:h-10"
              onClick={() => {
                onForget(part);
                field.current?.focus({ preventScroll: true });
              }}
            >
              <span className="sr-only">Forget: </span>
              {words}
              <Icon path="M6 6l12 12M18 6 6 18" className="size-3.5 opacity-60" />
            </Button>
          ))}
        </div>
      )}
      <p id={`${id}-news`} role="status" className={cn("text-pretty", state === "unclear" || state === "failed" ? "mt-2.5" : "sr-only", state === "failed" && "text-destructive")}>
        {state === "unclear"
          ? "That was not clear. Write how long, who has to come, and which days or hours are good."
          : state === "failed"
            ? "That could not be read. Try again, or choose below."
            : state === "read" && `Understood: ${understood.map(({ words }) => words).join(". ")}. ${count === 0 ? "No time fits" : count === 1 ? "One time fits" : `${count} good times`}.`}
      </p>
    </form>
  );
}

function Suggestion({ fit, current, disabled, day, range, reason, onChoose }: { fit: Fit; current: boolean; disabled: boolean; day: string; range: string; reason: string; onChoose: () => void }) {
  const everyone = fit.verdicts.every(({ kind }) => kind === "free");
  return (
    <button
      type="button"
      aria-pressed={current}
      aria-disabled={disabled || undefined}
      onClick={() => !disabled && onChoose()}
      className={cn(
        "flex size-full cursor-pointer flex-col rounded-lg border-2 border-transparent bg-muted px-3.5 py-3 text-start outline-ring transition-[background-color,border-color,opacity] hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 aria-disabled:cursor-default motion-reduce:transition-none",
        current && "border-foreground bg-card hover:bg-card",
        disabled && !current && "opacity-50",
      )}
    >
      <span className="flex w-full flex-wrap justify-between gap-x-3 font-semibold">
        {day}
        <span className="tabular-nums">{range}</span>
      </span>
      <span className="mt-1 flex items-start gap-1.5 text-pretty text-muted-foreground">
        {everyone && <Icon path="M20 6 9 17l-5-5" className="mt-0.5 size-4 shrink-0 text-success" />}
        {reason}
      </span>
    </button>
  );
}

function NoTime({ fixes, onFix }: { fixes: { label: string; next: Change }[]; onFix: (next: Change) => void }) {
  return (
    <Alert
      type="warning"
      title="No time works for everyone who must come"
      action={fixes.slice(0, 3).map(({ label, next }) => (
        <Button key={label} size="sm" variant="secondary" className="pointer-coarse:h-10" onClick={() => onFix(next)}>
          {label}
        </Button>
      ))}
    >
      {fixes.length > 0 ? "One change is enough:" : "Look at other days, or ask fewer people to come."}
    </Alert>
  );
}

function Icon({ path, className }: { path: string; className?: string }): ReactNode {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={path} />
    </svg>
  );
}

function Loading({ className }: { className?: string }) {
  return (
    <Card className={cn("@container w-full max-w-5xl gap-0 p-4 text-sm @2xl:p-5", className)}>
      <p role="status" className="sr-only">
        Looking at the calendars
      </p>
      <div aria-hidden="true">
        <Skeleton className="h-5 w-48" />
        <div className="mt-8 grid gap-3 @2xl:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-20 rounded-lg @max-2xl:not-first:hidden" />
          ))}
        </div>
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="mt-5 flex items-center gap-3">
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="h-8 flex-1" />
          </div>
        ))}
      </div>
    </Card>
  );
}
