"use client";

import { type ComponentProps, type ReactNode, useState } from "react";
import { type AgentState, Elapsed, RollText, StateIcon, stateNames } from "@/components/presets/agent-state";
import { AgentStepsDraft } from "@/components/presets/agent-steps-draft";
import { cn } from "@/lib/utils";

export interface AgentStep {
  id: string;
  title: string;
  /** What happens right now, or what came out. */
  detail?: string;
  /** It has not started yet when you leave this out. */
  status?: AgentState;
  /** When it started and ended, in milliseconds, as Date.now() gives it. */
  startedAt?: number;
  endedAt?: number;
  /** Smaller steps inside this one. */
  steps?: AgentStep[];
}

export interface AgentStepsProps extends Omit<ComponentProps<"section">, "title"> {
  steps: AgentStep[];
  title?: string;
  /** What comes out in the end, and what the agent will not do. One or two short sentences. */
  goal?: string;
  /** People can edit, reorder, add and remove steps. Needs onStepsChange. */
  draft?: boolean;
  onStepsChange?: (steps: AgentStep[]) => void;
  /** How many steps show at once while it works. The others fold into one line above and below. */
  visible?: number;
  locale?: string;
  /** Goes below the steps, at the end of the line. Such as a button that asks for changes, and one that starts the plan. */
  children?: ReactNode;
}

const isOver = ({ status }: AgentStep) => status === "done" || status === "failed" || status === "skipped";
const isActive = ({ status }: AgentStep) => status === "running" || status === "asking";

export function AgentSteps({
  steps,
  title = "Plan",
  goal,
  draft = false,
  onStepsChange,
  visible = 7,
  locale,
  className,
  children,
  ...props
}: AgentStepsProps) {
  const failed = steps.filter(({ status }) => status === "failed").length;
  const finished = steps.filter(isOver).length - failed;
  const active = steps.findIndex(isActive);
  const next = steps.findIndex((step) => !isOver(step));
  const at = active >= 0 ? active : next >= 0 ? next : steps.length;

  // Screen readers hear each new step, but not the one that was there when the page opened.
  const [first] = useState(at);
  const [moved, setMoved] = useState(false);
  if (at !== first && !moved) setMoved(true);

  return (
    <section
      data-slot="agent-steps"
      aria-label={title}
      className={cn("w-full overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm text-card-foreground", className)}
      {...props}
    >
      <header className="flex items-start justify-between gap-4 px-4 py-3.5">
        <div className="min-w-0">
          <p className="truncate font-semibold">{title}</p>
          {goal && <p className="mt-1 text-pretty text-muted-foreground">{goal}</p>}
        </div>
        <p className="shrink-0 text-xs/5 text-muted-foreground tabular-nums">
          {!draft && failed > 0 && <span className="me-2 rounded-full bg-red-soft px-2 py-0.5 font-medium text-red-ink">{failed} failed</span>}
          {draft ? `${steps.length} ${steps.length === 1 ? "step" : "steps"}` : `${finished} of ${steps.length}`}
        </p>
      </header>
      {/* The line under the title is also the progress. In a draft it is only a line. */}
      <div aria-hidden="true" className={draft ? "h-px bg-border" : "h-0.5 bg-secondary"}>
        <div
          className="h-full origin-left bg-primary transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none rtl:origin-right"
          style={{ transform: `scaleX(${draft || !steps.length ? 0 : finished / steps.length})` }}
        />
      </div>
      <div className="p-2">
        {draft ? (
          <AgentStepsDraft steps={steps} onStepsChange={(changed) => onStepsChange?.(changed)} />
        ) : steps.length ? (
          <StepList steps={steps} at={at} visible={visible} locale={locale} />
        ) : (
          <p className="px-2 py-2 text-muted-foreground">No steps yet</p>
        )}
      </div>
      {children && <div className="flex flex-wrap items-center justify-end gap-2 border-t p-3">{children}</div>}
      <span role="status" className="sr-only">
        {!moved || draft ? "" : at < steps.length ? `Step ${at + 1} of ${steps.length}: ${steps[at].title}` : "All steps are over"}
      </span>
    </section>
  );
}

function StepList({ steps, at, visible, locale }: { steps: AgentStep[]; at: number; visible: number; locale?: string }) {
  const [all, setAll] = useState(false);
  // Steps that come in later open up. The ones that were there from the start are simply there.
  const [known] = useState(() => new Set(steps.map(({ id }) => id)));

  const fold = steps.length > visible + 2;
  const start = fold ? Math.min(Math.max(at - 2, 0), steps.length - visible) : 0;
  const end = fold ? start + visible : steps.length;
  const failed = steps.slice(0, start).filter(({ status }) => status === "failed").length;

  return (
    <>
      <FoldLine show={fold && start > 0} open={all} onToggle={() => setAll(!all)}>
        {all ? "Show fewer steps" : `${start} earlier ${start === 1 ? "step" : "steps"}`}
        {!all && failed > 0 && <span className="text-destructive">{failed} failed</span>}
      </FoldLine>
      <ol>
        {steps.map((step, index) => (
          <Row
            key={step.id}
            show={all || (index >= start && index < end)}
            isNew={!known.has(step.id)}
            aria-current={index === at && isActive(step) ? "step" : undefined}
          >
            <Step step={step} locale={locale} />
          </Row>
        ))}
      </ol>
      <FoldLine show={fold && (all || end < steps.length)} open={all} onToggle={() => setAll(!all)}>
        {all ? "Show fewer steps" : `${steps.length - end} more ${steps.length - end === 1 ? "step" : "steps"}`}
      </FoldLine>
    </>
  );
}

/** Opens and closes by height, so the list glides along with the work instead of jumping. */
function Row({ show, isNew, children, ...props }: { show: boolean; isNew?: boolean } & ComponentProps<"li">) {
  return (
    <li
      inert={!show}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
        show ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
        isNew && "starting:grid-rows-[0fr] starting:opacity-0",
      )}
      {...props}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </li>
  );
}

const line = "flex w-full items-start gap-2.5 rounded-md px-2 py-2 text-start leading-5";
const button = "cursor-pointer outline-ring hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2";

function Step({ step, locale }: { step: AgentStep; locale?: string }) {
  const { title, detail, status = "waiting", startedAt, endedAt, steps } = step;
  const active = isActive(step);
  // Smaller steps show while their step works or when it failed, until someone opens or closes them.
  const [chosen, setChosen] = useState<boolean>();
  const open = chosen ?? (active || status === "failed");

  const content = (
    <>
      <StateIcon state={status} className="my-0.5 transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:scale-50 starting:opacity-0" />
      <span className="min-w-0 flex-1">
        <span className="sr-only">{stateNames[status]}: </span>
        <span
          className={cn(
            "wrap-anywhere transition-colors duration-300 motion-reduce:transition-none",
            active || status === "failed" ? "text-foreground" : "text-muted-foreground",
            status === "skipped" && "line-through",
          )}
        >
          {title}
        </span>
        {detail && <RollText text={detail} working={status === "running"} className="text-xs/5 text-muted-foreground" />}
      </span>
      {steps && steps.length > 0 && !open && (
        <span className="shrink-0 text-xs/5 text-muted-foreground tabular-nums">
          {steps.length} {steps.length === 1 ? "step" : "steps"}
        </span>
      )}
      {(endedAt !== undefined || status === "running") && (
        <Elapsed startedAt={startedAt} endedAt={endedAt} locale={locale} className="shrink-0 text-xs/5 text-muted-foreground" />
      )}
    </>
  );

  if (!steps?.length) return <div className={line}>{content}</div>;
  return (
    <>
      <button type="button" aria-expanded={open} onClick={() => setChosen(!open)} className={cn(line, button)}>
        {content}
      </button>
      <div
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <ol className="ms-4 min-h-0 overflow-hidden border-s ps-2">
          {steps.map((inner) => (
            <li key={inner.id}>
              <Step step={inner} locale={locale} />
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

function FoldLine({ show, open, onToggle, children }: { show: boolean; open: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <div
      inert={!show}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
        show ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <button type="button" aria-expanded={open} onClick={onToggle} className={cn(line, button, "text-muted-foreground hover:text-foreground")}>
          <svg className="my-0.5 size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={open ? "m7 20 5-5 5 5M7 4l5 5 5-5" : "m7 15 5 5 5-5M7 9l5-5 5 5"} />
          </svg>
          {children}
        </button>
      </div>
    </div>
  );
}
