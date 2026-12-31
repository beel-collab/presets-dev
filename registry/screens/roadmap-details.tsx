"use client";

import { useContext, useState } from "react";
import { Button } from "@/components/presets/button";
import { DatePicker } from "@/components/presets/date-picker";
import { Field, FieldDescription, FieldLabel } from "@/components/presets/field";
import { MultiSelect } from "@/components/presets/multi-select";
import { canWaitFor, countDays, earliest, findClashes, groups, type Plan, type Span, spansOf, toDate, toDay, writeDay, writeList } from "@/components/presets/roadmap-plan";
import { RoadmapContext } from "@/components/presets/roadmap-state";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Slider } from "@/components/presets/slider";
import { Switch } from "@/components/presets/switch";
import { Textarea } from "@/components/presets/textarea";

export interface RoadmapDetailsProps {
  plan: Plan;
  plans: Plan[];
  onChange: (part: Partial<Plan>, text: string, key?: string) => void;
  onMove: (span: Span) => void;
}

/** Everything about one plan. Changes count at once, and the bars behind it move along. */
export function RoadmapDetails({ plan, plans, onChange, onMove }: RoadmapDetailsProps) {
  const { people } = useContext(RoadmapContext);
  const { id, after, done } = plan;
  const spans = spansOf(plans);
  const span = spans.get(id)!;
  const length = span.to - span.from;
  const limit = earliest(plans, spans, id);
  // The one that ends last decides.
  const blocker = plans.find((one) => after.includes(one.id) && spans.get(one.id)?.to === limit);
  const clash = findClashes(plans, spans).find(({ to }) => to === id);
  const following = plans.filter((one) => one.after.includes(id));
  const moveBy = (days: number) => onMove({ from: span.from + days, to: span.to + days });

  return (
    <div className="space-y-6 text-sm">
      <section>
        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel>First day</FieldLabel>
            <DatePicker
              value={plan.start}
              min={Number.isFinite(limit) && !clash ? toDate(limit) : undefined}
              onValueChange={(date) => {
                if (!date) return;
                const from = toDay(date);
                // A start after the end moves the whole plan.
                onMove({ from, to: from < span.to ? span.to : from + length });
              }}
            />
          </Field>
          <Field>
            <FieldLabel>Last day</FieldLabel>
            <DatePicker value={plan.end} min={plan.start} onValueChange={(date) => date && onMove({ from: span.from, to: toDay(date) + 1 })} />
          </Field>
        </div>
        <div role="group" aria-label="Move the plan" className="mt-3 grid grid-cols-4 gap-2">
          {[
            { days: -7, label: "− 1 week" },
            { days: -1, label: "− 1 day" },
            { days: 1, label: "+ 1 day" },
            { days: 7, label: "+ 1 week" },
          ].map(({ days, label }) => (
            <Button
              key={days}
              variant="secondary"
              disabled={days < 0 && span.from + days < limit}
              focusableWhenDisabled
              onClick={() => moveBy(days)}
              className="px-0 text-xs font-normal tabular-nums pointer-coarse:h-11"
            >
              {label}
            </Button>
          ))}
        </div>
        <p className="mt-3 text-pretty text-muted-foreground">
          {countDays(length)}.{" "}
          {clash
            ? `It starts before ${plans.find((one) => one.id === clash.from)?.name} has ended.`
            : blocker && `It waits for ${blocker.name}, so it cannot start before ${writeDay(limit)}.`}
        </p>
      </section>

      <Field>
        <div className="flex w-full items-baseline justify-between">
          <span id="roadmap-done" className="leading-none font-medium">
            Done
          </span>
          <span className="text-xs text-muted-foreground tabular-nums">{done}%</span>
        </div>
        <Slider aria-label="Done" value={done} step={5} valueLabel={false} onValueChange={(next) => onChange({ done: next }, `${plan.name} is ${next}% done`, `done ${id}`)} className="w-full" />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Choice label="Group" value={plan.group} options={groups} onChange={(group) => onChange({ group }, `${plan.name} is in ${group} now`)} />
        <Choice label="Person" value={plan.lead} options={people} onChange={(lead) => onChange({ lead }, `${lead} does ${plan.name} now`)} />
      </div>

      <Field>
        <FieldLabel nativeLabel={false} render={<div />}>
          Waits for
        </FieldLabel>
        <MultiSelect
          aria-label="Waits for"
          placeholder="Nothing"
          searchPlaceholder="Search plans"
          // A plan cannot wait for one that already waits for it.
          items={plans.filter((one) => canWaitFor(plans, id, one.id)).map((one) => ({ value: one.id, label: one.name }))}
          value={after}
          onValueChange={(next) => onChange({ after: next }, `Changed what ${plan.name} waits for`)}
        />
        {following.length > 0 && <FieldDescription>{writeList(following.map(({ name }) => name))} {following.length === 1 ? "waits" : "wait"} for this one.</FieldDescription>}
      </Field>

      <label className="flex cursor-pointer items-start justify-between gap-6">
        <span>
          <span className="font-medium">The date stands</span>
          <span className="mt-1 block text-pretty text-muted-foreground">Other plans cannot push it. You see a red line when they do not fit.</span>
        </span>
        <Switch checked={Boolean(plan.isFixed)} onCheckedChange={(isFixed) => onChange({ isFixed }, isFixed ? "The date stands" : "The date can move")} />
      </label>
    </div>
  );
}

function Choice({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <Field>
      <FieldLabel nativeLabel={false} render={<div />}>
        {label}
      </FieldLabel>
      <Select value={value} onValueChange={(next) => next && onChange(next)}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

/** The name, as a title people can write in. */
export function PlanName({ name, onChange }: { name: string; onChange: (name: string) => void }) {
  // Only while people type. An empty name would leave a bar that nobody can find, so then the last one stays.
  const [draft, setDraft] = useState<string>();
  return (
    <Textarea
      aria-label="Name of the plan"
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
      className="-ml-2 min-h-0 w-[calc(100%+0.5rem)] resize-none border-transparent bg-transparent px-2 py-1 text-xl leading-7 font-semibold tracking-tight hover:border-input sm:text-xl"
    />
  );
}
