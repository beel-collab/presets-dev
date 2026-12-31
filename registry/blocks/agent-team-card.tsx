"use client";

import { type ReactNode, useState } from "react";
import { type AgentAnswer, AgentQuestion } from "@/components/presets/agent-run-question";
import { Elapsed, RollText, StateIcon, stateNames } from "@/components/presets/agent-state";
import { AgentSteps } from "@/components/presets/agent-steps";
import type { TeamHelper } from "@/components/presets/agent-team";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

/** The logo of an agent, or the first letter of its name. */
export function TeamLogo({ name, icon, className }: { name: string; icon?: ReactNode; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("grid size-7 shrink-0 place-items-center rounded-md border bg-card text-xs font-semibold text-foreground [&_svg]:size-4", className)}>
      {icon ?? Array.from(name)[0]}
    </span>
  );
}

export interface TeamCardProps {
  helper: TeamHelper;
  /** The names of the helpers that must be done first, and are not. */
  waitsFor: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAnswer: (answer: AgentAnswer) => Promise<unknown>;
  onRestart?: () => void;
  locale: string;
}

export function TeamCard({ helper, waitsFor, open, onOpenChange, onAnswer, onRestart, locale }: TeamCardProps) {
  const { id, name, agent, icon, state, now, usage, startedAt, endedAt, tries = 1 } = helper;
  const text = state === "waiting" && waitsFor ? `Waits for ${waitsFor}` : (now ?? stateNames[state]);
  const isIdle = state === "waiting" || state === "skipped";
  const asks = state === "asking" && helper.ask;
  const more = [usage, tries > 1 && `Try ${tries}`].filter(Boolean).join(", ");
  return (
    <li
      className={cn(
        // The branch from the line to the card.
        "relative before:absolute before:top-6 before:-start-4 before:h-px before:w-4 before:bg-border @lg:before:-start-7 @lg:before:w-7",
        "rounded-lg border transition-colors duration-300 motion-reduce:transition-none",
        isIdle && "border-dashed",
        state === "asking" && "border-yellow-ink/40",
        state === "failed" && "border-red-ink/40",
      )}
    >
      <div className="relative flex items-start gap-3 p-3 @lg:px-4">
        <TeamLogo name={agent ?? name} icon={icon} className={cn("transition-opacity duration-300 motion-reduce:transition-none", isIdle && "opacity-50")} />
        <div className="min-w-0 flex-1">
          <div className="flex min-h-7 items-center gap-3">
            <button
              type="button"
              data-helper={id}
              aria-expanded={open}
              onClick={() => onOpenChange(!open)}
              className="min-w-0 flex-1 cursor-pointer text-start leading-5 outline-none after:absolute after:inset-0 after:rounded-lg after:outline-ring focus-visible:after:outline-2"
            >
              <span className={cn("font-semibold wrap-anywhere", isIdle && "text-muted-foreground")}>{name}</span>
              {agent && <span className="ms-2 text-muted-foreground @max-sm:ms-0 @max-sm:block">{agent}</span>}
              <span className="sr-only">, {stateNames[state]}</span>
            </button>
            <Elapsed startedAt={startedAt} endedAt={state === "running" ? undefined : endedAt} locale={locale} className="text-xs text-muted-foreground" />
            <StateIcon state={state} />
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")}>
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
          {!(asks && open) && (
            <div className="leading-5">
              {state === "running" ? <RollText text={text} working /> : <p className={cn("text-pretty wrap-anywhere", state === "asking" ? "text-yellow-ink" : state === "failed" ? "text-red-ink" : isIdle && "text-muted-foreground")}>{text}</p>}
            </div>
          )}
          {more && <p className="mt-1 text-xs leading-5 text-muted-foreground tabular-nums">{more}</p>}
          {state === "failed" && onRestart && (
            <Button size="sm" variant="secondary" className="relative z-1 mt-2 pointer-coarse:h-10" onClick={onRestart}>
              Start again<span className="sr-only"> with {name}</span>
            </Button>
          )}
        </div>
      </div>
      <Panel open={open} label={name}>
        {asks ? <AgentQuestion key={asks.id} ask={asks} onAnswer={onAnswer} /> : <AgentSteps title={helper.brief} steps={helper.steps ?? []} locale={locale} />}
      </Panel>
    </li>
  );
}

/** Opens inside the card, below its lines. */
function Panel({ open, label, children }: { open: boolean; label: string; children: ReactNode }) {
  // Filled when it opens for the first time. What was in it stays while it closes.
  const [content, setContent] = useState(children);
  const [used, setUsed] = useState(open);
  if (open && !used) setUsed(true);
  if (open && content !== children) setContent(children);
  return (
    <div
      data-panel
      role="group"
      inert={!open}
      aria-label={label}
      className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0")}
    >
      <div className="min-h-0 min-w-0 overflow-hidden">
        {/* What is inside brings a box of its own. Here the card is the box. */}
        <div className="border-t [&>*]:rounded-none [&>*]:border-0 [&>*]:bg-transparent [&>*]:shadow-none">{used && (open ? children : content)}</div>
      </div>
    </div>
  );
}
