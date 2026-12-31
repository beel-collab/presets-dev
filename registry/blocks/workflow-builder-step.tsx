"use client";

import { type ReactElement, useId, useRef } from "react";
import { StateIcon, stateNames } from "@/components/presets/agent-state";
import { Button } from "@/components/presets/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { Field, FieldLabel } from "@/components/presets/field";
import { MentionInput } from "@/components/presets/mention-input";
import { toneOf } from "@/components/presets/mention-input-text";
import { splitMentions } from "@/components/presets/mention-input-value";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { getShort, type Source, toMentions, toSaved, type WorkflowField, type WorkflowKind, type WorkflowResult, type WorkflowStep } from "@/components/presets/workflow-builder-values";
import { cn } from "@/lib/utils";

const tints = {
  blue: "bg-blue-soft text-blue-ink",
  purple: "bg-purple-soft text-purple-ink",
  yellow: "bg-yellow-soft text-yellow-ink",
  green: "bg-green-soft text-green-ink",
  orange: "bg-orange-soft text-orange-ink",
  pink: "bg-pink-soft text-pink-ink",
  teal: "bg-teal-soft text-teal-ink",
};

export function KindIcon({ kind }: { kind?: WorkflowKind }) {
  return (
    <span aria-hidden="true" className={cn("grid size-9 shrink-0 place-items-center rounded-md [&_svg]:size-4.5", kind ? tints[kind.tint ?? "blue"] : "bg-secondary")}>
      {kind?.icon ?? "?"}
    </span>
  );
}

interface StepCardProps {
  step: WorkflowStep;
  kind?: WorkflowKind;
  /** Everything the steps give. */
  sources: Source[];
  at: number;
  result?: WorkflowResult;
  problem?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onValue: (field: string, value: string) => void;
  onRemove: () => void;
  locale: string;
}

export function StepCard({ step, kind, sources, at, result, problem, open, onOpenChange, onValue, onRemove, locale }: StepCardProps) {
  const id = useId();
  const name = kind?.name ?? "Unknown step";
  const short = kind ? getShort(step, kind) : "";
  const seconds = result?.seconds === undefined ? "" : new Intl.NumberFormat(locale, { style: "unit", unit: "second", maximumFractionDigits: 1 }).format(result.seconds);
  const gives = (kind?.gives ?? []).filter((give) => result?.gives?.[give.id]);
  // Closed, it shows at least the beginning of what came out.
  const text = result?.text ?? (open || !gives[0] ? undefined : result?.gives?.[gives[0].id]);

  return (
    <div data-step={step.id} className="min-w-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => onOpenChange(!open)}
        // On a phone the second line goes below everything, over the whole width.
        className="grid w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3 rounded-md text-start outline-ring focus-visible:outline-2"
      >
        <span className="@md:row-span-2">
          <KindIcon kind={kind} />
        </span>
        <span className={cn("self-center font-semibold wrap-anywhere", (!short || open) && "@md:row-span-2")}>
          <span className="sr-only">Step {at + 1}, </span>
          {name}
        </span>
        {short && !open && (
          <span className="line-clamp-2 leading-5.5 wrap-anywhere text-muted-foreground @max-md:order-last @max-md:col-span-full @max-md:mt-1.5 @md:col-start-2 @md:row-start-2">
            {splitMentions(toMentions(short.replace(/\s+/g, " "), sources)).map((part, index) =>
              typeof part === "string" ? (
                part
              ) : (
                <span key={index} className={cn("rounded-sm box-decoration-clone px-1 py-px font-medium", toneOf("@"))}>
                  @{part.name}
                </span>
              ),
            )}
          </span>
        )}
        <span className="flex gap-3 @max-md:gap-2 @md:col-start-3 @md:row-span-2 @md:row-start-1">
          {result && (
            <span className="flex h-9 shrink-0 items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
              <span className="@max-md:sr-only">{seconds}</span>
              <StateIcon state={result.state} />
              <span className="sr-only">{stateNames[result.state]}</span>
            </span>
          )}
          <svg viewBox="0 0 24 24" className={cn("my-2.5 size-4 shrink-0 text-muted-foreground transition-[rotate] duration-200 motion-reduce:transition-none", open && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </button>

      <div id={id} className="@md:ms-12">
        {open && (
          <div className="grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:grid-rows-[0fr] starting:opacity-0">
            {/* The margin leaves room for the focus rings, which would be cut off. */}
            <div className="-mx-1 min-h-0 overflow-clip px-1">
              <div className="flex flex-col gap-4 pt-4">
                {kind?.fields.map((field) => (
                  <StepField key={field.id} field={field} value={step.values[field.id] ?? ""} sources={sources.filter((one) => one.at < at)} all={sources} onValue={(value) => onValue(field.id, value)} />
                ))}
              </div>
            </div>
          </div>
        )}
        {problem && (
          <p className="mt-2 flex items-start gap-1.5 text-pretty text-orange-ink">
            <svg viewBox="0 0 24 24" className="mt-0.5 size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 8v4.5M12 16h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z" />
            </svg>
            {problem}
          </p>
        )}
        {result && (text || (open && gives.length > 0)) && (
          <div className={cn("mt-3 rounded-md px-3 py-2.5 leading-5.5 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0", result.state === "failed" ? "bg-red-soft text-red-ink" : "bg-muted")}>
            {text && <p className={cn("text-pretty wrap-anywhere", !open && !result.text && "line-clamp-2")}>{text}</p>}
            {open && gives.length > 0 && (
              <dl className={cn("grid gap-x-4 gap-y-1.5 @md:grid-cols-[fit-content(35%)_minmax(0,1fr)]", text && "mt-2.5 border-t pt-2.5")}>
                {gives.map((give) => (
                  <div key={give.id} className="contents">
                    <dt className="text-muted-foreground @max-md:not-first:mt-1.5">{give.name}</dt>
                    <dd className="max-h-44 overflow-y-auto wrap-anywhere whitespace-pre-wrap">{result.gives![give.id]}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        )}
        {open && (
          <div className="mt-3 mb-1 flex justify-end">
            <Button variant="secondary" size="sm" aria-label={`Remove ${name}`} onClick={onRemove}>
              Remove
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

interface StepFieldProps {
  field: WorkflowField;
  value: string;
  /** What this step can use. */
  sources: Source[];
  all: Source[];
  onValue: (value: string) => void;
}

function StepField({ field: { label, type = "text", options, placeholder, optional }, value, sources, all, onValue }: StepFieldProps) {
  const picks = type === "result" ? Object.fromEntries(sources.map((one) => [`{{${one.id}}}`, one])) : undefined;
  const items = picks ? Object.fromEntries(Object.entries(picks).map(([id, one]) => [id, one.name])) : options;
  return (
    <Field>
      <FieldLabel note={optional && "Optional"}>{label}</FieldLabel>
      {type === "choice" || type === "result" ? (
        // A result that is gone counts as nothing chosen. The step says what is wrong.
        <Select<string> value={items?.[value] ? value : null} onValueChange={(next) => next && onValue(next)} items={items}>
          <SelectTrigger>
            <SelectValue placeholder={placeholder ?? (picks && sources.length === 0 ? "No earlier step gives anything" : "Choose")} />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(items ?? {}).map(([id, name]) => (
              <SelectItem key={id} value={id} description={picks?.[id].from}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <MentionInput
          lists={{ "@": { label: "From earlier steps", items: sources.map(({ id, name, from }) => ({ id, name, description: from })) } }}
          value={toMentions(value, all)}
          onValueChange={(next) => onValue(type === "long" ? toSaved(next) : toSaved(next).replace(/\n+/g, " "))}
          placeholder={placeholder}
          className={type === "long" ? undefined : "min-h-8 pointer-coarse:min-h-9 *:data-text:py-1.5"}
        />
      )}
    </Field>
  );
}

interface AddStepProps {
  kinds: WorkflowKind[];
  /** Adds one and gives back its id. */
  onAdd: (kind: WorkflowKind) => string;
  /** The place people get to after adding. */
  find: (step: string) => HTMLElement | null | undefined;
  /** The button that opens the list. */
  trigger: ReactElement;
}

export function AddStep({ kinds, onAdd, find, trigger }: AddStepProps) {
  const added = useRef<string>(undefined);
  return (
    <DropdownMenu onOpenChange={(open) => open && (added.current = undefined)}>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent className="w-72 max-w-[calc(100vw-1rem)]" finalFocus={() => (added.current ? (find(added.current) ?? true) : true)}>
        {kinds.map((kind) => (
          <DropdownMenuItem key={kind.id} onClick={() => (added.current = onAdd(kind))} label={kind.name} className="[&_svg]:text-current">
            <KindWords kind={kind} />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function KindWords({ kind }: { kind: WorkflowKind }) {
  return (
    <>
      <KindIcon kind={kind} />
      <span className="min-w-0 text-sm">
        <span className="block font-medium">{kind.name}</span>
        <span className="block text-xs leading-snug text-pretty text-muted-foreground">{kind.about}</span>
      </span>
    </>
  );
}
