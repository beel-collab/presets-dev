"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Radio } from "@base-ui/react/radio";
import { Alert } from "@/components/presets/alert";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { moneyWriter, unitOf } from "@/components/presets/billing-money";
import { Button } from "@/components/presets/button";
import { buttonVariants } from "@/components/presets/button-variants";
import { EmptyState } from "@/components/presets/empty-state";
import { NumberField } from "@/components/presets/number-field";
import { RadioGroup, RadioGroupLabel } from "@/components/presets/radio-group";
import { findTogether, groupAt, middleOf, placeSeats, type Seat, type SeatEvent, seatsInWords } from "@/components/presets/seat-map-find";
import { type HallHandle, SeatHall, tones } from "@/components/presets/seat-map-hall";
import { SeatView } from "@/components/presets/seat-map-view";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export type HoldAnswer = { id: string; /** When the time is over, in milliseconds like Date.now(). */ until: number } | { /** Seats somebody else got first. */ taken: string[] };

export type { SeatEvent };

export interface SeatMapProps {
  /** Leave it out while you load. */
  event?: SeatEvent;
  /** How many seats people look for when it opens. */
  people?: number;
  /** The most seats in one order. */
  most?: number;
  /** Keeps the seats for some minutes, or says which ones are gone. Throw an error when it did not work. */
  onHold: (seats: string[]) => Promise<HoldAnswer>;
  /** Called when people change their seats while they are held. */
  onRelease: (hold: string) => Promise<unknown>;
  /** Where people pay. Made from the id of the hold. */
  checkoutHref: (hold: string) => string;
  currency?: string;
  locale?: string;
  loading?: boolean;
}

export function SeatMap({ event, loading, ...props }: SeatMapProps) {
  if (loading || !event) return <Loading />;
  return <Seats event={event} {...props} />;
}

type SeatsProps = Omit<SeatMapProps, "loading"> & { event: SeatEvent };

function Seats({ event, people: first = 2, most = 8, onHold, onRelease, checkoutHref, currency = "USD", locale = "en-US" }: SeatsProps) {
  /** Seats that somebody else took while this page was open. */
  const [lost, setLost] = useState<ReadonlySet<string>>(new Set());
  const [rows, setRows] = useState(event.rows);
  // New rows from the server know better, also about seats that are free again.
  if (rows !== event.rows && JSON.stringify(rows) !== JSON.stringify(event.rows)) {
    setRows(event.rows);
    setLost(new Set());
  }
  const seats = useMemo(() => placeSeats(event.rows, event.curve ?? 0, event.letters, lost), [event, lost]);
  const [people, setPeople] = useState(first);
  const [area, setArea] = useState("");
  const [ids, setIds] = useState(() => (findTogether(seats, first)[0] ?? []).map(({ id }) => id));
  /** Which of the good places it shows. Every press on the button goes on to the next one. */
  const [turn, setTurn] = useState(0);
  const [at, setAt] = useState<Seat>();
  const [status, setStatus] = useState<"choosing" | "saving" | "held" | "over">("choosing");
  const [hold, setHold] = useState<{ id: string; until: number; from: number }>();
  const [problem, setProblem] = useState("");
  const hall = useRef<HallHandle>(null);
  const summary = useRef<HTMLHeadingElement>(null);

  const money = moneyWriter(locale, currency, { trailingZeroDisplay: "stripIfInteger" });
  const areas = new Map(event.areas.map((one) => [one.id, one]));
  // Also without seats that are gone by now, when new rows arrive.
  const chosen = seats.filter(({ id, isTaken }) => ids.includes(id) && !isTaken);
  const missing = people - chosen.length;
  const total = chosen.reduce((sum, seat) => sum + (areas.get(seat.area)?.price ?? 0), 0);
  const freeIn = (id: string) => seats.filter((seat) => !seat.isTaken && (!id || seat.area === id)).length;
  const isHeld = status === "held";
  // The seats that are on their way may not change, or people would pay for others.
  const isSaving = status === "saving";
  const start = new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(new Date(`${event.start.slice(0, 16)}Z`));
  const looked = at ?? chosen[Math.floor((chosen.length - 1) / 2)];

  function choose(next: Seat[], isFound = false) {
    if (isSaving) return;
    setIds(next.map(({ id }) => id));
    setStatus("choosing");
    setProblem("");
    if (!isFound) setTurn(0);
    else if (next.length) hall.current?.show(next);
  }

  function find(count: number, inArea: string, nth: number, near?: { x: number; y: number }) {
    const found = findTogether(seats, count, { area: inArea, near });
    if (found.length === 0) {
      setIds([]);
      setTurn(0);
      return setProblem(`There are no ${count} free seats together${inArea ? ` in ${areas.get(inArea)?.name}` : ""}.`);
    }
    choose(found[nth % found.length], true);
    setTurn((nth % found.length) + 1);
  }

  function changePeople(count: number) {
    setPeople(count);
    if (!chosen.length) return find(count, area, 0);
    // The group stays where it is, or moves as little as it can. The price stays too, when there is room.
    const near = middleOf(chosen);
    const own = findTogether(seats, count, { area: chosen[0].area, near })[0];
    if (own) choose(own, true);
    else find(count, area, 0, near);
    setTurn(0);
  }

  function press(seat: Seat) {
    if (chosen.some(({ id }) => id === seat.id)) return choose(chosen.filter(({ id }) => id !== seat.id));
    if (area && seat.area !== area) setArea("");
    // With all seats chosen, a press starts again at the new place.
    const kept = missing > 0 ? chosen : [];
    const others = seats.filter(({ id }) => !kept.some((one) => one.id === id));
    choose([...kept, ...groupAt(others, seat, people - kept.length)]);
  }

  async function keep() {
    if (isSaving) return;
    setStatus("saving");
    setProblem("");
    try {
      const answer = await onHold(chosen.map(({ id }) => id));
      flushSync(() => {
        if ("taken" in answer) {
          const gone = chosen.filter(({ id }) => answer.taken.includes(id));
          setLost((all) => new Set([...all, ...answer.taken]));
          setStatus("choosing");
          setProblem(`Somebody was faster: ${seatsInWords(gone, locale)} ${gone.length === 1 ? "is" : "are"} taken now.`);
        } else {
          setHold({ ...answer, from: Date.now() });
          setStatus("held");
        }
      });
      // The button that was pressed has changed, so people go on from the title.
      summary.current?.focus({ preventScroll: true });
    } catch {
      setStatus("choosing");
      setProblem("The seats are not held. Check your connection and try again.");
    }
  }

  async function letGo() {
    if (!hold) return;
    flushSync(() => {
      setHold(undefined);
      setStatus("choosing");
    });
    summary.current?.focus({ preventScroll: true });
    try {
      await onRelease(hold.id);
    } catch {
      setProblem("The old seats are still held. They are free for others when the time is over.");
    }
  }

  return (
    <section data-slot="seat-map" aria-label={event.title} className="@container w-full max-w-5xl text-sm">
      <h2 className="text-2xl leading-8 font-semibold tracking-tight text-balance">{event.title}</h2>
      <p className="mt-1 text-pretty text-muted-foreground">
        {start}, {event.place}
      </p>

      {freeIn("") === 0 ? (
        <EmptyState className="mt-6 rounded-2xl bg-muted" kind="first" title="All seats are taken" description="Look here again later. Seats that nobody pays for become free again." />
      ) : (
        <div className="mt-6 grid gap-x-8 gap-y-5 @3xl:grid-cols-[minmax(0,1fr)_19rem]">
          <div inert={isHeld || isSaving} className={cn("flex flex-wrap items-end gap-x-6 gap-y-4 transition-opacity motion-reduce:transition-none @3xl:col-span-2", isHeld && "opacity-50")}>
            <div className="flex items-end gap-3 @max-lg:w-full">
              <div>
                <p aria-hidden="true" className="mb-2 leading-none font-medium">
                  People
                </p>
                <NumberField aria-label="People" value={people} min={1} max={most} onValueChange={(next) => next && changePeople(next)} locale={locale} className="w-28 *:h-11 *:rounded-lg" />
              </div>
              <Button size="lg" variant="secondary" onClick={() => find(people, area, turn)} className="@max-lg:flex-1 @max-lg:px-3">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.8L12 18l-1.8-5.4-5.7-1.8L10.2 9zM19 17v4M17 19h4" />
                </svg>
                {turn > 0 ? "Show other seats" : people === 1 ? "Find a good seat" : `Find ${people} together`}
              </Button>
            </div>
            <RadioGroup
              value={area}
              onValueChange={(next) => {
                setArea(next);
                find(people, next, 0);
              }}
              className="max-w-full gap-2 @max-lg:w-full"
            >
              <RadioGroupLabel>Price for one seat</RadioGroupLabel>
              <div className="flex flex-wrap gap-2 @max-lg:grid @max-lg:w-full @max-lg:grid-cols-2">
                <Area value="" name="All" note={`${freeIn("")} free`} />
                {event.areas.map(({ id, name, price, tone }) => (
                  <Area key={id} value={id} disabled={freeIn(id) === 0} name={name} note={freeIn(id) === 0 ? "None free" : money(price)} swatch={tones[tone]} />
                ))}
              </div>
            </RadioGroup>
          </div>

          <div className="min-w-0">
            <SeatHall ref={hall} event={event} seats={seats} chosen={chosen} at={at} area={area} count={missing > 0 ? missing : people} locked={isHeld} money={money} onPress={press} onLook={setAt}>
              <p className="flex gap-5 text-muted-foreground">
                <span className="flex items-center gap-2">
                  <span aria-hidden="true" className="size-3.5 rounded-[28%] bg-foreground/15" />
                  Taken
                </span>
                <span className="flex items-center gap-2">
                  <span aria-hidden="true" className="size-3.5 rounded-[28%] bg-primary" />
                  Yours
                </span>
              </p>
            </SeatHall>
          </div>

          <div className="flex min-w-0 flex-col gap-4">
            {Boolean(event.curve) && looked && (
              <figure className="overflow-hidden rounded-2xl bg-muted outline -outline-offset-1 outline-foreground/10 @max-3xl:max-w-lg">
                <SeatView seat={looked} seats={seats} />
                <figcaption className="px-4 py-2.5 text-muted-foreground">
                  The view from <span className="font-medium text-foreground">{seatsInWords([looked], locale).replace("Row", "row")}</span>
                </figcaption>
              </figure>
            )}

            <div>
              <h3 ref={summary} tabIndex={-1} className="text-base font-semibold text-pretty outline-none">
                <span role="status">{chosen.length ? seatsInWords(chosen, locale) : "No seats yet"}</span>
              </h3>
              <p className="mt-0.5 text-pretty text-muted-foreground">
                {missing > 0 ? `Choose ${missing} ${chosen.length ? "more" : missing === 1 ? "seat" : "seats"} on the map.` : isHeld ? "Nobody else can take them now." : "Press another place on the map to sit there."}
              </p>
            </div>

            {chosen.length > 0 && (
              <ul aria-label="Your seats" className="grid grid-cols-2 gap-2 @lg:@max-3xl:grid-cols-4">
                {chosen.map((seat) => {
                  const { name, price, tone } = areas.get(seat.area)!;
                  return (
                    <li key={seat.id} className={cn("relative flex items-center gap-2 rounded-lg py-2 pr-1 pl-3.5 transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:scale-90 starting:opacity-0", tones[tone], ticket)}>
                      <p className="min-w-0 flex-1 leading-4.5">
                        <span className="block font-semibold tabular-nums">
                          {seat.row}
                          {/^\d+$/.test(seat.row) && /^\d+$/.test(seat.number) ? "-" : ""}
                          {seat.number}
                        </span>
                        <span className="block truncate text-xs tabular-nums">
                          {name}, {money(price)}
                        </span>
                      </p>
                      {!isHeld && (
                        <button
                          type="button"
                          aria-label={`Take away row ${seat.row}, seat ${seat.number}`}
                          onClick={() => {
                            flushSync(() => choose(chosen.filter(({ id }) => id !== seat.id)));
                            summary.current?.focus({ preventScroll: true });
                          }}
                          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full outline-ring transition-colors hover:bg-current/10 focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none"
                        >
                          <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden="true">
                            <path d="M18 6 6 18M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            {problem && (
              <Alert type="warning" title={problem}>
                {chosen.length === 0 && "Try another price, fewer people, or press free seats on the map."}
              </Alert>
            )}
            {status === "over" && (
              <Alert type="warning" title="The time is over">
                Your seats are free for others again. Hold them once more to go on.
              </Alert>
            )}
            {isHeld && hold && <Countdown until={hold.until} from={hold.from} onOver={() => setStatus("over")} />}

            <Foot>
              <div className="flex items-baseline justify-between gap-3 @max-3xl:block">
                <p className="text-muted-foreground">Total</p>
                <p className="text-xl leading-7 font-semibold tracking-tight">
                  <AnimatedCounter value={total / unitOf(currency)} format={{ style: "currency", currency, trailingZeroDisplay: "stripIfInteger" }} locale={locale} />
                </p>
              </div>
              {isHeld && hold ? (
                <div className="flex gap-2 @max-3xl:flex-1">
                  <Button size="lg" variant="secondary" onClick={letGo} className="flex-1 px-4">
                    Change seats
                  </Button>
                  <a href={checkoutHref(hold.id)} className={cn(buttonVariants({ size: "lg" }), "flex-1 px-4")}>
                    Pay
                  </a>
                </div>
              ) : (
                <Button size="lg" onClick={keep} loading={isSaving} disabled={missing > 0} focusableWhenDisabled className="@max-3xl:flex-1">
                  {status === "over" ? "Hold them again" : missing > 0 ? `${missing} ${missing === 1 ? "seat is" : "seats are"} missing` : chosen.length === 1 ? "Hold this seat" : `Hold these ${chosen.length} seats`}
                </Button>
              )}
            </Foot>
          </div>
        </div>
      )}
    </section>
  );
}

/** A small round bite out of both sides, like a paper ticket. */
const ticket = "mask-[radial-gradient(circle_5px_at_0_50%,transparent_97%,#000),radial-gradient(circle_5px_at_100%_50%,transparent_97%,#000)] mask-intersect";

/** On a phone, the price and the button stay in sight. */
function Foot({ children }: { children: ReactNode }) {
  return <div className="flex gap-4 @max-3xl:sticky @max-3xl:bottom-0 @max-3xl:z-10 @max-3xl:-mx-4 @max-3xl:items-center @max-3xl:border-t @max-3xl:bg-background @max-3xl:px-4 @max-3xl:pt-3 @max-3xl:pb-[max(0.75rem,env(safe-area-inset-bottom))] @3xl:flex-col @3xl:border-t @3xl:pt-4">{children}</div>;
}

function Area({ value, name, note, swatch, disabled }: { value: string; name: string; note: string; swatch?: string; disabled?: boolean }) {
  return (
    <Radio.Root
      value={value}
      disabled={disabled}
      className="flex h-10 pointer-coarse:h-11 min-w-0 cursor-pointer items-center gap-2 rounded-(--radius-button) bg-secondary px-3.5 font-medium outline-ring transition-colors select-none not-data-disabled:not-data-checked:hover:bg-[color-mix(in_oklab,var(--secondary)_88%,var(--foreground))] focus-visible:outline-2 focus-visible:outline-offset-2 data-checked:bg-primary data-checked:text-primary-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50 motion-reduce:transition-none"
    >
      {swatch && <span aria-hidden="true" className={cn("relative size-4 shrink-0 rounded-[28%] after:absolute after:inset-x-[12%] after:bottom-[8%] after:h-[14%] after:rounded-full after:bg-current", swatch)} />}
      <span className="min-w-0 truncate">{name}</span> <span className="font-normal tabular-nums opacity-80">{note}</span>
    </Radio.Root>
  );
}

function Countdown({ until, from, onOver }: { until: number; from: number; onOver: () => void }) {
  const [now, setNow] = useState(from);
  const over = useRef(onOver);
  useEffect(() => {
    over.current = onOver;
  });
  useEffect(() => {
    // A sleeping tab counts slowly, so this always looks at the clock.
    const tick = () => (Date.now() >= until ? over.current() : setNow(Date.now()));
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [until]);

  const left = Math.max(Math.ceil((until - now) / 1000), 0);
  const part = Math.min((until - now) / Math.max(until - from, 1), 1);
  const isShort = left <= 60;
  return (
    <div className={cn("flex items-center gap-3 rounded-xl p-3 transition-colors motion-reduce:transition-none", isShort ? "bg-orange-soft text-orange-ink" : "bg-green-soft text-green-ink")}>
      <svg viewBox="0 0 36 36" className="size-9 shrink-0 -rotate-90" fill="none" stroke="currentColor" strokeWidth="4" aria-hidden="true">
        <circle cx="18" cy="18" r="15" className="opacity-20" />
        <circle cx="18" cy="18" r="15" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - part} strokeLinecap="round" />
      </svg>
      <p className="leading-5">
        <span className="block font-semibold">Held for you</span>
        <span role="timer" className="tabular-nums">
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")} left to pay
        </span>
      </p>
      <span role="status" className="sr-only">
        {isShort ? "Less than one minute left to pay" : ""}
      </span>
    </div>
  );
}

function Loading() {
  return (
    <div className="@container w-full max-w-5xl">
      <p role="status" className="sr-only">
        Loading the seats
      </p>
      <div aria-hidden="true" className="grid gap-x-8 gap-y-5 @3xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="flex flex-col gap-2.5 @3xl:col-span-2">
          <Skeleton className="h-7 w-60 max-w-full" />
          <Skeleton className="w-72 max-w-full" />
          <Skeleton className="mt-5 h-11 max-w-xl rounded-lg" />
        </div>
        <Skeleton className="aspect-7/6 h-auto rounded-2xl" />
        <div className="flex flex-col gap-4">
          <Skeleton className="aspect-video h-auto rounded-2xl" />
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-14 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
