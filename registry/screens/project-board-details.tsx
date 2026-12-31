"use client";

import { useContext, useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { Calendar } from "@/components/presets/calendar";
import { addDays } from "@/components/presets/calendar-dates";
import { Checkbox } from "@/components/presets/checkbox";
import { Field, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/presets/popover";
import { HealthIcon, MilestoneBar } from "@/components/presets/project-board-row";
import { endOf, healthOf, lookOf, type Milestone, missedOf, nextOf, type Project, ProjectBoardContext, writeDate, writeDistance } from "@/components/presets/project-board-state";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Switch } from "@/components/presets/switch";
import { Textarea } from "@/components/presets/textarea";
import { cn } from "@/lib/utils";

/** Says why the project has its state, so nobody has to guess. */
function explain(project: Project, today: string) {
  const missed = missedOf(project, today);
  const next = nextOf(project);
  const end = endOf(project);
  const health = healthOf(project, today);
  if (health === "paused") return "Nobody works on it now. Dates do not count.";
  if (!end) return "Add the first milestone to see how it is going.";
  if (health === "done") return "Every milestone is done.";
  if (health === "late") return `It should have ended on ${writeDate(end, today)}.`;
  if (missed.length > 1) return `${missed.length} milestones should be done by now.`;
  if (missed.length) return `${missed[0].name} is ${writeDistance(missed[0].due, today)}.`;
  return next && `Next is ${next.name}, ${writeDistance(next.due, today)}.`;
}

export interface ProjectDetailsProps {
  project: Project;
  onChange: (part: Partial<Project>, message?: string) => void;
}

/** Everything about one project. The same content is beside the list, and in a sheet on small screens. */
export function ProjectDetails({ project, onChange }: ProjectDetailsProps) {
  const { today, me, leads } = useContext(ProjectBoardContext);
  const { milestones, updates } = project;
  const health = healthOf(project, today);
  const [milestone, setMilestone] = useState("");
  const [text, setText] = useState("");

  const setMilestones = (next: Milestone[], message?: string) => onChange({ milestones: [...next].sort((a, b) => a.due.localeCompare(b.due)) }, message);

  function addMilestone() {
    const name = milestone.trim();
    if (!name) return;
    // Two weeks after the last one. People change it with a press on the date.
    const last = endOf(project);
    setMilestones([...milestones, { id: `milestone-${Date.now()}`, name, due: addDays(last && last > today ? last : today, 14), done: false }], `Added ${name}`);
    setMilestone("");
  }

  function post() {
    if (!text.trim()) return;
    onChange({ updates: [{ id: `update-${Date.now()}`, person: me, date: today, text: text.trim() }, ...updates] }, "Update posted");
    setText("");
  }

  return (
    <div className="space-y-7 text-sm">
      <div className="rounded-xl bg-muted p-4">
        <div className="flex items-center gap-3">
          <HealthIcon health={health} />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{lookOf(health).name}</p>
            <p className="text-pretty text-muted-foreground">{explain(project, today)}</p>
          </div>
        </div>
        <MilestoneBar milestones={milestones} isQuiet={health === "done" || health === "paused"} className="mt-4" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field>
          <FieldLabel nativeLabel={false} render={<div />}>
            Lead
          </FieldLabel>
          <Select items={leads.map((name) => ({ value: name, label: name }))} value={project.lead} onValueChange={(lead) => lead && onChange({ lead }, `${lead} leads it now`)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {leads.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel>Client</FieldLabel>
          <Input value={project.client} placeholder="Nobody yet" onValueChange={(client) => onChange({ client })} />
        </Field>
        <label className="col-span-2 flex min-h-8 pointer-coarse:min-h-9 cursor-pointer items-center justify-between gap-4 font-medium">
          Paused
          <Switch checked={Boolean(project.isPaused)} onCheckedChange={(isPaused) => onChange({ isPaused }, isPaused ? "Paused" : "Going on")} />
        </label>
      </div>

      <section>
        <h3 className="flex items-baseline justify-between text-base font-semibold">
          Milestones
          {milestones.length > 0 && (
            <span className="text-xs font-normal text-muted-foreground tabular-nums">
              {milestones.filter(({ done }) => done).length} of {milestones.length} done
            </span>
          )}
        </h3>
        <ul className="mt-2">
          {milestones.map(({ id, name, due, done }) => {
            const change = (part: Partial<Milestone>, message?: string) => setMilestones(milestones.map((one) => (one.id === id ? { ...one, ...part } : one)), message);
            const isMissed = !done && due < today;
            return (
              <li key={id} data-milestone={id} className="group/milestone flex min-h-9 items-center gap-1 pointer-coarse:min-h-11">
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-1.5">
                  <Checkbox checked={done} onCheckedChange={(checked) => change({ done: checked }, `${name} ${checked ? "done" : "not done"}`)} />
                  <span className={cn("wrap-anywhere transition-colors", done && "text-muted-foreground")}>{name}</span>
                </label>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${name}`}
                  data-remove
                  className="size-8 text-muted-foreground opacity-0 group-hover/milestone:opacity-100 focus-visible:opacity-100 pointer-coarse:size-11 pointer-coarse:opacity-100"
                  onClick={(event) => {
                    // This row goes away. The focus goes to the row that takes its place, or to the field below.
                    const row = event.currentTarget.closest("li");
                    const next = (row?.nextElementSibling ?? row?.previousElementSibling)?.querySelector<HTMLElement>("[data-remove]");
                    (next ?? row?.closest("section")?.querySelector("input"))?.focus();
                    setMilestones(milestones.filter((one) => one.id !== id), `Removed ${name}`);
                  }}
                >
                  <CloseIcon />
                </Button>
                <DateButton name={name} due={due} isMissed={isMissed} onChange={(date) => change({ due: date }, `${name} is on ${writeDate(date, today)} now`)} />
              </li>
            );
          })}
        </ul>
        <form
          className="mt-4 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            addMilestone();
          }}
        >
          <Input aria-label="New milestone" placeholder="Add a milestone" value={milestone} onValueChange={setMilestone} />
          <Button type="submit" variant="secondary" disabled={!milestone.trim()} focusableWhenDisabled>
            Add
          </Button>
        </form>
      </section>

      <section>
        <h3 className="text-base font-semibold">Updates</h3>
        <form
          className="mt-3"
          onSubmit={(event) => {
            event.preventDefault();
            post();
          }}
        >
          <Textarea
            aria-label="New update"
            placeholder="What happened, and what comes next?"
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) post();
            }}
            className="min-h-18"
          />
          {text.trim() && (
            <div className="mt-2 flex justify-end">
              <Button type="submit" size="sm">
                Post update
              </Button>
            </div>
          )}
        </form>
        <ul className="mt-5 space-y-5">
          {updates.map(({ id, person, date, text }) => (
            <li key={id} className="flex gap-3">
              <Avatar name={person} size="sm" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="flex items-baseline justify-between gap-3 leading-7">
                  <span className="truncate font-medium">{person}</span>
                  <time dateTime={date} className="shrink-0 text-xs text-muted-foreground">
                    {date === today ? "Today" : writeDate(date, today)}
                  </time>
                </p>
                <p className="text-pretty wrap-anywhere text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function DateButton({ name, due, isMissed, onChange }: { name: string; due: string; isMissed: boolean; onChange: (date: string) => void }) {
  const { today } = useContext(ProjectBoardContext);
  const [isOpen, setIsOpen] = useState(false);
  const calendar = useRef<HTMLDivElement>(null);
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        data-date-button
        className={cn(
          "-mr-2 h-8 shrink-0 cursor-pointer rounded-(--radius-button) px-2 text-xs text-muted-foreground tabular-nums outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 data-popup-open:bg-accent pointer-coarse:h-11",
          isMissed && "mr-0 h-7 bg-destructive/10 px-2.5 font-medium text-destructive",
        )}
      >
        <span className="sr-only">Date of {name}: </span>
        {isMissed ? writeDistance(due, today) : writeDate(due, today)}
      </PopoverTrigger>
      <PopoverContent
        ref={calendar}
        align="end"
        aria-label={`Date of ${name}`}
        // The arrow keys work at once, starting at the day it is on now.
        initialFocus={() => calendar.current?.querySelector<HTMLElement>("[data-date][tabindex='0']")}
        className="w-auto p-3"
      >
        <Calendar
          className="w-70 max-w-full"
          value={due}
          onValueChange={(date) => {
            onChange(date);
            setIsOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

export function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

/** The name, as a title people can write in. */
export function ProjectName({ name, onChange, className }: { name: string; onChange: (name: string) => void; className?: string }) {
  // Only while people type. An empty name would leave a row that nobody can find, so then the last one stays.
  const [draft, setDraft] = useState<string>();
  return (
    <Textarea
      aria-label="Name of the project"
      data-name
      rows={1}
      value={draft ?? name}
      onChange={(event) => {
        const next = event.target.value.replace(/\n/g, "");
        setDraft(next);
        if (next.trim()) onChange(next);
      }}
      onBlur={() => setDraft(undefined)}
      onKeyDown={(event) => {
        if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
        event.preventDefault();
        event.currentTarget.blur();
      }}
      className={cn("-ml-2 min-h-0 w-[calc(100%+0.5rem)] resize-none border-transparent bg-transparent px-2 py-1 text-xl leading-7 font-semibold tracking-tight hover:border-input sm:text-xl", className)}
    />
  );
}
