"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Alert } from "@/components/presets/alert";
import { StateIcon } from "@/components/presets/agent-state";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Skeleton } from "@/components/presets/skeleton";
import { SortableList } from "@/components/presets/sortable-list";
import { AddStep, KindWords, StepCard } from "@/components/presets/workflow-builder-step";
import { findProblem, getSources, isReady, newId, type WorkflowKind, type WorkflowResult, type WorkflowRun, type WorkflowStep } from "@/components/presets/workflow-builder-values";
import { cn } from "@/lib/utils";

export type { WorkflowField, WorkflowKind, WorkflowResult, WorkflowRun, WorkflowStep } from "@/components/presets/workflow-builder-values";

export interface WorkflowBuilderProps {
  name: string;
  /** The saved steps in order, the one that starts it first. Leave it out while you load. */
  steps?: WorkflowStep[];
  /** The steps did not load. */
  failed?: boolean;
  /** Loads the steps again. Without it, there is no button for that. */
  onRetry?: () => void;
  /** The kinds of steps people can add. */
  kinds: WorkflowKind[];
  /** Runs that are over, newest first. People see on the steps what happened in each. */
  runs?: WorkflowRun[];
  /** Saves the steps. ready is false while a step is not finished, and then it must not run yet. Throw an error when it was not saved. */
  onSave: (steps: WorkflowStep[], ready: boolean) => Promise<unknown>;
  /** Tries the steps as they are now, also when they are not saved. Call report for each step when it starts and when it ends. Resolve at the end. Without it, there is no Test button. */
  onTest?: (steps: WorkflowStep[], report: (result: WorkflowResult) => void, signal: AbortSignal) => Promise<unknown>;
  /** The id of the step that is open at the start. */
  defaultOpen?: string;
  locale?: string;
  className?: string;
}

/** Steps that run one after another. People build them, try them, and see what came out of each. */
export function WorkflowBuilder({ steps, failed = false, onRetry, ...props }: WorkflowBuilderProps) {
  if (failed) return <Failed name={props.name} onRetry={onRetry} className={props.className} />;
  return steps ? <Builder steps={steps} {...props} /> : <Loading name={props.name} className={props.className} />;
}

const TEST = "test";
const cards = "rounded-xl border border-transparent bg-card shadow-(--shadow-box)";

function Builder({ name, steps: first, kinds, runs = [], onSave, onTest, defaultOpen, locale = "en-US", className }: Omit<WorkflowBuilderProps, "failed" | "onRetry"> & { steps: WorkflowStep[] }) {
  const [saved, setSaved] = useState(first);
  const [steps, setSteps] = useState(first);
  const [open, setOpen] = useState(defaultOpen);
  const [shownRun, setShownRun] = useState(runs[0]?.id);
  const [results, setResults] = useState<WorkflowResult[]>(runs[0]?.results ?? []);
  const [loaded, setLoaded] = useState(first);
  if (loaded !== first) {
    setLoaded(first);
    // The same steps in a new list must not undo what people changed.
    if (JSON.stringify(loaded) !== JSON.stringify(first)) {
      setSaved(first);
      if (JSON.stringify(steps) !== JSON.stringify(first)) {
        setSteps(first);
        setResults([]);
      }
    }
  }
  const [removed, setRemoved] = useState<{ name: string; at: number; before: WorkflowStep[]; results: WorkflowResult[] }>();
  /** A step that was just added. It does not complain yet that it is empty. */
  const [fresh, setFresh] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [test, setTest] = useState<"running" | "over" | "stopped">();
  const [problem, setProblem] = useState("");
  const work = useRef<AbortController>(undefined);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => () => work.current?.abort(), []);

  const kindOf = (step?: WorkflowStep) => kinds.find(({ id }) => id === step?.kind);
  const sources = getSources(steps, kinds);
  const starts = kinds.filter((kind) => kind.starts);
  const others = kinds.filter((kind) => !kind.starts);
  const hasStart = Boolean(kindOf(steps[0])?.starts);
  const isChanged = JSON.stringify(steps) !== JSON.stringify(saved);
  const running = test === "running";
  const resultOf = (id: string) => results.findLast((one) => one.step === id);
  const find = (id: string) => root.current?.querySelector<HTMLElement>(`[data-step="${CSS.escape(id)}"]`);
  const findField = (id: string) => find(id)?.querySelector<HTMLElement>("textarea, [role=combobox]") ?? find(id)?.querySelector<HTMLElement>("button");

  function stop() {
    work.current?.abort();
    work.current = undefined;
    setTest("stopped");
    setResults((all) => all.filter(({ state }) => state !== "running"));
  }

  function change(next: WorkflowStep[]) {
    if (running) stop();
    // What came out before the change is still true. The rest is not.
    const same = next.findIndex((step, at) => step !== steps[at]);
    const kept = next.slice(0, same < 0 ? next.length : same).map(({ id }) => id);
    setResults((all) => all.filter(({ step }) => kept.includes(step)));
    setTest(undefined);
    setProblem("");
    setRemoved(undefined);
    setSteps(next);
  }

  function add(kind: WorkflowKind, at: number) {
    const id = newId();
    // A choice starts with its first option, because most of the time that is the one.
    const values = Object.fromEntries(kind.fields.filter(({ type }) => type === "choice").map((field) => [field.id, Object.keys(field.options ?? {})[0] ?? ""]));
    change(steps.toSpliced(at, 0, { id, kind: kind.id, values }));
    setOpen(id);
    setFresh(id);
    return id;
  }

  function remove(at: number) {
    flushSync(() => {
      change(steps.toSpliced(at, 1));
      setRemoved({ name: kindOf(steps[at])?.name ?? "The step", at, before: steps, results });
      setOpen(undefined);
    });
    root.current?.querySelector<HTMLElement>("[data-undo]")?.focus();
  }

  function undo() {
    if (!removed) return;
    const { before, at } = removed;
    flushSync(() => {
      change(before);
      setResults(removed.results);
    });
    find(before[at].id)?.querySelector("button")?.focus();
  }

  /** Opens the first step that is not finished. */
  function showUnfinished() {
    const at = steps.findIndex((_, at) => findProblem(steps, at, kinds, sources));
    if (at < 0) return setProblem("Choose what starts it first.");
    flushSync(() => {
      setOpen(steps[at].id);
      setFresh(undefined);
      setProblem(`Finish step ${at + 1} first.`);
    });
    const empty = kindOf(steps[at])?.fields.findIndex(({ id, optional }) => !optional && !steps[at].values[id]?.trim()) ?? 0;
    find(steps[at].id)?.querySelectorAll<HTMLElement>("textarea, [role=combobox]")[Math.max(empty, 0)]?.focus();
  }

  async function runTest() {
    if (!onTest || running) return;
    if (!isReady(steps, kinds)) return showUnfinished();
    const turn = new AbortController();
    work.current = turn;
    setProblem("");
    setResults([]);
    setShownRun(TEST);
    setTest("running");
    try {
      await onTest(
        steps,
        (result) => !turn.signal.aborted && setResults((all) => [...all.filter(({ step }) => step !== result.step), result]),
        turn.signal,
      );
      if (!turn.signal.aborted) setTest("over");
    } catch {
      if (turn.signal.aborted) return;
      stop();
      setProblem("The test could not run. Try again.");
    }
  }

  async function save() {
    if (saving) return;
    setSaving(true);
    setProblem("");
    try {
      await onSave(steps, isReady(steps, kinds));
      setSaved(steps);
    } catch {
      setProblem("Not saved. Your changes are still here. Try again.");
    }
    setSaving(false);
  }

  const failed = steps.findIndex(({ id }) => resultOf(id)?.state === "failed");
  const ended = steps.findIndex(({ id }) => resultOf(id)?.state === "skipped");
  const at = steps.findIndex(({ id }) => resultOf(id)?.state === "running");
  const wrong = steps.filter((_, at) => findProblem(steps, at, kinds, sources)).length;
  const outcome = running
    ? at < 0
      ? "Testing"
      : `Testing step ${at + 1} of ${steps.length}`
    : results.length === 0 || test === "stopped"
      ? test === "stopped"
        ? "You stopped it"
        : ""
      : failed >= 0
        ? `Step ${failed + 1} failed`
        : ended >= 0
          ? `Ended at step ${ended + 1}`
          : steps.every(({ id }) => resultOf(id)?.state === "done")
            ? "All steps worked"
            : "";
  const runItems = { ...(shownRun === TEST && { [TEST]: "Test, just now" }), ...Object.fromEntries(runs.map(({ id, label }) => [id, label])) };

  const card = (at: number) => {
    const step = steps[at];
    return (
      <>
        <StepCard
          step={step}
          kind={kindOf(step)}
          sources={sources}
          at={at}
          result={resultOf(step.id)}
          problem={fresh === step.id ? undefined : findProblem(steps, at, kinds, sources)}
          open={open === step.id}
          onOpenChange={(to) => {
            setOpen(to ? step.id : undefined);
            setFresh(undefined);
          }}
          onValue={(field, value) => change(steps.with(at, { ...step, values: { ...step.values, [field]: value } }))}
          onRemove={() => remove(at)}
          locale={locale}
        />
        {gap(at + 1)}
      </>
    );
  };

  /** What stands between two steps, or below the last one: the line, the plus, and the way back after removing. */
  const gap = (at: number) => (
    <div data-gap="" className={cn("absolute start-16 top-full flex", at === steps.length ? "h-11 items-end" : "h-9 items-center")}>
      <span aria-hidden="true" className={cn("absolute top-0 start-0 w-px bg-input", at === steps.length ? "h-5" : "h-full")}>
        <span className={cn("absolute inset-0 origin-top bg-success transition-[scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", resultOf(steps[at - 1]?.id)?.state === "done" ? "scale-y-100" : "scale-y-0")} />
      </span>
      <AddStep
        kinds={others}
        onAdd={(kind) => add(kind, at)}
        find={findField}
        trigger={
          <button
            type="button"
            aria-label={at === steps.length ? undefined : `Add a step after step ${at}`}
            className="relative -ms-3 flex h-6 min-w-6 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-input bg-card text-xs font-medium outline-ring transition-colors after:absolute after:-inset-1.5 hover:border-foreground hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 data-popup-open:border-foreground data-popup-open:bg-primary data-popup-open:text-primary-foreground motion-reduce:transition-none"
          >
            <svg viewBox="0 0 24 24" className={cn("size-3.5", at === steps.length && "ms-[0.3rem]")} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {at === steps.length && <span className="pe-2.5">Add a step</span>}
          </button>
        }
      />
      {removed?.at === at && (
        <p className="ms-3 flex items-center gap-2 whitespace-nowrap">
          {removed.name} is removed.
          <UndoButton onClick={undo} />
        </p>
      )}
    </div>
  );

  return (
    <Card ref={root} data-slot="workflow-builder" className={cn("@container w-full max-w-2xl gap-0 overflow-clip p-0 text-sm", className)}>
      <header className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4 @lg:px-5 @lg:py-4">
        <div className="me-auto min-w-0">
          <h2 className="text-lg leading-6 font-semibold wrap-anywhere">{name}</h2>
          <p role="status" className="mt-0.5 text-muted-foreground">
            {saving ? "Saving" : isChanged ? "Changed, not saved yet" : wrong > 0 || !hasStart ? "Not finished yet" : "Saved"}
          </p>
        </div>
        <div className="flex gap-2">
          {onTest &&
            (running ? (
              <Button variant="secondary" onClick={stop}>
                Stop
              </Button>
            ) : (
              <Button variant="secondary" onClick={runTest} disabled={steps.length === 0}>
                Test
              </Button>
            ))}
          <Button onClick={save} loading={saving} disabled={!isChanged} focusableWhenDisabled>
            Save
          </Button>
        </div>
        <p role="alert" className="w-full text-destructive empty:hidden">
          {problem}
        </p>
      </header>

      <div className="border-t bg-muted p-3 pb-4 @lg:px-5 @lg:pt-4 @lg:pb-5">
        {Object.keys(runItems).length > 0 && (
          <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
            <Select<string>
              items={runItems}
              value={shownRun ?? null}
              disabled={running}
              onValueChange={(id) => {
                const run = runs.find((one) => one.id === id);
                if (!run) return;
                setShownRun(run.id);
                setTest(undefined);
                setResults(run.results.filter(({ step }) => steps.find(({ id }) => id === step) && JSON.stringify(steps.find(({ id }) => id === step)) === JSON.stringify(saved.find(({ id }) => id === step))));
              }}
            >
              <SelectTrigger aria-label="Which run you see" className="w-fit max-w-full bg-card">
                <SelectValue placeholder="Choose a run" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(runItems).map(([id, label]) => {
                  const list = runs.find((run) => run.id === id)?.results ?? results;
                  return (
                    <SelectItem key={id} value={id} icon={<StateIcon state={list.find(({ state }) => state !== "done")?.state ?? "done"} />}>
                      {label}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            <p role="status" className={cn("text-muted-foreground", failed >= 0 && !running && "font-medium text-destructive")}>
              {outcome || "Changed since then"}
            </p>
          </div>
        )}

        {hasStart ? (
          <div className={cn(cards, steps.length > 1 ? "mb-9" : "mb-11", "relative flex items-start gap-1 ps-1.5 pe-4 text-card-foreground @max-md:pe-3")}>
            <span className="grid h-13 w-9 shrink-0 pointer-coarse:w-11 place-items-center text-muted-foreground">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M13 3 5 13.5h6L10.5 21 19 10.5h-6L13 3Z" />
              </svg>
            </span>
            <div className="min-w-0 flex-1 py-2">{card(0)}</div>
          </div>
        ) : (
          <section aria-label="What starts it?" className={cn(cards, "relative p-4", steps.length > 0 ? "mb-9" : "@lg:p-4")}>
            <h3 className="text-base font-semibold">What starts it?</h3>
            <ul className="mt-3 grid gap-2 @lg:grid-cols-2">
              {starts.map((kind) => (
                <li key={kind.id}>
                  <button
                    type="button"
                    onClick={() => {
                      let id = "";
                      flushSync(() => (id = add(kind, 0)));
                      findField(id)?.focus();
                    }}
                    className="flex size-full cursor-pointer items-center gap-3 rounded-lg border p-3 text-start outline-ring transition-colors hover:bg-accent focus-visible:outline-2 motion-reduce:transition-none"
                  >
                    <KindWords kind={kind} />
                  </button>
                </li>
              ))}
            </ul>
            {removed?.at === 0 && (
              <p className="mt-3 flex items-center gap-2">
                {removed.name} is removed.
                <UndoButton onClick={undo} />
              </p>
            )}
          </section>
        )}

        {steps.length > (hasStart ? 1 : 0) && (
          <SortableList
            label="Steps"
            items={steps.slice(hasStart ? 1 : 0).map((step) => ({ id: step.id, name: `step ${steps.indexOf(step) + 1}, ${kindOf(step)?.name ?? "unknown"}` }))}
            onItemsChange={(items) => change([...steps.slice(0, hasStart ? 1 : 0), ...items.map(({ id }) => steps.find((step) => step.id === id)!)])}
            // While a step is on the move, the lines and the plus signs would point at the wrong neighbors.
            className="gap-9 pb-11 [&_[data-gap]]:transition-opacity [&:has(>li>[aria-pressed=true])_[data-gap]]:opacity-0 [&>li]:items-start [&>li]:rounded-xl [&>li]:shadow-xs @max-md:[&>li]:pe-3 [&>li>button]:mt-2 pointer-coarse:[&>li>button]:mt-1"
          >
            {(_, index) => card(index + (hasStart ? 1 : 0))}
          </SortableList>
        )}
      </div>
    </Card>
  );
}

function UndoButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" data-undo="" onClick={onClick} className="min-h-6 cursor-pointer rounded-(--radius-button) font-medium underline underline-offset-4 outline-ring focus-visible:outline-2">
      Undo
    </button>
  );
}

function Failed({ name, onRetry, className }: { name: string; onRetry?: () => void; className?: string }) {
  return (
    <Card className={cn("@container w-full max-w-2xl gap-0 overflow-clip p-0 text-sm", className)}>
      <h2 className="p-4 text-lg leading-6 font-semibold @lg:px-5 @lg:py-4">{name}</h2>
      <div className="border-t bg-muted p-3 @lg:p-5">
        <Alert
          type="error"
          title="The steps did not load"
          action={
            onRetry && (
              <Button size="sm" variant="secondary" className="pointer-coarse:h-10" onClick={onRetry}>
                Try again
              </Button>
            )
          }
        >
          The workflow still runs as you saved it last.
        </Alert>
      </div>
    </Card>
  );
}

function Loading({ name, className }: { name: string; className?: string }) {
  return (
    <Card aria-busy="true" className={cn("@container w-full max-w-2xl gap-0 overflow-clip p-0 text-sm", className)}>
      <h2 className="p-4 text-lg leading-6 font-semibold @lg:px-5 @lg:py-4">{name}</h2>
      <p role="status" className="sr-only">
        Loading the steps
      </p>
      <div aria-hidden="true" className="grid gap-9 border-t bg-muted p-3 @lg:p-5">
        {[40, 65, 50].map((width) => (
          <div key={width} className={cn(cards, "flex items-center gap-3 p-4")}>
            <Skeleton className="size-9" />
            <Skeleton className="h-3.5" style={{ width: `${width}%` }} />
          </div>
        ))}
      </div>
    </Card>
  );
}
