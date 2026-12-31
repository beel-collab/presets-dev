"use client";

import { type ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Alert } from "@/components/presets/alert";
import { dayWriter, moneyWriter } from "@/components/presets/billing-money";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { EmptyState } from "@/components/presets/empty-state";
import { Fold, RemovedRow, useInOrder } from "@/components/presets/members-row";
import { SearchField } from "@/components/presets/search-field";
import { SeatMap } from "@/components/presets/seat-manager-map";
import { SeatPrice, seatsOf } from "@/components/presets/seat-manager-price";
import { type SeatPerson, SeatRow } from "@/components/presets/seat-manager-row";
import type { SeatBill } from "@/components/presets/seat-manager-sums";
import { Skeleton } from "@/components/presets/skeleton";

/** What people without a seat can still do in your product. */
const withoutSeat = "They can see all projects, but not change them.";

export interface SeatChange {
  /** How many seats there will be. */
  seats: number;
  /** What people agreed to pay today, with tax. Work it out again on your server. */
  due: number;
  /** Today, or the day of the next payment. */
  start: string;
  /** The id of the person who gets one of the new seats. */
  giveTo?: string;
}

const none: SeatPerson[] = [];
const isSame = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export interface SeatManagerProps {
  /** Everyone, in the order in which they got their seat. Leave out people, seats or bill while you load. */
  people?: SeatPerson[];
  /** How many seats are paid until the next payment. */
  seats?: number;
  /** How many there are from the next payment on, when people took some away before. */
  nextSeats?: number;
  bill?: SeatBill;
  /** The day of today at your company, such as "2026-12-23". */
  today: string;
  taxName?: string;
  /** The last four digits of the card that is charged. */
  card?: string;
  /** Where people change their card. */
  billingHref: string;
  /** Changes the number of seats, and charges the card when due is more than 0. With giveTo, it also gives that person the seat. Throw an error when it did not work. */
  onChangeSeats: (change: SeatChange) => Promise<unknown>;
  /** Gives a person a free seat, or takes it back. Throw an error when it did not work. */
  onMoveSeat: (person: string, hasSeat: boolean) => Promise<unknown>;
  currency?: string;
  locale?: string;
  loading?: boolean;
}

export function SeatManager({
  people: given,
  seats: givenSeats,
  nextSeats: givenNext,
  bill,
  today,
  taxName = "VAT",
  card,
  billingHref,
  onChangeSeats,
  onMoveSeat,
  currency = "USD",
  locale = "en-US",
  loading,
}: SeatManagerProps) {
  const first = given ?? none;
  const seats = givenSeats ?? 0;
  const nextSeats = givenNext ?? seats;
  const [people, setPeople] = useState(first);
  const [paid, setPaid] = useState(seats);
  const [next, setNext] = useState(nextSeats);
  // New numbers or people from outside, such as after loading. The same ones in a new list keep what was done here.
  const [loaded, setLoaded] = useState({ first, seats, nextSeats });
  if (!isSame(loaded, { first, seats, nextSeats })) {
    setLoaded({ first, seats, nextSeats });
    setPeople(first);
    setPaid(seats);
    setNext(nextSeats);
  }
  /** The number of seats people are trying out, and who gets one of them. */
  const [draft, setDraft] = useState<number>();
  const [giveTo, setGiveTo] = useState<SeatPerson>();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [news, setNews] = useState("");
  /** Seats that were just taken back. The row keeps its place until undo is over. */
  const [taken, setTaken] = useState<Record<string, "undo" | "leaving">>({});
  const [problems, setProblems] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const inOrder = useInOrder();
  const root = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const priceTitle = useRef<HTMLHeadingElement>(null);

  if (loading || !given || !bill || givenSeats === undefined) return <Loading />;

  const money = moneyWriter(locale, currency);
  const day = dayWriter(locale, { month: "long", day: "numeric", year: bill.period === "year" ? "numeric" : undefined });
  // The owner comes first, so the owner never loses a seat.
  const holders = people.filter(({ hasSeat }) => hasSeat).sort((a, b) => Number(b.owner ?? false) - Number(a.owner ?? false));
  const free = paid - holders.length;
  /** With more people than seats, the last ones to get a seat lose it first. */
  const losing = holders.slice(next);
  const end = day(bill.end);

  const words = search.trim().toLowerCase();
  const found = ({ name = "", email }: SeatPerson) => `${name} ${email}`.toLowerCase().includes(words);
  const groups = [
    { label: "With a seat", list: [...holders, ...people.filter(({ id }) => taken[id])].filter(found).sort((a, b) => people.indexOf(a) - people.indexOf(b)) },
    { label: "Without a seat", note: withoutSeat, list: people.filter(({ id, hasSeat }) => !hasSeat && !taken[id]).filter(found) },
  ].filter(({ list }) => list.length > 0);

  const setProblem = (id: string, text = "") => setProblems((all) => ({ ...all, [id]: text }));
  const mark = (id: string, state?: "undo" | "leaving") =>
    setTaken((all) => {
      const next = { ...all };
      if (state) next[id] = state;
      else delete next[id];
      return next;
    });
  const setSeat = (id: string, hasSeat: boolean) => setPeople((all) => all.map((one) => (one.id === id ? { ...one, hasSeat } : one)));
  /** The last one to get a seat stands last in the list. */
  const seat = (id: string) => setPeople((all) => [...all.filter((one) => one.id !== id), ...all.filter((one) => one.id === id).map((one) => ({ ...one, hasSeat: true }))]);
  const focusRow = (id: string, preventScroll: boolean) => root.current?.querySelector<HTMLElement>(`[data-seat="${CSS.escape(id)}"]`)?.focus({ preventScroll });

  function tryOut(seats?: number, person?: SeatPerson) {
    setDraft(seats);
    setGiveTo(seats !== undefined && seats > holders.length ? person : undefined);
    setFailed(false);
    setNews("");
  }

  /** Moves people to the number of seats, because that is where they go on. */
  function askForMore(seats: number, person?: SeatPerson) {
    flushSync(() => tryOut(seats, person));
    priceTitle.current?.focus({ preventScroll: true });
    priceTitle.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  async function confirm(to: number, due: number) {
    if (saving || !bill) return;
    setSaving(true);
    setFailed(false);
    const added = to - paid;
    try {
      await onChangeSeats({ seats: to, due, start: added > 0 ? today : bill.end, giveTo: giveTo?.id });
      flushSync(() => {
        setNext(to);
        if (added > 0) setPaid(to);
        if (giveTo) seat(giveTo.id);
        setDraft(undefined);
        setGiveTo(undefined);
        setNews(
          added > 0
            ? `You paid ${money(due)} for ${seatsOf(added)}.${giveTo ? ` ${giveTo.name ?? giveTo.email} has one now.` : ""}`
            : to === paid
              ? `You keep ${seatsOf(paid)}.`
              : "The change is saved.",
        );
        setSaving(false);
      });
      // The button that was pressed is gone, so the keyboard goes on from the title.
      priceTitle.current?.focus();
    } catch {
      setFailed(true);
      setSaving(false);
    }
  }

  async function move(person: SeatPerson, hasSeat: boolean, goBack: () => void) {
    setProblem(person.id);
    try {
      await inOrder(() => onMoveSeat(person.id, hasSeat));
    } catch {
      flushSync(() => {
        goBack();
        setProblem(person.id, "That did not work. Try again.");
      });
      // The button that had the focus went away with the row.
      if (document.activeElement === document.body) focusRow(person.id, true);
    }
  }

  function give(person: SeatPerson, byKeyboard: boolean) {
    if (free <= 0) return askForMore(holders.length + 1, person);
    flushSync(() => seat(person.id));
    // People who use a mouse stay where they are, to give the next seat.
    focusRow(person.id, !byKeyboard);
    move(person, true, () => setSeat(person.id, false));
  }

  function takeBack(person: SeatPerson) {
    setSeat(person.id, false);
    mark(person.id, "undo");
    move(person, false, () => {
      setSeat(person.id, true);
      mark(person.id);
    });
  }

  function undo(person: SeatPerson) {
    // Somebody else has the seat by now.
    if (free <= 0) {
      mark(person.id);
      return askForMore(holders.length + 1, person);
    }
    flushSync(() => {
      setSeat(person.id, true);
      mark(person.id);
    });
    focusRow(person.id, true);
    move(person, true, () => setSeat(person.id, false));
  }

  /** Undo is over. The row closes, and the person shows up in the other list. */
  function leave(id: string) {
    mark(id, "leaving");
    setTimeout(() => mark(id), 300);
  }

  const last = new Intl.ListFormat(locale).format([...losing.slice(0, 3).map(({ name, email }) => name ?? email), ...(losing.length > 3 ? [`${losing.length - 3} more`] : [])]);

  return (
    <Card ref={root} className="@container w-full max-w-4xl gap-0 overflow-hidden p-0 text-sm">
      <div className="grid grid-cols-[minmax(0,1fr)] @2xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="flex min-w-0 flex-col p-4 @lg:p-5">
          <h2 ref={title} tabIndex={-1} className="text-lg leading-6 font-semibold outline-none">
            Seats
          </h2>
          <p role="status" className="mt-0.5 mb-5 text-muted-foreground tabular-nums @2xl:mt-1 @2xl:text-2xl @2xl:font-semibold @2xl:tracking-tight @2xl:text-pretty @2xl:text-foreground">
            {free >= 0 ? `${holders.length} of ${paid} taken, ${free > 0 ? `${free} free` : "none free"}` : `${holders.length} people for ${seatsOf(paid)}`}
          </p>
          <SeatMap holders={holders} paid={paid} to={draft ?? next} locale={locale} />
          {losing.length > 0 && (
            <Alert
              type="warning"
              className="mt-5"
              title={free < 0 ? `${holders.length} people have a seat, but you pay for ${paid}` : `From ${end}, you have ${seatsOf(next)} for ${holders.length} people`}
              action={
                free < 0 &&
                draft === undefined && (
                  <Button size="sm" variant="secondary" onClick={() => askForMore(holders.length)}>
                    Add {seatsOf(-free)}
                  </Button>
                )
              }
            >
              {last} got a seat last, and {losing.length === 1 ? "loses" : "lose"} it on {end}. To choose others, take back their seats before that day.
            </Alert>
          )}
        </div>
        <SeatPrice
          title={priceTitle}
          bill={bill}
          paid={paid}
          next={next}
          draft={draft}
          onDraft={(seats) => tryOut(seats, giveTo)}
          forWhom={giveTo && (giveTo.name ?? giveTo.email)}
          onConfirm={confirm}
          onCancel={() => {
            const person = giveTo;
            flushSync(() => tryOut(undefined));
            // Back to the button people came from.
            if (person) focusRow(person.id, false);
            else priceTitle.current?.focus();
          }}
          saving={saving}
          failed={failed}
          news={news}
          today={today}
          taxName={taxName}
          card={card}
          billingHref={billingHref}
          currency={currency}
          locale={locale}
        />
      </div>

      {people.length > 10 && (
        <div className="px-4 pt-3 pb-4 @lg:px-5">
          <SearchField aria-label="Search people" placeholder="Name or email" value={search} onValueChange={setSearch} className="@lg:max-w-72" />
        </div>
      )}
      {groups.length === 0 && (
        <EmptyState
          className="border-t"
          kind={words ? "no-results" : "first"}
          title={words ? `Nobody matches “${search.trim()}”` : "Nobody is here yet"}
          description={words ? "Try a part of the name or the email." : "Invite people first. Then give them a seat here."}
        />
      )}
      {groups.map(({ label, note, list }) => (
        <Group key={label} label={label} note={note}>
          {list.map((person) => (
            <li key={person.id}>
              <Fold open={taken[person.id] !== "leaving"}>
                {taken[person.id] ? (
                  <RemovedRow
                    text={`${person.name ?? person.email} has no seat any more.${person.name ? "" : " The invite stays."}`}
                    problem={problems[person.id]}
                    onUndo={() => undo(person)}
                    onGone={() => leave(person.id)}
                    nextFocus={title}
                  />
                ) : (
                  <SeatRow
                    person={person}
                    until={losing.includes(person) ? end : undefined}
                    problem={problems[person.id]}
                    day={dayWriter(locale)}
                    onPress={(byKeyboard) => (person.hasSeat ? takeBack(person) : give(person, byKeyboard))}
                  />
                )}
              </Fold>
            </li>
          ))}
        </Group>
      ))}
    </Card>
  );
}

function Group({ label, note, children }: { label: string; note?: string; children: ReactNode }) {
  return (
    <section aria-label={label} className="border-t">
      <h3 className="px-4 pt-4 pb-1.5 text-base font-semibold @lg:px-5">{label}</h3>
      {note && <p className="-mt-1 px-4 pb-1.5 text-pretty text-muted-foreground @lg:px-5">{note}</p>}
      <ul className="divide-y">{children}</ul>
    </section>
  );
}

function Loading() {
  return (
    <Card className="@container w-full max-w-4xl gap-0 p-0 text-sm">
      <h2 className="px-4 pt-4 text-lg leading-6 font-semibold @lg:px-5 @lg:pt-5">Seats</h2>
      <p role="status" className="sr-only">
        Loading the seats
      </p>
      <div aria-hidden="true">
        <div className="flex flex-wrap gap-2.5 px-4 pt-5 pb-6 @lg:px-5">
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} className="size-10 rounded-full" />
          ))}
        </div>
        {[36, 44, 32, 40].map((width) => (
          <div key={width} className="flex h-14 items-center gap-3 border-t px-4 @lg:px-5">
            <Skeleton className="size-9 rounded-full" />
            <Skeleton style={{ width: `${width}%` }} />
          </div>
        ))}
      </div>
    </Card>
  );
}
