"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { EmptyState } from "@/components/presets/empty-state";
import { Icon, OpenLead } from "@/components/presets/lead-list-open";
import { ScoreTile } from "@/components/presets/lead-list-score";
import { byDate, byScore, dayWriter, type Lead, type LeadStep, rank, writeDue } from "@/components/presets/lead-list-state";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

/** How many leads show below the open one before people ask for the rest. */
const few = 8;
/** The columns of a row and of the names above, when there is room for all five. */
const columns = "gap-x-3.5 @2xl:grid-cols-[2.75rem_minmax(0,1.5fr)_minmax(0,0.8fr)_minmax(0,1.1fr)_5rem]";

export interface LeadListProps {
  title?: string;
  /** Leave it out while you load. */
  leads?: Lead[];
  /** The day of today, such as "2026-12-23". It decides who is back in the list. */
  today: string;
  /** Saves a step. It is null when people take the last one back. Throw an error when it did not work. */
  onStep: (leadId: string, step: LeadStep | null) => Promise<unknown>;
  /** How to write the value of a deal. */
  format?: Intl.NumberFormatOptions;
  /** Shows gray shapes, also when the leads are missing. */
  loading?: boolean;
  /** Says that loading did not work. */
  failed?: boolean;
  onRetry?: () => void;
  locale?: string;
}

export function LeadList({
  title = "Who to talk to next",
  leads,
  today,
  onStep,
  format = { style: "currency", currency: "EUR", maximumFractionDigits: 0 },
  loading,
  failed,
  onRetry,
  locale = "en-US",
}: LeadListProps) {
  /** What people did here, on top of the history of each lead. */
  const [steps, setSteps] = useState<Record<string, LeadStep[] | undefined>>({});
  const [chosen, setChosen] = useState<string>();
  const [drafts, setDrafts] = useState<Record<string, string | undefined>>({});
  const [news, setNews] = useState<{ text: string; undo?: Lead; failed?: boolean; step?: LeadStep }>();
  const [isLong, setIsLong] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const openTitle = useRef<HTMLHeadingElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  /** What the server has for each lead, the steps that did not get there, the ones people took back, and the calls that still run. */
  const server = useRef<Record<string, { saved: LeadStep[]; missed: LeadStep[]; taken: LeadStep[]; queue: Promise<unknown>; press: number }>>({});

  if (loading || failed || !leads?.length) return <Without title={title} loading={loading || (!leads && !failed)} failed={failed} onRetry={onRetry} />;

  const all = leads.map((lead) => rank(lead, steps[lead.id] ?? lead.history ?? [], today));
  const list = all.filter(({ waits }) => !waits).sort(byScore);
  const waiting = all.filter(({ waits }) => waits).sort(byDate);
  const open = list.find(({ lead }) => lead.id === chosen) ?? list[0];
  const place = list.indexOf(open);
  // The open lead does not have to be the first one, and always shows.
  const shown = isLong || list.length <= few + 1 ? list : list.slice(0, Math.max(few, place + 1));
  const money = new Intl.NumberFormat(locale, format).format;
  const shortDay = dayWriter(locale, { month: "short", day: "numeric" });
  const day = dayWriter(locale, { weekday: "long", month: "long", day: "numeric" });

  const worth = list.reduce((sum, { lead }) => sum + (lead.value ?? 0), 0);

  /** Changes the list, and lets every lead slide from its old to its new place. */
  function move(change: () => void) {
    const rows = () => [...(card.current?.querySelectorAll<HTMLElement>("[data-lead]") ?? [])];
    const before = new Map(rows().map((row) => [row.dataset.lead, row.getBoundingClientRect().top]));
    flushSync(change);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const row of rows()) {
      row.getAnimations().forEach((animation) => animation.cancel());
      const from = before.get(row.dataset.lead);
      const far = from === undefined ? 0 : from - row.getBoundingClientRect().top;
      if (far) row.animate({ transform: [`translateY(${far}px)`, "none"] }, { duration: 420, easing: "cubic-bezier(0.16,1,0.3,1)" });
    }
  }

  function choose(id: string) {
    move(() => setChosen(id));
    openTitle.current?.focus();
  }

  /** Shows a change at once and saves it. When that fails, the lead goes back to what the server has. */
  function send(lead: Lead, next: LeadStep[], step: LeadStep | null) {
    const own = (server.current[lead.id] ??= { saved: lead.history ?? [], missed: [], taken: [], queue: Promise.resolve(), press: 0 });
    const press = ++own.press;
    const reached = () => next.filter((one) => !own.missed.includes(one));
    // One after the other, so the server gets them in the order people pressed.
    own.queue = own.queue
      // A step that never got there needs no taking back, or the server would lose an older one.
      .then(() => (step || reached().length < own.saved.length ? onStep(lead.id, step) : undefined))
      .then(
        () => {
          own.saved = reached();
          setNews((now) => (now?.step && now.step === step ? { ...now, text: `The note about ${lead.name} is saved.` } : now));
        },
        () => {
          if (step) own.missed.push(step);
          // Newer steps of the same lead stay, but people hear that this one is lost.
          if (own.press !== press) {
            if (!step || own.taken.includes(step)) return;
            setSteps((all) => ({ ...all, [lead.id]: all[lead.id]?.filter((one) => one !== step) }));
            setNews({ text: `One step for ${lead.name} was not saved${step.note ? `: “${step.note}”` : ""}. Do it again.`, failed: true });
            return;
          }
          // The lead comes back into the list, but does not take the place of the one people are at now.
          setChosen(openTitle.current?.dataset.title);
          setSteps((now) => ({ ...now, [lead.id]: own.saved }));
          setDrafts((now) => ({ ...now, [lead.id]: now[lead.id] || step?.note }));
          setNews({ text: `${lead.name} was not saved and is back where it was before. Try again.`, failed: true });
        },
      );
  }

  function act(lead: Lead, history: LeadStep[], part: Omit<LeadStep, "on">) {
    const step: LeadStep = { ...part, on: today };
    const next = [...history, step];
    move(() => {
      setSteps((now) => ({ ...now, [lead.id]: next }));
      setChosen(undefined);
      setDrafts((now) => ({ ...now, [lead.id]: undefined }));
      setNews({
        text: step.kind === "note" ? `Saving the note about ${lead.name}.` : `${lead.name} is back on ${day(step.date!)}${step.kind === "call" ? ", for the call" : ""}.`,
        undo: lead,
        // A note says that it is saved when it is.
        step: step.kind === "note" ? step : undefined,
      });
    });
    // The list moved on, so the keyboard goes on with the next lead.
    (openTitle.current ?? heading.current)?.focus();
    send(lead, next, step);
  }

  function takeBack(lead: Lead) {
    const history = steps[lead.id] ?? [];
    const last = history.at(-1);
    const next = history.slice(0, -1);
    move(() => {
      setSteps((now) => ({ ...now, [lead.id]: next }));
      setChosen(lead.id);
      setDrafts((now) => ({ ...now, [lead.id]: now[lead.id] || last?.note }));
      setNews(undefined);
    });
    openTitle.current?.focus();
    if (last) server.current[lead.id]?.taken.push(last);
    send(lead, next, null);
  }

  return (
    <Card ref={card} className="@container w-full max-w-3xl gap-0 p-0">
      <div className="p-4 pb-4 @lg:p-5 @lg:pb-4">
        <h2 ref={heading} tabIndex={-1} className="text-lg leading-6 font-semibold outline-none">
          {title}
        </h2>
        <div className="mt-1 flex min-h-8 flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
          <p role="status" className={cn("text-pretty", news?.failed && "text-destructive")}>
            {news?.text ?? `${list.length} ${list.length === 1 ? "lead" : "leads"}${worth ? ` worth ${money(worth)}` : ""}, the highest score first`}
          </p>
          {news?.undo && (
            <Button variant="secondary" size="sm" onClick={() => news.undo && takeBack(news.undo)}>
              Undo
            </Button>
          )}
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState className="border-t" title="Nobody is left for today" description={waiting.length ? `${waiting[0].lead.name} is back on ${day(waiting[0].waits!.date!)}.` : "New leads show up here."} />
      ) : (
        <>
        <div aria-hidden="true" className={cn("hidden px-5 pb-2 text-xs text-muted-foreground @2xl:grid", columns)}>
          {["Score", "Lead", "Came from", "Next step"].map((name) => (
            <span key={name}>{name}</span>
          ))}
          <span className="text-end">Value</span>
        </div>
        <ol className="flex flex-col px-2 pb-3 @lg:px-3">
          {shown.map((ranked) => {
            const { lead, score, reasons, next } = ranked;
            const due = next?.date ? writeDue(next.date, today, shortDay) : undefined;
            return (
              <li key={lead.id} data-lead={lead.id} className={cn("bg-card", ranked === open && "relative z-1 not-first:mt-1.5 not-last:mb-1.5")}>
                {ranked === open ? (
                  <OpenLead
                    ranked={ranked}
                    draft={drafts[lead.id] ?? ""}
                    onDraft={(text) => setDrafts({ ...drafts, [lead.id]: text })}
                    onStep={(step) => act(lead, ranked.history, step)}
                    title={openTitle}
                    today={today}
                    money={money}
                    locale={locale}
                  />
                ) : (
                  <button type="button" onClick={() => choose(lead.id)} className={cn("grid w-full cursor-pointer grid-cols-[2.75rem_minmax(0,1fr)_auto] gap-y-1 rounded-lg px-3 py-3 text-left text-sm outline-ring transition-colors hover:bg-accent focus-visible:outline-2 @2xl:items-center", columns)}>
                    <ScoreTile score={score} className="@max-2xl:row-span-2" />
                    <span className="min-w-0">
                      <Who lead={lead} />{" "}
                      <span className="line-clamp-2 text-pretty text-muted-foreground @md:line-clamp-1">{drafts[lead.id] ? "Your note is not saved yet" : reasonOf(reasons)}</span>
                    </span>{" "}
                    {/* On a phone the source waits until the lead is open. */}
                    <span className="truncate text-muted-foreground @max-2xl:sr-only">
                      <span className="sr-only">Came from</span>{" "}
                      {lead.source ?? "Not known"}
                    </span>{" "}
                    <span className="min-w-0 @max-2xl:order-last @max-2xl:col-span-2 @max-2xl:flex @max-2xl:flex-wrap @max-2xl:gap-x-2">
                      <span className="sr-only">Next step:</span>{" "}
                      <span className={cn("block truncate", !next && "text-muted-foreground")}>{next?.text ?? "Nothing planned"}</span>{" "}
                      {due && <span className={cn("block", due.isLate ? "font-medium text-destructive" : "text-muted-foreground")}>{due.text}</span>}
                    </span>{" "}
                    <span className="text-end font-medium tabular-nums">{lead.value !== undefined && money(lead.value)}</span>
                  </button>
                )}
              </li>
            );
          })}
        </ol>
        </>
      )}
      {list.length > shown.length && (
        <Button variant="ghost" size="sm" className="mb-3 self-center text-muted-foreground" onClick={() => setIsLong(true)}>
          Show {list.length - shown.length} more
        </Button>
      )}

      {waiting.length > 0 && (
        <section aria-label="Comes back later" className="border-t px-2 pt-4 pb-3 @lg:px-3">
          <h3 className="px-3 pb-1 text-sm font-semibold">Comes back later</h3>
          <ul>
            {waiting.map(({ lead, waits, history }) => (
              <li key={lead.id} data-lead={lead.id} className="flex items-center gap-3.5 bg-card px-3 py-2.5 text-sm">
                <DateTile date={waits!.date!} locale={locale} />
                <span className="min-w-0 flex-1">
                  <Who lead={lead} />
                  <span className="flex min-w-0 items-start gap-1.5 text-muted-foreground">
                    {waits!.kind === "call" && <Icon path="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1Z" className="mt-[0.2rem] size-3.5 shrink-0" />}
                    <span className="line-clamp-3 text-pretty @md:line-clamp-1">{[waits!.kind === "call" ? "Call" : "Not now", waits!.note].filter(Boolean).join(": ")}</span>
                  </span>
                </span>
                <Button variant="secondary" size="sm" aria-label={`Bring back ${lead.name}`} onClick={() => bringBack(lead, history)}>
                  Bring back
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Card>
  );

  /** Ends the waiting today. The note stays in the history. */
  function bringBack(lead: Lead, history: LeadStep[]) {
    const last = history.at(-1)!;
    const step: LeadStep = { ...last, date: today };
    const next = [...history.slice(0, -1), step];
    move(() => {
      setSteps((now) => ({ ...now, [lead.id]: next }));
      setChosen(lead.id);
      setNews(undefined);
    });
    openTitle.current?.focus();
    send(lead, next, step);
  }
}

/** On a phone the company has its own line, so neither name is cut. */
function Who({ lead }: { lead: Lead }) {
  return (
    <span className="block min-w-0 @md:truncate">
      <span className="font-medium">{lead.name}</span>
      <span className="text-muted-foreground @max-md:block">
        <span className="@max-md:sr-only">, </span>
        {lead.company}
      </span>
    </span>
  );
}

/** The reason that says most, for or against. */
const reasonOf = (reasons: Lead["reasons"]) => [...reasons].sort((a, b) => Math.abs(b.points) - Math.abs(a.points))[0]?.text ?? "No reason yet";

function DateTile({ date, locale }: { date: string; locale: string }) {
  return (
    <span className="grid size-10 shrink-0 place-content-center rounded-md bg-chosen text-center text-chosen-ink">
      <span className="text-xs leading-3.5">{dayWriter(locale, { month: "short" })(date)}</span>
      <span className="text-sm leading-4 font-semibold tabular-nums">{dayWriter(locale, { day: "numeric" })(date)}</span>
    </span>
  );
}

/** What shows while there are no leads: loading, a problem, or nothing yet. */
function Without({ title, loading, failed, onRetry }: Pick<LeadListProps, "title" | "loading" | "failed" | "onRetry">) {
  return (
    <Card aria-busy={loading} className="@container w-full max-w-3xl gap-0 p-0">
      <h2 className="p-4 pb-4 text-lg leading-6 font-semibold @lg:p-5 @lg:pb-4">{title}</h2>
      {loading ? (
        <div className="px-4 pb-5 @lg:px-5">
          <span role="status" className="sr-only">
            Loading the leads
          </span>
          <Skeleton className="h-64 rounded-xl opacity-60" />
          {[52, 40, 46].map((width) => (
            <div key={width} className="mt-5 flex items-center gap-3.5">
              <Skeleton className="size-10" />
              <Skeleton className="h-3.5" style={{ width: `${width}%` }} />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          className="border-t"
          kind={failed ? "error" : "first"}
          title={failed ? "The leads did not load" : "No leads yet"}
          description={failed ? "Check your connection and try again." : "Everybody who asks about your work shows up here."}
          action={
            failed &&
            onRetry && (
              <Button variant="secondary" onClick={onRetry}>
                Try again
              </Button>
            )
          }
        />
      )}
    </Card>
  );
}
