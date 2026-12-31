"use client";

import { type FormEvent, type RefObject, useRef, useState } from "react";
import { NextRuns } from "@/components/presets/agent-schedules-row";
import { describeWhen, type momentWriter, nextRuns, readWhen, type ScheduledTask, type TaskDraft } from "@/components/presets/agent-schedules-when";
import { Button } from "@/components/presets/button";
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem } from "@/components/presets/combobox";
import { getZoneCity } from "@/components/presets/date-time-picker-zone";
import { DialogClose, DialogFooter, DialogHeader, DialogTitle } from "@/components/presets/dialog";
import { Field, FieldError, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { Textarea } from "@/components/presets/textarea";

const ideas = ["Every weekday at 8", "Mondays at 9:30", "Every 4 hours", "Last day of the month at noon"];

export interface ScheduleFormProps {
  /** The task to change. Without it, a new one is made. */
  task?: ScheduledTask;
  now: number;
  timeZone: string;
  locale: string;
  write: ReturnType<typeof momentWriter>;
  titleRef: RefObject<HTMLHeadingElement | null>;
  onSave: (draft: TaskDraft) => Promise<unknown>;
}

/** People write the schedule in their own words, and see at once which days and times that means. */
export function ScheduleForm({ task, now, timeZone, locale, write, titleRef, onSave }: ScheduleFormProps) {
  const first = task ? describeWhen(task.when, locale) : "";
  const [name, setName] = useState(task?.name ?? "");
  const [job, setJob] = useState(task?.job ?? "");
  const [words, setWords] = useState(first);
  const [zone, setZone] = useState<string | null>(task?.timeZone ?? timeZone);
  const [checked, setChecked] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const field = useRef<HTMLInputElement>(null);
  // The server knows other zones than the browser. This form only opens in the browser.
  const [zones] = useState(() => [...new Set([timeZone, task?.timeZone ?? timeZone, ...Intl.supportedValuesOf("timeZone")])]);

  const read = task && words === first ? { when: task.when } : readWhen(words, locale);
  const when = "when" in read ? read.when : undefined;
  const problem = "problem" in read ? read.problem : undefined;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "busy") return;
    setChecked(true);
    if (!job.trim() || !name.trim() || !when || !zone) {
      const wrong = !job.trim() ? "[name=job]" : !name.trim() ? "[name=name]" : !when ? "[name=when]" : "[role=combobox]";
      return event.currentTarget.querySelector<HTMLElement>(wrong)?.focus();
    }
    setState("busy");
    try {
      await onSave({ name: name.trim(), job: job.trim(), when, timeZone: zone });
    } catch {
      setState("failed");
    }
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle ref={titleRef} tabIndex={-1} className="outline-none">
          {task ? "Change this task" : "New task on a schedule"}
        </DialogTitle>
      </DialogHeader>
      <Field invalid={checked && !job.trim()}>
        <FieldLabel>What should the agent do?</FieldLabel>
        <Textarea name="job" value={job} onChange={(event) => setJob(event.currentTarget.value)} placeholder="Read the orders from yesterday, and write five lines about them." className="min-h-20" />
        <FieldError match={checked && !job.trim()}>Write what the agent should do.</FieldError>
      </Field>
      <Field invalid={checked && !name.trim()}>
        <FieldLabel>Name</FieldLabel>
        <Input name="name" value={name} onValueChange={setName} placeholder="Orders of yesterday" maxLength={80} />
        <FieldError match={checked && !name.trim()}>Give it a short name.</FieldError>
      </Field>
      <div className="grid items-start gap-x-4 gap-y-5 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Field invalid={checked && !when}>
          <FieldLabel>When?</FieldLabel>
          <Input ref={field} name="when" autoComplete="off" value={words} onValueChange={setWords} placeholder="Every weekday at 8" />
        </Field>
        <Field invalid={checked && !zone}>
          <FieldLabel>Time zone</FieldLabel>
          <Combobox items={zones} value={zone} onValueChange={setZone} itemToStringLabel={getZoneCity}>
            <ComboboxInput placeholder="City" />
            <ComboboxContent empty="Try the next large city.">
              {(one: string) => (
                <ComboboxItem key={one} value={one}>
                  {getZoneCity(one)}
                </ComboboxItem>
              )}
            </ComboboxContent>
          </Combobox>
        </Field>
      </div>
      <div className="min-h-34 rounded-lg bg-muted p-4 text-sm">
        {when ? (
          <>
            <p role="status" className="mb-2 font-semibold text-pretty">
              {describeWhen(when, locale)}
            </p>
            {zone ? (
              <NextRuns runs={nextRuns(when, zone, now, 3)} timeZone={zone} write={write} />
            ) : (
              <p role={checked ? "alert" : undefined} className={checked ? "text-destructive" : "text-muted-foreground"}>
                Choose a time zone to see the next runs.
              </p>
            )}
          </>
        ) : (
          <>
            <p role={checked ? "alert" : "status"} className={checked ? "text-pretty text-destructive" : "text-pretty text-muted-foreground"}>
              {words.trim() ? problem : checked ? problem : "Write it as you would say it, such as:"}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {ideas.map((idea) => (
                <Button
                  key={idea}
                  size="sm"
                  variant="secondary"
                  className="rounded-full font-normal pointer-coarse:h-10"
                  onClick={() => {
                    setWords(idea);
                    // The button goes away with the others. On phones the field would open the keyboard.
                    (matchMedia("(pointer: coarse)").matches ? titleRef : field).current?.focus({ preventScroll: true });
                  }}
                >
                  {idea}
                </Button>
              ))}
            </div>
          </>
        )}
      </div>
      <p role="alert" className="-my-2 text-sm text-destructive empty:hidden">
        {state === "failed" && "It was not saved. Try again."}
      </p>
      <DialogFooter>
        <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
        <Button type="submit" loading={state === "busy"}>
          {task ? "Save" : "Start the schedule"}
        </Button>
      </DialogFooter>
    </form>
  );
}
