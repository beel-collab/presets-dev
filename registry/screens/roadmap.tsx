"use client";

import { useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/presets/button";
import { Drawer, DrawerBody, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/presets/drawer";
import { EmptyState } from "@/components/presets/empty-state";
import { type ChartActions, RoadmapChart } from "@/components/presets/roadmap-chart";
import { PlanName, RoadmapDetails } from "@/components/presets/roadmap-details";
import { monthsFrom, weeksFrom } from "@/components/presets/roadmap-lines";
import { RoadmapPhone } from "@/components/presets/roadmap-phone";
import { countDays, findClashes, groups, isLate, type Plan, push, type Span, type Spans, spansOf, toDate, toDay, withSpan, writeDay, writeSpan } from "@/components/presets/roadmap-plan";
import { RoadmapContext, type SavePlan, type Step, usePlans } from "@/components/presets/roadmap-state";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Skeleton } from "@/components/presets/skeleton";
import { toast } from "@/components/presets/toast";
import { cn } from "@/lib/utils";

const none: Plan[] = [];

export interface RoadmapProps {
  /** The name of what people plan, at the top. */
  title: string;
  /** The day it is for the person, as "YYYY-MM-DD". It draws the line of today and decides what is late. */
  today: string;
  /** The names of everyone who can lead a plan. A new plan starts with the first one. */
  people: string[];
  /** The plans to start with. They are read once, when loading is over. Without them, the page shows that it is loading. */
  plans?: Plan[];
  loading?: boolean;
  /** Shows a message with a button to try again. */
  onRetry?: () => void;
  /** Saves one plan. Without a plan, it was deleted. Throw an error when it did not work. */
  onSave: SavePlan;
}

/** How wide a day is, in pixels. */
const zooms = [
  { value: "weeks", label: "Weeks", day: 26 },
  { value: "months", label: "Months", day: 7 },
  { value: "quarters", label: "Quarters", day: 3 },
] as const;

const phone = "(max-width: 39.99rem)";
function onPhoneChange(update: () => void) {
  const query = matchMedia(phone);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}
const newId = () => `new-${Date.now()}`;

/** Plans on a time line. Moving or stretching one pushes the plans that wait for it. */
export function Roadmap({ loading: isLoading = false, today, people: all, ...props }: RoadmapProps) {
  const loading = isLoading || (!props.plans && !props.onRetry);
  const people = all.join("\n");
  const known = useMemo(() => ({ now: toDay(today), people: people ? people.split("\n") : [] }), [today, people]);
  // A new chart starts when loading ends, and takes the plans once. Later answers cannot overwrite what people did.
  return (
    <RoadmapContext value={known}>
      <Page key={loading ? "loading" : props.onRetry ? "failed" : "ready"} {...props} loading={loading} />
    </RoadmapContext>
  );
}

function Page({ title, plans: first = none, loading, onRetry, onSave }: Omit<RoadmapProps, "today" | "people" | "loading"> & { loading: boolean }) {
  const { now, people } = useContext(RoadmapContext);
  const { plans, unsaved, past, future, apply, undo, redo } = usePlans(first, onSave);
  const [day, setDay] = useState<number>(zooms[1].day);
  const [folded, setFolded] = useState<string[]>([]);
  const [selected, setSelected] = useState<string>();
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  // Undefined on the server, which draws both forms and lets the size of the screen choose.
  const isPhone = useSyncExternalStore<boolean | undefined>(onPhoneChange, () => matchMedia(phone).matches, () => undefined);
  const chart = useRef<ChartActions>(null);
  const list = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  /** The one that was just made. Its name gets the focus. */
  const newPlan = useRef<string>(undefined);
  const goBack = useRef<string>(undefined);

  const open = plans.find(({ id }) => id === selected);
  const nameOf = (id: string) => plans.find((plan) => plan.id === id)?.name ?? "";
  const spans = spansOf(plans);
  const clashes = findClashes(plans, spans);
  const late = plans.filter((plan) => isLate(plan, now)).length;
  const goal = plans.find(({ isFixed }) => isFixed);
  const daysLeft = goal ? toDay(goal.start) - now : 0;
  const zoom = day >= weeksFrom ? "weeks" : day >= monthsFrom ? "months" : "quarters";
  const hasPlans = !loading && !onRetry && plans.length > 0;

  function save(text: string, next: Plan[], key?: string) {
    setMessage(text);
    return apply(text, next, key);
  }

  function move(id: string, next: Spans, what?: string) {
    const changed = plans.filter((plan) => {
      const [a, b] = [spans.get(plan.id), next.get(plan.id)];
      return a?.from !== b?.from || a?.to !== b?.to;
    });
    const others = changed.filter((plan) => plan.id !== id).length;
    const along = others ? ` ${others === 1 ? "1 other plan moves" : `${others} other plans move`} along.` : "";
    save(
      what ?? `${nameOf(id)}: ${writeSpan(next.get(id)!)}.${along}`,
      plans.map((plan) => (changed.includes(plan) ? withSpan(plan, next.get(plan.id)!) : plan)),
    );
  }

  function edit(id: string, part: Partial<Plan>, text: string, key?: string) {
    let next = plans.map((plan) => (plan.id === id ? { ...plan, ...part } : plan));
    // A new link, or a date that can move again, can push this plan and the ones after it.
    if (part.after || part.isFixed === false) {
      let fresh = spansOf(next);
      for (const before of next.find((plan) => plan.id === id)?.after ?? []) fresh = push(next, fresh, before, fresh.get(before)!);
      next = next.map((plan) => (fresh.get(plan.id)?.from === toDay(plan.start) ? plan : withSpan(plan, fresh.get(plan.id)!)));
    }
    save(text, next, key);
  }

  function show(id: string) {
    goBack.current = id;
    newPlan.current = undefined;
    setSelected(id);
    // With the panel already open, the keyboard goes there too.
    if (isOpen) requestAnimationFrame(() => head.current?.querySelector<HTMLElement>("[data-title]")?.focus());
    setIsOpen(true);
    requestAnimationFrame(() => chart.current?.show(id));
  }

  function create() {
    const plan: Plan = { id: newId(), name: "New plan", group: open?.group ?? groups[0], lead: people[0] ?? "", start: toDate(now), end: toDate(now + 13), done: 0, after: [] };
    save("Added a plan", [...plans, plan]);
    setFolded(folded.filter((group) => group !== plan.group));
    show(plan.id);
    newPlan.current = plan.id;
    if (isOpen) requestAnimationFrame(() => head.current?.querySelector<HTMLElement>("[data-name]")?.focus());
  }

  function remove(plan: Plan) {
    const all = plans.filter(({ group }) => !folded.includes(group));
    const at = all.indexOf(plan);
    goBack.current = (all[at + 1] ?? all[at - 1])?.id;
    const step = save(`Deleted “${plan.name}”`, plans.filter((one) => one !== plan).map((one) => (one.after.includes(plan.id) ? { ...one, after: one.after.filter((id) => id !== plan.id) } : one)));
    setIsOpen(false);
    toast(step.text, { action: { label: "Undo", onClick: () => revert(step, "undo") } });
  }

  function revert(step: Step, way: "undo" | "redo") {
    if (way === "undo") undo(step);
    else redo(step);
    setMessage(`${way === "undo" ? "Undone" : "Done again"}: ${step.text}`);
    requestAnimationFrame(() => chart.current?.show(step.changes[0].id));
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "z") return;
      // In a text, these keys undo the typing.
      if (event.target instanceof HTMLElement && event.target.closest("input:not([type=range]), textarea, [contenteditable]")) return;
      event.preventDefault();
      const step = event.shiftKey ? future : past;
      if (step) revert(step, event.shiftKey ? "redo" : "undo");
    }
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  });

  const focusAfter = () =>
    document.querySelector<HTMLElement>(goBack.current ? (isPhone ? `[data-phone-plan="${CSS.escape(goBack.current)}"]` : `[data-bar="${CSS.escape(goBack.current)}"] [data-bar-button]`) : "[data-new-plan]") ??
    document.querySelector<HTMLElement>("[data-new-plan]");

  const fold = (group: string) => setFolded((all) => (all.includes(group) ? all.filter((one) => one !== group) : [...all, group]));

  return (
    <div className={cn("flex h-dvh flex-col bg-background text-foreground", isOpen && open && "lg:pr-[27rem]")}>
      <a
        href="#roadmap"
        className="sr-only z-50 rounded-md bg-primary text-sm font-medium text-primary-foreground outline-ring focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:px-4 focus:py-2 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Skip to the plans
      </a>
      <header className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-3 border-b px-4 py-4 sm:px-6">
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-0.5 min-h-5 text-sm text-muted-foreground">
            {hasPlans && (
              <>
                {goal && (daysLeft > 0 ? `${goal.name} in ${countDays(daysLeft)}. ` : `${goal.name} on ${writeDay(toDay(goal.start))}. `)}
                {late > 0 && <span className="font-medium text-destructive">{late} late. </span>}
                {clashes.length > 0 && (
                  <button
                    type="button"
                    className="cursor-pointer rounded-xs font-medium text-destructive underline-offset-4 outline-ring hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                    onClick={() => (isPhone ? show(clashes[0].from) : chart.current?.focus(clashes[0].from))}
                  >
                    {nameOf(clashes[0].from)} does not fit.
                  </button>
                )}
              </>
            )}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label={past ? `Undo: ${past.text}` : "Undo"}
          title="Undo"
          disabled={!past}
          focusableWhenDisabled
          onClick={() => past && revert(past, "undo")}
          className="text-muted-foreground"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M8 4 4 8l4 4M4 8h10a5.5 5.5 0 0 1 0 11H9" />
          </svg>
        </Button>
        <div className="flex items-center gap-2 max-sm:hidden">
          <Button variant="secondary" disabled={!hasPlans} onClick={() => chart.current?.goTo(now)}>
            Today
          </Button>
          <SegmentedControl aria-label="Zoom" options={zooms} value={zoom} disabled={!hasPlans} onValueChange={(next) => chart.current?.zoom(zooms.find(({ value }) => value === next)?.day ?? day)} />
        </div>
        <Button data-new-plan disabled={loading || Boolean(onRetry)} onClick={create} className="sm:ml-2">
          Add plan
        </Button>
      </header>

      <main id="roadmap" tabIndex={-1} className="@container flex min-h-0 flex-1 flex-col outline-none">
        {onRetry && !loading ? (
          <EmptyState kind="error" as="h2" className="m-auto" title="The plans did not load" description="Check your connection and try again." action={<Button onClick={onRetry}>Try again</Button>} />
        ) : loading ? (
          <div aria-busy="true" className="space-y-5 p-4 sm:p-6">
            {Array.from({ length: 9 }, (_, index) => (
              <div key={index} className="flex items-center gap-8">
                <Skeleton className="w-28 shrink-0 sm:w-44" />
                <Skeleton className="h-6" style={{ width: `${14 + ((index * 5) % 18)}%`, marginLeft: `${(index * 11) % 45}%` }} />
              </div>
            ))}
          </div>
        ) : plans.length === 0 ? (
          <EmptyState as="h2" className="m-auto" title="No plans yet" description="Add the first one, then say what has to wait for it." action={<Button onClick={create}>Add plan</Button>} />
        ) : (
          <>
            {isPhone !== true && (
              <RoadmapChart
                className="min-h-0 flex-1 max-sm:hidden"
                {...{ plans, day, folded, unsaved }}
                onDayChange={setDay}
                onFold={fold}
                selected={isOpen ? selected : undefined}
                actions={chart}
                onOpen={show}
                onMove={move}
                onLink={(from, to) => edit(to, { after: [...(plans.find(({ id }) => id === to)?.after ?? []), from] }, `${nameOf(to)} waits for ${nameOf(from)} now`)}
                onLift={({ id, span }) => setMessage(`${nameOf(id)} lifted, ${writeSpan(span)}. Left and right move it, with Shift they change the end. Page Up and Page Down go by a week. Press Space to put it down or Escape to cancel.`)}
                onStep={({ span }) => setMessage(writeSpan(span))}
                onCancel={(id) => setMessage(`${nameOf(id)} stays where it was.`)}
              />
            )}
            {isPhone !== false && (
              <RoadmapPhone className="min-h-0 flex-1 overflow-y-auto sm:hidden" {...{ plans, folded, unsaved, list }} onFold={fold} selected={isOpen ? selected : undefined} onOpen={show} />
            )}
          </>
        )}
        <p id="roadmap-keys" hidden>
          Press Enter to open, Space to move, and the up and down arrow keys to go to other plans.
        </p>
      </main>

      {/* On large screens the chart stays usable next to it, so people see what a change does. */}
      <Drawer open={isOpen && open !== undefined} onOpenChange={setIsOpen} modal={isPhone === true} snapPoints={[0.62, 1]}>
        <DrawerContent
          initialFocus={() => head.current?.querySelector<HTMLElement>(newPlan.current === selected ? "[data-name]" : "[data-title]")}
          finalFocus={() => focusAfter() ?? true}
        >
          {open && (
            <>
              <DrawerHeader ref={head}>
                <DrawerTitle data-title tabIndex={-1} className="sr-only">
                  {open.name}
                </DrawerTitle>
                <PlanName key={open.id} name={open.name} onChange={(name) => edit(open.id, { name }, "Changed the name", `name ${open.id}`)} />
              </DrawerHeader>
              <DrawerBody>
                <RoadmapDetails key={open.id} plan={open} plans={plans} onChange={(part, text, key) => edit(open.id, part, text, key)} onMove={(span: Span) => move(open.id, push(plans, spans, open.id, span))} />
              </DrawerBody>
              <DrawerFooter className="justify-start">
                <Button variant="ghost" className="-ml-3 px-3 text-destructive hover:text-destructive" onClick={() => remove(open)}>
                  Delete plan
                </Button>
              </DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>
      <p aria-live="assertive" className="sr-only">
        {message}
      </p>
    </div>
  );
}
