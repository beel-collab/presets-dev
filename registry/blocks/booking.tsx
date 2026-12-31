"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { moneyWriter, unitOf } from "@/components/presets/billing-money";
import { type BookingAnswer, type BookingChoice, type BookingOrder, type BookingTime, findOpening, timeWriter } from "@/components/presets/booking-times";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { CardFields, type SavedCard } from "@/components/presets/card-fields";
import { EmptyState } from "@/components/presets/empty-state";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { NumberField } from "@/components/presets/number-field";
import { RadioCard, RadioCards } from "@/components/presets/radio-cards";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export interface BookingProps {
  /** What people can book, such as classes, treatments or tours. The first one is chosen. Leave it out while you load. */
  choices?: BookingChoice[];
  /** Every time that can still come, with the places that are left. Leave it out while you load. */
  times?: BookingTime[];
  /** Books the place and charges the card. Give back the number of the booking, or left when somebody else was faster. Throw an error when it did not work. */
  onBook: (order: BookingOrder) => Promise<BookingAnswer>;
  /** Saves the card at your payment provider and gives back its id. It gets the box with the card fields. Without it, people pay when they come. */
  onSaveCard?: (fields: HTMLElement) => Promise<SavedCard>;
  /** The id of the choice that is chosen at the start, such as the one in the link people pressed. */
  defaultChoice?: string;
  /** The id of the time that is chosen at the start, such as the one in the link people pressed. Its choice comes with it. */
  defaultTime?: string;
  /** How many people it starts with, such as 2 for a table. */
  defaultPeople?: number;
  /** The most people in one booking. With 1, nobody is asked how many come. */
  most?: number;
  /** The place, with the city. Times are in the time of this place. */
  where?: string;
  /** The question above the choices. */
  title?: string;
  /** What it says when the price is 0, such as "Pay after dinner". */
  free?: string;
  /** More fields of your own after the email, each in a Field with a name. Their values come in answers. */
  children?: ReactNode;
  /** Shown after booking, such as what to bring. */
  after?: ReactNode;
  currency?: string;
  locale?: string;
  loading?: boolean;
}

export function Booking({
  choices,
  times: given,
  onBook,
  onSaveCard,
  defaultChoice,
  defaultTime,
  defaultPeople = 1,
  most = 8,
  where,
  title = "What would you like to book?",
  free = "Free",
  children,
  after,
  currency = "USD",
  locale = "en-US",
  loading: waiting,
}: BookingProps) {
  const [choiceId, setChoiceId] = useState<string>();
  const [people, setPeople] = useState(Math.min(defaultPeople, most));
  const [dayPicked, setDay] = useState<string>();
  const [timePicked, setTime] = useState<string>();
  /** What the server said is left, when it was less than the page knew. */
  const [taken, setTaken] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [done, setDone] = useState<{ number: string; sent?: boolean; name: string; email: string; time: BookingTime; choice: BookingChoice }>();
  const card = useRef<HTMLDivElement>(null);
  const when = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const sent = useRef(false);

  const loading = !done && (waiting || !choices || !given);
  // The times may still be loading when the page opens, so the one from the link is looked up each time.
  const linked = given?.find(({ id }) => id === defaultTime);
  const wanted = choiceId ?? linked?.choice ?? defaultChoice;
  const choice = done?.choice ?? choices?.find(({ id }) => id === wanted) ?? choices?.[0];
  const times = (given ?? []).map((time) => (time.id in taken ? { ...time, left: Math.min(time.left, taken[time.id]) } : time));
  const { days, day, open, time: found } = findOpening(times, { choice: choice?.id, people, day: dayPicked ?? linked?.start.slice(0, 10), time: timePicked ?? defaultTime });
  const time = done?.time ?? found;
  const money = moneyWriter(locale, currency);
  const write = timeWriter(locale);
  const total = (choice?.price ?? 0) * people;

  async function book({ name, email, ...answers }: Record<string, string>) {
    if (sent.current || !choice) return;
    if (!time) {
      setProblem(days.some(({ fits }) => fits) ? "Pick a time first." : "There is no free time for this.");
      when.current?.querySelector<HTMLElement>("[role=radio]:not([data-disabled])")?.focus();
      return;
    }
    sent.current = true;
    // The fields are locked while it is sent, so the focus waits on the button.
    button.current?.focus();
    setBusy(true);
    setProblem(null);
    let step: "card" | "booking" = "card";
    try {
      const saved = onSaveCard && total > 0 && card.current ? await onSaveCard(card.current) : undefined;
      step = "booking";
      const answer = await onBook({ choice: choice.id, time: time.id, people, name, email, answers, total, card: saved?.id });
      if ("number" in answer) return setDone({ ...answer, name, email, time, choice });
      // Somebody was faster. The time closes, and people choose again with everything else still there.
      flushSync(() => {
        setTaken((all) => ({ ...all, [time.id]: answer.left }));
        setProblem(answer.left > 0 ? `Somebody was faster. Only ${answer.left} ${answer.left === 1 ? "place is" : "places are"} left at this time. Nothing was charged.` : "Somebody was faster, and this time is full now. Nothing was charged. Pick another one.");
        setBusy(false);
      });
      when.current?.querySelector<HTMLElement>("[role=radio]:not([data-disabled])")?.focus();
    } catch {
      // The fields open again first, because a locked field cannot have the focus.
      flushSync(() => {
        setProblem(step === "card" ? "The bank declined this card. Check the numbers or use another one." : "The booking did not go through. Everything you typed is still here. Try again.");
        setBusy(false);
      });
      if (step === "card") card.current?.querySelector("input")?.focus();
    } finally {
      sent.current = false;
      setBusy(false);
    }
  }

  if (!loading && !choice) {
    return (
      <Card className="w-full max-w-5xl p-0">
        <EmptyState as="h2" title="Nothing to book right now" description="New days come up here. Look again soon." />
      </Card>
    );
  }

  return (
    <div className="@container w-full max-w-5xl">
      <Form<Record<string, string>> className="grid gap-x-10 gap-y-8 text-sm @3xl:grid-cols-[1fr_19rem] @5xl:gap-x-14 @5xl:grid-cols-[1fr_21rem]" onFormSubmit={book}>
        {done ? (
          <Done title={`See you on ${write.weekday(done.time.start)}, ${done.name.trim().split(/\s+/)[0]}`}>
            <p>
              Your booking has the number <span className="text-foreground">{done.number}</span>
              {done.sent ? (
                <>
                  . We sent it to <span className="text-foreground">{done.email}</span>.
                </>
              ) : (
                `, for ${done.name.trim()}.`
              )}
            </p>
            {after}
          </Done>
        ) : (
          <div inert={busy} className={cn("flex min-w-0 flex-col gap-10 transition-opacity motion-reduce:transition-none", busy && "opacity-50")}>
            <Part title={title}>
              {loading ? (
                <Loading rows={3} label="Loading what you can book" />
              ) : (
                <RadioCards aria-label={title} value={choice?.id} onValueChange={setChoiceId}>
                  {choices?.map(({ id, name, detail, price }) => (
                    <RadioCard key={id} value={id} title={name} description={detail} aside={price ? money(price) : free} />
                  ))}
                </RadioCards>
              )}
              {most > 1 && (
                <Field>
                  <FieldLabel>How many people?</FieldLabel>
                  <NumberField value={people} onValueChange={(next) => setPeople(next ?? 1)} min={1} max={most} className="max-w-36" />
                </Field>
              )}
            </Part>

            <Part ref={when} title="When?">
              {loading ? (
                <Loading rows={1} label="Loading the days" className="h-20" />
              ) : days.length === 0 ? (
                <p className="text-muted-foreground">There are no days for this yet. Choose something else, or look again soon.</p>
              ) : (
                <>
                  <Days days={days} day={day} onDay={setDay} write={write} />
                  {!days.some(({ fits }) => fits) && (
                    <p role="status" className="text-pretty text-muted-foreground">
                      {people > 1 ? `No day has room for ${people} together. Try fewer people.` : "All days are full right now."}
                    </p>
                  )}
                  <RadioCards aria-label={day ? `Time on ${write.day(day)}` : "Time"} value={time?.id ?? ""} onValueChange={setTime} className="@lg:grid-cols-2">
                    {open.map((one) => (
                      <RadioCard
                        key={one.id}
                        value={one.id}
                        disabled={one.left < people}
                        title={write.time(one.start)}
                        description={[one.end && `Until ${write.time(one.end)}`, one.detail].filter(Boolean).join(", ")}
                        aside={<Left left={one.left} people={people} most={most} />}
                      />
                    ))}
                  </RadioCards>
                </>
              )}
            </Part>

            <Part title="Who is coming?">
              <div className="grid gap-x-3 gap-y-5 @lg:grid-cols-2">
                <Field name="name">
                  <FieldLabel>Name</FieldLabel>
                  <Input required autoComplete="name" />
                  <FieldError match="valueMissing">Enter your name.</FieldError>
                </Field>
                <Field name="email">
                  <FieldLabel>Email</FieldLabel>
                  <Input required type="email" autoComplete="email" />
                  <FieldError match="valueMissing">Enter your email, so we can reach you.</FieldError>
                  <FieldError match="typeMismatch">Enter a full email, like you@example.com.</FieldError>
                </Field>
              </div>
              {children}
            </Part>

            {onSaveCard && total > 0 && (
              <Part title="Payment">
                {/* The card fields belong to your payment provider. See card-fields.tsx. */}
                <CardFields ref={card} />
              </Part>
            )}
          </div>
        )}

        <Card className="gap-0 self-start overflow-hidden p-0 @3xl:sticky @3xl:top-[calc(var(--header-height,0px)+1.5rem)]">
          {choice?.src && <div key={choice.id} aria-hidden="true" className="h-40 bg-muted bg-cover bg-center transition-opacity duration-500 motion-reduce:transition-none starting:opacity-0" style={{ backgroundImage: `url("${choice.src}")` }} />}
          <div className="flex flex-col gap-4 p-5">
            <h2 className="text-lg leading-snug font-semibold text-balance">{done ? "You are in" : "Your booking"}</h2>
            {loading ? (
              <Loading rows={3} label="Loading your booking" className="h-5" />
            ) : (
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 [&>dd]:text-right [&>dt]:text-muted-foreground">
                <dt>What</dt>
                <dd className="font-medium wrap-anywhere">{choice?.name}</dd>
                <dt>When</dt>
                <dd aria-live="polite">
                  {time ? (
                    <>
                      <span className="block font-medium">{write.shortDay(time.start)}</span>
                      {write.time(time.start)}
                      {time.end && ` to ${write.time(time.end)}`}
                    </>
                  ) : (
                    <span className="text-muted-foreground">Not picked yet</span>
                  )}
                </dd>
                {most > 1 && (
                  <>
                    <dt>People</dt>
                    <dd className="tabular-nums">{people}</dd>
                  </>
                )}
                {where && (
                  <>
                    <dt>Where</dt>
                    <dd className="text-balance">{where}</dd>
                  </>
                )}
              </dl>
            )}
            <div className="flex items-baseline justify-between gap-4 border-t pt-4">
              <p className="font-semibold">{!done || total === 0 ? "Total" : onSaveCard ? "Paid" : "To pay"}</p>
              <p className={cn("text-right font-semibold tracking-tight text-balance tabular-nums", total === 0 && free.length > 8 ? "text-base" : "text-2xl")}>
                {loading ? <Skeleton className="h-6 w-16" /> : total ? <AnimatedCounter value={total / unitOf(currency)} format={{ style: "currency", currency }} locale={locale} /> : free}
              </p>
            </div>
            {!done && (
              <div className="flex flex-col gap-3">
                <p role="alert" className="text-pretty text-destructive empty:sr-only">
                  {problem}
                </p>
                <Button ref={button} type="submit" size="lg" loading={busy} disabled={loading || !days.some(({ fits }) => fits)} focusableWhenDisabled className="w-full">
                  {onSaveCard && total > 0 ? "Book and pay" : "Book"}
                </Button>
                {!onSaveCard && total > 0 && <p className="text-center text-xs text-muted-foreground">You pay when you come.</p>}
              </div>
            )}
          </div>
        </Card>
      </Form>
    </div>
  );
}

function Part({ ref, title, children }: { ref?: React.Ref<HTMLElement>; title: string; children: ReactNode }) {
  return (
    <section ref={ref} aria-label={title} className="flex min-w-0 flex-col gap-5">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

function Loading({ rows, label, className = "h-16" }: { rows: number; label: string; className?: string }) {
  return (
    <div role="status" className="flex flex-col gap-3">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, row) => (
        <Skeleton key={row} className={cn("w-full", className)} />
      ))}
    </div>
  );
}

/** Says how many places are left, and more strongly when there are only a few. */
function Left({ left, people, most }: { left: number; people: number; most: number }) {
  if (left <= 0) return "Full";
  if (most === 1) return null;
  if (left < people) return `Only ${left} left`;
  return <span className={cn(left > 3 && "font-normal text-muted-foreground")}>{left} left</span>;
}

interface DaysProps {
  days: { date: string; fits: boolean }[];
  day?: string;
  onDay: (day: string) => void;
  write: ReturnType<typeof timeWriter>;
}

/** Only the days that have a time, in a row that scrolls. A calendar would mostly show days people cannot pick. */
function Days({ days, day, onDay, write }: DaysProps) {
  const row = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ before: false, after: false });

  function look() {
    const box = row.current;
    if (!box) return;
    // Right to left, the browser counts below zero.
    const gone = Math.abs(box.scrollLeft);
    const next = { before: gone > 1, after: gone + box.clientWidth < box.scrollWidth - 1 };
    setMore((old) => (old.before === next.before && old.after === next.after ? old : next));
  }

  useEffect(() => {
    const box = row.current;
    if (!box || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(look);
    observer.observe(box);
    for (const child of box.children) observer.observe(child);
    return () => observer.disconnect();
  }, [days.length]);

  // The chosen day is always in view, also when it is far along or changed by itself.
  useEffect(() => {
    const box = row.current;
    const chosen = box?.querySelector<HTMLElement>("[data-checked]");
    if (!box || !chosen) return;
    const [outer, inner] = [box.getBoundingClientRect(), chosen.getBoundingClientRect()];
    if (inner.left < outer.left || inner.right > outer.right) box.scrollBy({ left: inner.left - outer.left - outer.width / 2 + inner.width / 2 });
  }, [day]);

  const page = (step: 1 | -1) => {
    const box = row.current;
    if (!box) return;
    const forward = getComputedStyle(box).direction === "rtl" ? -1 : 1;
    box.scrollBy({ left: step * forward * box.clientWidth * 0.8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <div className="flex items-center gap-1">
      {(more.before || more.after) && <Arrow label="Earlier days" path="m15 6-6 6 6 6" disabled={!more.before} onClick={() => page(-1)} className="-ms-2" />}
      <RadioGroup
        ref={row}
        aria-label="Day"
        value={day ?? ""}
        onValueChange={onDay}
        onScroll={look}
        // The space inside is for the focus outline, which a scrolling box would cut off.
        className="-my-1 flex min-w-0 flex-1 gap-2 overflow-x-auto overscroll-x-contain px-1 py-1 [scrollbar-width:none]"
      >
        {days.map(({ date, fits }) => (
          <Radio.Root
            key={date}
            value={date}
            disabled={!fits}
            aria-label={`${write.day(date)}${fits ? "" : ", full"}`}
            className={cn(
              "flex w-16 shrink-0 cursor-pointer flex-col items-center rounded-lg border border-input bg-card py-2 text-card-foreground outline-ring transition-colors select-none hover:not-data-disabled:not-data-checked:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-1",
              "data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-disabled:cursor-not-allowed data-disabled:border-dashed data-disabled:bg-transparent data-disabled:text-muted-foreground",
            )}
          >
            <span className="text-xs">{write.shortWeekday(date)}</span>
            <span className="text-lg leading-6 font-semibold tabular-nums">{write.dayNumber(date)}</span>
            <span className="text-xs">{fits ? write.month(date) : "Full"}</span>
          </Radio.Root>
        ))}
      </RadioGroup>
      {(more.before || more.after) && <Arrow label="Later days" path="m9 6 6 6-6 6" disabled={!more.after} onClick={() => page(1)} className="-me-2" />}
    </div>
  );
}

function Arrow({ label, path, className, ...props }: { label: string; path: string; disabled: boolean; onClick: () => void; className?: string }) {
  return (
    <Button variant="ghost" size="icon" aria-label={label} focusableWhenDisabled className={cn("shrink-0 text-muted-foreground", className)} {...props}>
      <svg viewBox="0 0 24 24" className="size-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
      </svg>
    </Button>
  );
}

function Done({ title, children }: { title: string; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  // The form is gone, so the keyboard and screen readers go on from here.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest" });
  }, []);
  return (
    <div className="flex flex-col items-start self-center transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:translate-y-3 starting:opacity-0">
      <svg viewBox="0 0 48 48" className="size-16 rounded-full bg-green-soft p-2 text-green-ink" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m15.5 24.5 6 6L33 18.5" pathLength="1" strokeDasharray="1" className="transition-[stroke-dashoffset] delay-200 duration-400 ease-out motion-reduce:transition-none starting:[stroke-dashoffset:1]" />
      </svg>
      <h2 ref={heading} tabIndex={-1} className="mt-6 scroll-mt-[calc(var(--header-height,0px)+7rem)] text-3xl font-semibold tracking-tight text-balance outline-none">
        {title}
      </h2>
      <div className="mt-3 max-w-md space-y-3 text-base text-pretty wrap-anywhere text-muted-foreground">{children}</div>
    </div>
  );
}
