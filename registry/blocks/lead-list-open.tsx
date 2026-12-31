"use client";

import { type ReactNode, type Ref, type RefObject, useState } from "react";
import { Button } from "@/components/presets/button";
import { DatePicker } from "@/components/presets/date-picker";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { Score, ScoreTile } from "@/components/presets/lead-list-score";
import { dayChoices, dayWriter, type LeadStep, type Ranked, writeDue } from "@/components/presets/lead-list-state";
import { Textarea } from "@/components/presets/textarea";
import { cn } from "@/lib/utils";

const kinds = { call: "Plan call", later: "Not now" };

export interface OpenLeadProps {
  ranked: Ranked;
  /** The text in the note, also after another lead was open for a while. */
  draft: string;
  onDraft: (text: string) => void;
  onStep: (step: Omit<LeadStep, "on">) => void;
  /** Gets the focus when this lead opens. */
  title: RefObject<HTMLHeadingElement | null>;
  today: string;
  money: (value: number) => string;
  locale: string;
}

/** The lead people talk to now: why, how to reach them, and what comes next. */
export function OpenLead({ ranked: { lead, reasons, score, history, next }, draft, onDraft, onStep, title, today, money, locale }: OpenLeadProps) {
  /** People want to choose the day in a calendar. */
  const [ownDay, setOwnDay] = useState<"call" | "later">();
  const [date, setDate] = useState<string | null>(null);
  const day = dayWriter(locale, { month: "short", day: "numeric" });
  const weekday = dayWriter(locale, { weekday: "short", month: "short", day: "numeric" });
  const notes = history.filter(({ note }) => note);
  const due = next?.date ? writeDue(next.date, today, day) : undefined;
  const first = lead.name.split(" ")[0];

  function menu(kind: "call" | "later") {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant={kind === "call" ? "default" : "secondary"} className={cn("gap-1.5 px-3 @max-xs:flex-1", kind === "later" && "bg-card")} />}>
          {kinds[kind]}
          <Icon path="m6 9 6 6 6-6" />
        </DropdownMenuTrigger>
        {/* After a day is chosen the lead is gone, and the focus belongs to the next one. */}
        <DropdownMenuContent className="min-w-64" finalFocus={() => title.current?.dataset.title === lead.id}>
          {dayChoices(kind, today).map(({ label, date }) => (
            <DropdownMenuItem key={date} onClick={() => onStep({ kind, note: draft.trim(), date })}>
              {label}
              <span className="ml-auto pl-4 text-muted-foreground tabular-nums">{weekday(date)}</span>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setOwnDay(kind)}>Another day…</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <article aria-label={`${lead.name}, ${lead.company}`} className="rounded-xl bg-muted px-3 py-4 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
      <div className="flex items-start gap-3.5">
        <ScoreTile score={score} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <h3 ref={title as Ref<HTMLHeadingElement>} data-title={lead.id} tabIndex={-1} className="min-w-0 text-lg leading-6 font-semibold wrap-anywhere outline-none">
              {lead.name}
            </h3>
            {lead.value !== undefined && <p className="text-sm font-medium tabular-nums">{money(lead.value)}</p>}
          </div>
          <p className="text-sm text-pretty text-muted-foreground wrap-anywhere">{lead.company}</p>
        </div>
      </div>
      <p className="mt-3 text-pretty">{lead.wants}</p>
      {(lead.source || next) && (
        <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-2 text-sm">
          {lead.source && (
            <div>
              <dt className="text-xs text-muted-foreground">Came from</dt>
              <dd className="mt-0.5">{lead.source}</dd>
            </div>
          )}
          {next && (
            <div>
              <dt className="text-xs text-muted-foreground">Next step</dt>
              <dd className="mt-0.5">
                {next.text}
                {due && <span className={cn("ml-2", due.isLate ? "font-medium text-destructive" : "text-muted-foreground")}>{due.text}</span>}
              </dd>
            </div>
          )}
        </dl>
      )}

      <div className="mt-4 grid gap-x-8 gap-y-5 @2xl:grid-cols-2">
        <Score reasons={reasons} score={score} />
        <div className="flex min-w-0 flex-col gap-3">
          {(lead.phone || lead.email) && (
            <div className="flex flex-wrap gap-x-5 text-sm font-medium @max-2xl:-my-1 @2xl:-mt-2">
              {lead.phone && (
                <Reach href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`} path="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1Z">
                  <span className="sr-only">Call </span>
                  {lead.phone}
                </Reach>
              )}
              {lead.email && (
                <Reach href={`mailto:${lead.email}`} path="M4 6h16v12H4zM4 7l8 6 8-6">
                  <span className="sr-only">Write to </span>
                  {lead.email}
                </Reach>
              )}
            </div>
          )}
          {notes.length > 0 && (
            <ul aria-label="Notes so far" className="flex flex-col gap-2 text-sm">
              {notes.map(({ on, note }, index) => (
                <li key={index} className="border-l-2 border-input pl-3 text-pretty wrap-anywhere">
                  <span className="text-xs text-muted-foreground">{on === today ? "Today" : day(on)}</span>
                  <span className="block">{note}</span>
                </li>
              ))}
            </ul>
          )}
          <Textarea aria-label={`Note about ${lead.name}`} placeholder={`What did ${first} say?`} value={draft} onChange={(event) => onDraft(event.target.value)} className="min-h-20" />
          <div className="flex flex-wrap gap-1.5">
            {menu("call")}
            {menu("later")}
            {draft.trim() && (
              <Button variant="secondary" onClick={() => onStep({ kind: "note", note: draft.trim() })} className="bg-card px-3 @max-xs:w-full">
                Save note
              </Button>
            )}
          </div>
          {ownDay && (
            <form
              className="flex flex-wrap items-center gap-2 transition-[opacity,translate] duration-200 motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0"
              onSubmit={(event) => {
                event.preventDefault();
                if (date) onStep({ kind: ownDay, note: draft.trim(), date });
              }}
            >
              <DatePicker required aria-label={ownDay === "call" ? "Day of the call" : "Day to try again"} value={date} onValueChange={setDate} min={dayChoices("call", today)[0].date} locale={locale} className="min-w-44 flex-1" />
              <Button type="submit" variant="secondary" className="bg-card">
                {ownDay === "call" ? "Plan call" : "Not now"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </article>
  );
}

function Reach({ href, path, children }: { href: string; path: string; children: ReactNode }) {
  return (
    <a href={href} className="flex min-h-7 min-w-0 items-center gap-2 rounded-sm underline-offset-4 outline-ring hover:underline focus-visible:outline-2 pointer-coarse:min-h-9">
      <Icon path={path} className="size-4 shrink-0 text-muted-foreground" />
      <span className="truncate">{children}</span>
    </a>
  );
}

export function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
