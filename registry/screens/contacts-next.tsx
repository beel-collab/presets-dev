"use client";

import { type FormEvent, useRef, useState } from "react";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { addDays, getWeekday } from "@/components/presets/calendar-dates";
import { ContactIcon } from "@/components/presets/contacts-fields";
import type { DayWriter, Step } from "@/components/presets/contacts-state";
import { DatePicker } from "@/components/presets/date-picker";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { Input } from "@/components/presets/input";

/** Something a team often does next, and in how many days. */
export interface NextIdea {
  text: string;
  days: number;
}

/** Days on a weekend move to Monday. */
function workday(date: string) {
  const weekday = getWeekday(date);
  return addDays(date, weekday === 6 ? 2 : weekday === 0 ? 1 : 0);
}

interface ContactsNextProps {
  ideas: NextIdea[];
  /** The first name, for the question. */
  name: string;
  next?: Step;
  today: string;
  days: DayWriter;
  locale: string;
  /** Something was just done, so the card asks what comes next. */
  isAsking: boolean;
  onAskingChange: (isAsking: boolean) => void;
  /** Called with the place of the text on the screen, so it can fly to the history from there. */
  onDone: (from: DOMRect) => void;
  onChange: (next: Step | undefined, text: string) => void;
}

/** The next thing to do for one person. When it is done, the card asks for the one after that. */
export function ContactsNext({ ideas, name, next, today, days, locale, isAsking, onAskingChange, onDone, onChange }: ContactsNextProps) {
  const [draft, setDraft] = useState<Step>({ text: "", due: workday(addDays(today, 3)) });
  const text = useRef<HTMLParagraphElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  /** The button that had the focus is gone after this, so its follower gets it. */
  const focusSoon = (selector: string) => requestAnimationFrame(() => card.current?.querySelector<HTMLElement>(selector)?.focus());

  function save(step: Step) {
    if (!step.text.trim()) return input.current?.focus();
    onChange({ ...step, text: step.text.trim() }, `Next for ${name}: ${step.text.trim()}`);
    onAskingChange(false);
    setDraft({ text: "", due: workday(addDays(today, 3)) });
    focusSoon("[data-done]");
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    save(draft);
  }

  if (isAsking)
    return (
      <div ref={card} className="rounded-xl bg-muted p-4 transition-opacity duration-200 motion-reduce:transition-none dark:bg-card starting:opacity-0">
        <form onSubmit={submit} className="@container">
          <label htmlFor="contacts-next" className="text-sm font-medium">
            What is next for {name}?
          </label>
          <div className="mt-3 flex flex-col gap-2 @md:flex-row">
            <Input ref={input} id="contacts-next" autoFocus value={draft.text} onValueChange={(value) => setDraft({ ...draft, text: value })} placeholder="Such as: send the samples" autoComplete="off" className="@md:flex-1" />
            <div className="flex gap-2">
              <DatePicker aria-label="By when" value={draft.due} min={today} locale={locale} onValueChange={(due) => due && setDraft({ ...draft, due })} className="flex-1 @md:w-40 @md:flex-none" />
              <Button type="submit">Add</Button>
            </div>
          </div>
        </form>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {ideas.map((idea) => {
            const due = workday(addDays(today, idea.days));
            return (
              <Button key={idea.text} variant="secondary" size="sm" onClick={() => save({ text: idea.text, due })} className="font-normal pointer-coarse:h-10">
                {idea.text}, {days.due(due)}
              </Button>
            );
          })}
          <Button
            variant="ghost"
            size="sm"
            className="font-normal text-muted-foreground pointer-coarse:h-10"
            onClick={() => {
              onAskingChange(false);
              focusSoon("[data-plan], [data-done]");
            }}
          >
            Nothing for now
          </Button>
        </div>
      </div>
    );

  if (!next)
    return (
      <div ref={card} className="flex items-center justify-between gap-3 rounded-xl bg-muted py-3 pr-3 pl-4 dark:bg-card text-sm">
        <p className="text-muted-foreground">Nothing is planned</p>
        <Button data-plan variant="secondary" size="sm" onClick={() => onAskingChange(true)}>
          Plan the next step
        </Button>
      </div>
    );

  const isLate = next.due < today;
  const later = [
    { label: "Tomorrow", due: addDays(today, 1) },
    { label: "In 3 days", due: workday(addDays(today, 3)) },
    { label: "Next week", due: workday(addDays(today, 7)) },
    { label: "In a month", due: workday(addDays(today, 30)) },
  ];
  return (
    <div ref={card} className="flex items-center gap-3 rounded-xl bg-muted py-3 pr-4 pl-3 transition-opacity duration-200 motion-reduce:transition-none dark:bg-card starting:opacity-0">
      <button
        type="button"
        data-done
        aria-label={`Done: ${next.text}`}
        onClick={() => text.current && onDone(text.current.getBoundingClientRect())}
        className="group grid size-9 shrink-0 cursor-pointer place-items-center rounded-(--radius-button) outline-ring focus-visible:outline-2"
      >
        <span className="grid size-5 place-items-center rounded-full border-[1.5px] border-muted-foreground transition-colors group-hover:border-success group-hover:bg-success group-hover:text-background group-active:scale-90 motion-reduce:transition-none">
          <ContactIcon path="m7.5 12.5 3 3 6-7" className="size-3.5 opacity-0 group-hover:opacity-100" />
        </span>
      </button>
      <div className="min-w-0 flex-1">
        <p ref={text} className="w-fit max-w-full font-semibold text-pretty wrap-anywhere">
          {next.text}
        </p>
        <p className="mt-1">
          <Badge variant={isLate ? "destructive" : next.due === today ? "orange" : "outline"}>
            {isLate && <ContactIcon path="M12 8v5M12 16.5h.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" />}
            {days.due(next.due)}
          </Badge>
        </p>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="secondary" size="sm" className="pointer-coarse:h-10" />}>Later</DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          {later.map(({ label, due }) => (
            <DropdownMenuItem key={label} onClick={() => onChange({ ...next, due }, `“${next.text}” is now for ${days.due(due)}`)}>
              <span className="flex-1">{label}</span>
              <span className="text-xs text-muted-foreground">{days.date(due)}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
