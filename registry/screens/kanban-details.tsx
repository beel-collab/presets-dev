"use client";

import { useContext, useState } from "react";
import { Button } from "@/components/presets/button";
import { Checkbox } from "@/components/presets/checkbox";
import { DatePicker } from "@/components/presets/date-picker";
import { Drawer, DrawerBody, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/presets/drawer";
import { Field, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { Icon } from "@/components/presets/kanban-card";
import { areas, columns, KanbanContext, type Task } from "@/components/presets/kanban-state";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Textarea } from "@/components/presets/textarea";
import { cn } from "@/lib/utils";

const nobody = "Nobody yet";

export interface KanbanDetailsProps {
  /** The open task. It stays here while the drawer closes. */
  task?: Task;
  open: boolean;
  onClose: () => void;
  /** Changes with the same key are one step for undo. */
  onChange: (part: Partial<Task>, what: string, key?: string) => void;
  onDelete: () => void;
  /** What gets the focus when the drawer closes. */
  focusAfter: () => HTMLElement | null | undefined;
}

/** Everything about one task. Changes count at once, so there is no save button. */
export function KanbanDetails({ task, open, onClose, onChange, onDelete, focusAfter }: KanbanDetailsProps) {
  return (
    <Drawer open={open} onOpenChange={(next) => !next && onClose()} snapPoints={[0.7, 1]}>
      <DrawerContent finalFocus={() => focusAfter() ?? true}>
        {task && <Content key={task.id} task={task} onChange={onChange} onDelete={onDelete} />}
      </DrawerContent>
    </Drawer>
  );
}

function Content({ task, onChange, onDelete }: { task: Task } & Pick<KanbanDetailsProps, "onChange" | "onDelete">) {
  const { people } = useContext(KanbanContext);
  const [title, setTitle] = useState(task.title);
  const [lastTitle, setLastTitle] = useState(task.title);
  const [step, setStep] = useState("");
  // Undo can change the title while this is open.
  if (task.title !== lastTitle) {
    setLastTitle(task.title);
    setTitle(task.title);
  }
  const { steps = [] } = task;

  function addStep() {
    const text = step.trim();
    if (!text) return;
    onChange({ steps: [...steps, { id: `step-${Date.now()}`, text, done: false }] }, "Added a step");
    setStep("");
  }

  return (
    <>
      <DrawerHeader>
        <DrawerTitle className="sr-only">{task.title}</DrawerTitle>
        <Textarea
          aria-label="Title"
          value={title}
          rows={1}
          onChange={(event) => {
            const text = event.target.value.replace(/\n/g, "");
            setTitle(text);
            // A task without a title would be impossible to find, so the last one stays.
            if (!text.trim()) return;
            setLastTitle(text);
            onChange({ title: text }, "Changed the title", "title");
          }}
          onBlur={() => setTitle(task.title)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
            event.preventDefault();
            event.currentTarget.blur();
          }}
          className="-ml-2 min-h-0 w-[calc(100%+0.5rem)] resize-none border-transparent bg-transparent px-2 py-1 text-base leading-6 font-semibold hover:border-input sm:text-base"
        />
      </DrawerHeader>
      <DrawerBody className="space-y-6">
        <div className="grid grid-cols-2 gap-x-3 gap-y-4">
          <Choice label="Column" value={task.column} options={columns.map(({ id, name }) => ({ value: id, label: name }))} onChange={(column) => onChange({ column }, "Moved the task")} />
          <Choice
            label="Person"
            value={task.owner ?? ""}
            options={[{ value: "", label: nobody }, ...people.map((name) => ({ value: name, label: name }))]}
            onChange={(owner) => onChange({ owner: owner || undefined }, "Changed the person")}
          />
          <Choice label="Kind of work" value={task.area} options={areas.map((name) => ({ value: name, label: name }))} onChange={(area) => onChange({ area }, "Changed the kind of work")} />
          <Field>
            <FieldLabel>Due</FieldLabel>
            <DatePicker value={task.due ?? null} placeholder="No date" onValueChange={(due) => onChange({ due: due ?? undefined }, "Changed the date")} />
          </Field>
        </div>

        <Field>
          <FieldLabel>Note</FieldLabel>
          <Textarea value={task.note ?? ""} placeholder="What should people know?" onChange={(event) => onChange({ note: event.target.value }, "Changed the note", "note")} />
        </Field>

        <section>
          <h3 className="flex items-baseline justify-between text-sm font-medium">
            Steps
            {steps.length > 0 && (
              <span className="text-xs font-normal text-muted-foreground tabular-nums">
                {steps.filter(({ done }) => done).length} of {steps.length} done
              </span>
            )}
          </h3>
          <ul className="mt-2">
            {steps.map(({ id, text, done }) => (
              <li key={id} className="group/step flex min-h-9 items-center gap-1 pointer-coarse:min-h-11">
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-1.5 text-sm">
                  <Checkbox
                    checked={done}
                    onCheckedChange={(checked) => onChange({ steps: steps.map((one) => (one.id === id ? { ...one, done: checked } : one)) }, checked ? "Checked a step" : "Unchecked a step")}
                  />
                  <span className={cn("wrap-anywhere transition-colors", done && "text-muted-foreground")}>{text}</span>
                </label>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${text}`}
                  className="-mr-2 size-8 text-muted-foreground opacity-0 group-hover/step:opacity-100 focus-visible:opacity-100 pointer-coarse:size-11 pointer-coarse:opacity-100"
                  onClick={(event) => {
                    // This row goes away. The focus goes to the row that takes its place, or to the field below.
                    const row = event.currentTarget.closest("li");
                    const next = (row?.nextElementSibling ?? row?.previousElementSibling)?.querySelector<HTMLElement>("button");
                    (next ?? row?.closest("section")?.querySelector("input"))?.focus();
                    onChange({ steps: steps.filter((one) => one.id !== id) }, "Removed a step");
                  }}
                >
                  <Icon path="M18 6 6 18M6 6l12 12" />
                </Button>
              </li>
            ))}
          </ul>
          <form
            className="mt-1 flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              addStep();
            }}
          >
            <Input aria-label="New step" placeholder="Add a step" value={step} onValueChange={setStep} />
            <Button type="submit" variant="secondary" disabled={!step.trim()} focusableWhenDisabled>
              Add
            </Button>
          </form>
        </section>
      </DrawerBody>
      <DrawerFooter className="justify-start">
        <Button variant="ghost" className="-ml-3 px-3 text-destructive hover:text-destructive" onClick={onDelete}>
          <Icon path="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
          Delete task
        </Button>
      </DrawerFooter>
    </>
  );
}

function Choice({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void }) {
  return (
    <Field>
      <FieldLabel nativeLabel={false} render={<div />}>
        {label}
      </FieldLabel>
      <Select items={options} value={value} onValueChange={(next) => next !== null && onChange(next)}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}
