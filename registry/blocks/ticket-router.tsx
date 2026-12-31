"use client";

import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { EmptyState } from "@/components/presets/empty-state";
import { Skeleton } from "@/components/presets/skeleton";
import { type RouterLesson, type RouterTeam, type RouterTicket, TeamColumn, tintOf } from "@/components/presets/ticket-router-parts";
import { cn } from "@/lib/utils";

export type { RouterLesson, RouterTeam, RouterTicket } from "@/components/presets/ticket-router-parts";

export interface TicketRouterProps {
  teams: RouterTeam[];
  /** The messages that were sorted, newest first. New ones can come in at any time. Leave it out while you load. */
  tickets?: RouterTicket[];
  /** Gives a message to another team, and to no team with null. Give back what the AI learned from it, if anything. Throw an error when it did not work. */
  onMove: (ticket: string, team: string | null) => Promise<{ lesson?: RouterLesson } | void>;
  /** What people taught it before. */
  lessons?: RouterLesson[];
  /** Makes it forget a lesson. Without it, the button is not there. */
  onForget?: (lesson: string) => Promise<unknown>;
  title?: string;
  locale?: string;
  className?: string;
}

/** Messages that an AI gives to the right team. People see why, move a wrong one, and see what it learned. */
export function TicketRouter({ tickets, ...props }: TicketRouterProps) {
  return tickets ? <Router tickets={tickets} {...props} /> : <Loading title={props.title} teams={props.teams} className={props.className} />;
}

const defaultTitle = "Sorting messages";

/** What a person did here. It counts until the server says something else about that message. */
interface Move {
  from: string | null;
  to: string | null;
  /** It was an undo, so nobody chose anything. */
  isUndo: boolean;
  /** The server has it too. */
  isKnown?: boolean;
  lesson?: RouterLesson;
}

function Router({ teams, tickets: given, onMove, lessons: before = [], onForget, title = defaultTitle, locale = "en-US", className }: TicketRouterProps & { tickets: RouterTicket[] }) {
  const [moves, setMoves] = useState<Record<string, Move>>({});
  const [forgotten, setForgotten] = useState<string[]>([]);
  const [saving, setSaving] = useState<string>();
  const [problem, setProblem] = useState<{ id: string; text: string }>();
  const root = useRef<HTMLDivElement>(null);
  /** Where every message was before a move. */
  const places = useRef<Map<string, DOMRect>>(undefined);

  const known = given.filter(({ id, team }) => moves[id] && !moves[id].isKnown && moves[id].to === team);
  if (known.length > 0) setMoves({ ...moves, ...Object.fromEntries(known.map(({ id }) => [id, { ...moves[id], isKnown: true }])) });
  function moveOf({ id, team }: RouterTicket) {
    const move = moves[id];
    return move && (team === move.to || (!move.isKnown && team === move.from)) ? move : undefined;
  }
  const tickets = given.map((ticket) => {
    const move = moveOf(ticket);
    return move ? { ...ticket, team: move.to } : ticket;
  });
  const isTeam = (id: string | null) => teams.some((team) => team.id === id);
  // A team that is gone must not hide its messages.
  const open = tickets.filter(({ team }) => !isTeam(team));
  const [chosen, setChosen] = useState<string>();
  const current = tickets.find(({ id }) => id === chosen) ?? open[0] ?? tickets[0];
  const lessons = [...Object.values(moves).flatMap(({ lesson }) => lesson ?? []), ...before].filter(({ id }, index, all) => !forgotten.includes(id) && all.findIndex((one) => one.id === id) === index);
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format;
  const count = new Intl.NumberFormat(locale).format;

  // The moved message flies from its old place to the new one, and the others close the gap.
  useLayoutEffect(() => {
    const old = places.current;
    places.current = undefined;
    if (!old || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const element of root.current?.querySelectorAll<HTMLElement>("[data-ticket]") ?? []) {
      const from = old.get(element.dataset.ticket!);
      const to = element.getBoundingClientRect();
      if (!from || (from.left === to.left && from.top === to.top)) continue;
      const isFar = from.left !== to.left;
      element.animate?.({ translate: [`${from.left - to.left}px ${from.top - to.top}px`, "0 0"], zIndex: isFar ? [10, 10] : [0, 0] }, { duration: isFar ? 380 : 260, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    }
  }, [moves]);
  function remember() {
    places.current = new Map([...(root.current?.querySelectorAll<HTMLElement>("[data-ticket]") ?? [])].map((element) => [element.dataset.ticket!, element.getBoundingClientRect()]));
  }

  const focusTitle = () => {
    const heading = root.current?.querySelector<HTMLElement>("[data-title]");
    heading?.focus({ preventScroll: true });
    // On a phone the list is below, so the message comes into view.
    heading?.closest("[data-current]")?.scrollIntoView?.({ block: "nearest" });
  };
  function show(id: string) {
    flushSync(() => {
      setChosen(id);
      setProblem(undefined);
    });
    focusTitle();
  }

  async function move(ticket: RouterTicket, to: string | null, isUndo = false) {
    if (saving) return;
    const { id } = ticket;
    const original = given.find((one) => one.id === id)!.team;
    const old = moves[id];
    remember();
    flushSync(() => {
      setChosen(id);
      setSaving(id);
      setProblem(undefined);
      setMoves((now) => ({ ...now, [id]: { from: original, to, isUndo } }));
    });
    focusTitle();
    try {
      const answer = await onMove(id, to);
      const lesson = answer?.lesson;
      if (lesson && !isUndo) setMoves((now) => (now[id] ? { ...now, [id]: { ...now[id], lesson } } : now));
    } catch {
      remember();
      setMoves(({ [id]: gone, ...rest }) => (void gone, old ? { ...rest, [id]: old } : rest));
      setProblem({ id, text: "It was not moved. Try again." });
    }
    setSaving(undefined);
  }

  async function forget(lesson: RouterLesson) {
    flushSync(() => {
      setProblem(undefined);
      setForgotten((now) => [...now, lesson.id]);
    });
    // Its button is gone, and so may be the whole list.
    (root.current?.querySelector<HTMLElement>("[data-lessons]") ?? root.current?.querySelector<HTMLElement>("[data-title]"))?.focus({ preventScroll: true });
    try {
      await onForget?.(lesson.id);
    } catch {
      setForgotten((now) => now.filter((id) => id !== lesson.id));
      setProblem({ id: "lessons", text: `It still knows “${lesson.text}”. Try again.` });
    }
  }

  const teamName = (id: string | null) => teams.find((team) => team.id === id)?.name;

  return (
    <Card ref={root} data-slot="ticket-router" className={cn("@container w-full max-w-5xl gap-0 overflow-clip p-0 text-sm", className)}>
      <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 p-4 @2xl:px-5 @2xl:py-4">
        <h2 className="text-lg leading-6 font-semibold">{title}</h2>
        <p className="text-muted-foreground tabular-nums">
          {count(tickets.length)} {tickets.length === 1 ? "message" : "messages"}
          {open.length > 0 ? `, ${count(open.length)} ${open.length === 1 ? "waits" : "wait"} for you` : tickets.length > 0 && ", all with a team"}
        </p>
      </header>

      {current ? (
        <>
          <Current
            key={current.id}
            ticket={current}
            teams={teams}
            move={moves[current.id] && moveOf(given.find(({ id }) => id === current.id)!)}
            forgotten={forgotten}
            saving={saving === current.id}
            busy={saving !== undefined}
            problem={problem?.id === current.id ? problem.text : ""}
            next={open.find(({ id }) => id !== current.id)}
            left={open.filter(({ id }) => id !== current.id).length}
            percent={percent}
            teamName={teamName}
            onMove={(to) => move(current, to)}
            onUndo={(to) => move(current, to, true)}
            onShow={show}
          />
          <div className="grid gap-x-4 gap-y-6 border-t bg-muted p-4 @sm:grid-cols-2 @3xl:auto-cols-[minmax(10rem,1fr)] @3xl:grid-flow-col @3xl:grid-cols-none @3xl:overflow-x-auto @2xl:p-5">
            <TeamColumn name="Not sure" tint="bg-yellow-soft text-yellow-ink" tickets={open} current={current.id} moved={[]} onOpen={show} percent={percent} empty="Nothing waits for you." />
            {teams.map((team, index) => (
              <TeamColumn
                key={team.id}
                name={team.name}
                tint={tintOf(index)}
                tickets={tickets.filter((ticket) => ticket.team === team.id)}
                current={current.id}
                moved={given.filter((ticket) => moveOf(ticket)?.isUndo === false).map(({ id }) => id)}
                onOpen={show}
                percent={percent}
                empty="No messages yet."
              />
            ))}
          </div>
        </>
      ) : (
        <EmptyState className="border-t" title="No messages yet" description="When one comes in, it goes to the right team by itself. The ones it is not sure about wait here for you." />
      )}

      {lessons.length > 0 && (
        <section aria-label="What you taught it" className="border-t p-4 @2xl:p-5">
          <h3 data-lessons="" tabIndex={-1} className="w-fit rounded-sm text-base font-semibold outline-ring focus-visible:outline-2 focus-visible:outline-offset-2">What you taught it</h3>
          <ul className="mt-2 divide-y">
            {lessons.map((lesson) => (
              <li key={lesson.id} className="flex items-center gap-4 py-1.5 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
                <span className="min-w-0 flex-1 py-1.5 text-pretty wrap-anywhere">{lesson.text}</span>
                {onForget && (
                  <Button variant="secondary" size="sm" onClick={() => forget(lesson)}>
                    Forget<span className="sr-only"> “{lesson.text}”</span>
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      {problem?.id === "lessons" && (
        <p role="alert" className="px-4 pb-4 text-destructive @2xl:px-5">
          {problem.text}
        </p>
      )}
    </Card>
  );
}

interface CurrentProps {
  ticket: RouterTicket;
  teams: RouterTeam[];
  /** What people did with it here. */
  move?: Move;
  forgotten: string[];
  saving: boolean;
  /** This one or another one is on its way. */
  busy: boolean;
  problem: string;
  /** Another one that waits. */
  next?: RouterTicket;
  left: number;
  percent: (share: number) => string;
  teamName: (id: string | null) => string | undefined;
  onMove: (to: string | null) => void;
  onUndo: (to: string | null) => void;
  onShow: (id: string) => void;
}

/** The message people look at: what it says, why it went there, and where else it can go. */
function Current({ ticket, teams, move, forgotten, saving, busy, problem, next, left, percent, teamName, onMove, onUndo, onShow }: CurrentProps) {
  const { subject, text, from, at, team, sure, why, guesses = [], byPerson } = ticket;
  const now = teamName(team);
  const guessOf = (id: string) => guesses.find((guess) => guess.team === id)?.sure ?? 0;
  // The best guess comes first, so most of the time it is the first button.
  const others = teams.filter(({ id }) => id !== team).sort((a, b) => guessOf(b.id) - guessOf(a.id));
  const isMoved = move && !move.isUndo;
  const lesson = move?.lesson && !forgotten.includes(move.lesson.id) ? move.lesson : undefined;

  return (
    <article data-current="" className="scroll-my-4 border-t p-4 transition-opacity duration-200 motion-reduce:transition-none @2xl:p-5 starting:opacity-0">
      <div className="grid gap-x-10 gap-y-5 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <div className="min-w-0">
          <h3 data-title="" tabIndex={-1} className="w-fit rounded-sm text-xl leading-7 font-semibold tracking-tight text-pretty outline-ring wrap-anywhere focus-visible:outline-2 focus-visible:outline-offset-2">
            {subject}
          </h3>
          <p className="mt-1 text-muted-foreground">
            {from}
            {at && <>, {at}</>}
          </p>
          <p className="mt-3 max-h-60 max-w-prose overflow-y-auto text-base text-pretty wrap-anywhere whitespace-pre-wrap">{text}</p>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <div role="status" className={cn("rounded-lg px-4 py-3.5 transition-colors duration-300 motion-reduce:transition-none", isMoved ? "bg-green-soft text-green-ink" : now ? "bg-muted" : "bg-yellow-soft text-yellow-ink")}>
            {isMoved ? (
              <>
                <p className="text-base font-semibold">{saving ? "Moving to" : "Moved to"} {now}</p>
                {lesson && <p className="mt-0.5 text-pretty wrap-anywhere">It learned: {lesson.text}</p>}
              </>
            ) : now ? (
              <>
                <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="text-base font-semibold">Went to {now}</span>
                  <span className="tabular-nums">{byPerson ? "By a person" : `${percent(sure)} sure`}</span>
                </p>
                <p className="mt-0.5 text-pretty wrap-anywhere text-muted-foreground">{why}</p>
              </>
            ) : (
              <>
                <p className="text-base font-semibold">Where does it belong?</p>
                <p className="mt-0.5 text-pretty wrap-anywhere">{why}</p>
              </>
            )}
          </div>

          {isMoved ? (
            <div className="flex flex-wrap items-center gap-2">
              {next && (
                <Button disabled={saving} onClick={() => onShow(next.id)}>
                  Next one, {left} left
                </Button>
              )}
              <Button variant="secondary" disabled={busy} onClick={() => onUndo(move.from)}>
                Undo
              </Button>
            </div>
          ) : (
            <div role="group" aria-label={now ? "Move it to another team" : "Give it to a team"}>
              {now && <p className="mb-2 text-muted-foreground">Wrong team? Move it to</p>}
              <div className="flex flex-wrap gap-1.5">
                {others.map((one, index) => {
                  // The best guess says what it does and has a line of its own. Black alone could look like a choice that is made already.
                  const isBest = !now && index === 0 && guessOf(one.id) > 0;
                  return (
                    <Button
                      key={one.id}
                      variant={isBest ? "default" : "secondary"}
                      size={now ? "sm" : "default"}
                      className={cn("max-w-full min-w-0", isBest ? "w-full" : !now && "flex-1")}
                      disabled={busy}
                      onClick={() => onMove(one.id)}
                    >
                      {isBest ? `Move to ${one.name}` : one.name}
                      {guessOf(one.id) > 0 && <span className="font-normal tabular-nums opacity-75">{percent(guessOf(one.id))}</span>}
                    </Button>
                  );
                })}
              </div>
            </div>
          )}
          <Alert>{problem}</Alert>
        </div>
      </div>
    </article>
  );
}

function Alert({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="text-destructive empty:hidden">
      {children}
    </p>
  );
}

function Loading({ title = defaultTitle, teams, className }: { title?: string; teams: RouterTeam[]; className?: string }) {
  return (
    <Card aria-busy="true" className={cn("@container w-full max-w-5xl gap-0 overflow-clip p-0 text-sm", className)}>
      <h2 className="p-4 text-lg leading-6 font-semibold @2xl:px-5 @2xl:py-4">{title}</h2>
      <p role="status" className="sr-only">
        Loading the messages
      </p>
      <div aria-hidden="true">
        <div className="flex flex-col gap-3 border-t p-4 @2xl:p-5">
          <Skeleton className="h-5 w-56" />
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="mt-2 h-3.5 max-w-md" />
          <Skeleton className="h-3.5 max-w-xs" />
        </div>
        <div className="grid gap-4 border-t bg-muted p-4 @sm:grid-cols-2 @3xl:auto-cols-fr @3xl:grid-flow-col @3xl:grid-cols-none @2xl:p-5">
          {[{ id: "open" }, ...teams].map(({ id }) => (
            <div key={id} className="flex flex-col gap-2">
              <Skeleton className="mb-1 h-4 w-20" />
              <Skeleton className="h-16 rounded-lg" />
              <Skeleton className="h-16 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
