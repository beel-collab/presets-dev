"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { AgentQuestion, type AgentAsk, type AgentAnswer } from "@/components/presets/agent-run-question";
import type { AgentState } from "@/components/presets/agent-state";
import { AgentStatus } from "@/components/presets/agent-status";
import { type AgentStep, AgentSteps } from "@/components/presets/agent-steps";
import { Button } from "@/components/presets/button";
import { CopyButton } from "@/components/presets/copy-button";
import { FileChip, type FileInfo } from "@/components/presets/file-chip";
import { Markdown } from "@/components/presets/markdown";
import { cn } from "@/lib/utils";

export interface AgentRunData {
  id: string;
  /** The task in the words of the person. */
  task: string;
  /** Who works on it, with its logo, and where, such as a repository. */
  agent?: { name: string; icon?: ReactNode; place?: string };
  state: "running" | "asking" | "done" | "failed" | "stopped";
  /** When it started and ended, in milliseconds, as Date.now() gives it. */
  startedAt?: number;
  endedAt?: number;
  steps: AgentStep[];
  /** What it needs from the person while the state is asking. */
  ask?: AgentAsk;
  /** What went wrong, in words that help, while the state is failed. */
  error?: string;
  /** What came out, as markdown. It can grow while the agent still works. */
  result?: string;
  /** Files that came out. */
  files?: FileInfo[];
}

export interface AgentRunHandlers {
  /** Sends the answer to your server. Throw an error when it did not work, and people can answer again. */
  onAnswer: (answer: AgentAnswer) => Promise<unknown>;
  /** Stops the run. Like the two below it, its button is only there when you pass it. Throw an error when it did not work. */
  onStop?: () => Promise<unknown>;
  /** Goes on after a stop, or tries the failed step again. */
  onContinue?: () => Promise<unknown>;
  /** Starts the same task from the beginning. */
  onRestart?: () => Promise<unknown>;
}

export interface AgentRunProps extends AgentRunHandlers {
  /** The run as your server knows it now. */
  run: AgentRunData;
  locale?: string;
  className?: string;
}

/** One task given to an agent: what it does, what it needs from you, and what came out. */
export function AgentRun({ run, ...props }: AgentRunProps) {
  return <RunView key={run.id} run={run} {...props} />;
}

/** The agent of a run in one line: its logo, its name and the place it works in. */
export function RunAgent({ name, icon, place, className }: NonNullable<AgentRunData["agent"]> & { className?: string }) {
  return (
    <span className={cn("flex min-w-0 items-center gap-1.5 text-xs/5 text-muted-foreground", className)}>
      {icon && (
        <span aria-hidden="true" className="grid size-3.5 shrink-0 place-items-center text-foreground [&_svg]:size-full">
          {icon}
        </span>
      )}
      <span className="shrink-0">{name}</span>
      {place && <span className="min-w-0 truncate ps-1.5">{place}</span>}
    </span>
  );
}

const pillStates: Record<AgentRunData["state"], AgentState> = { running: "running", asking: "asking", done: "done", failed: "failed", stopped: "skipped" };

function RunView({ run, onAnswer, onStop, onContinue, onRestart, locale, className }: AgentRunProps) {
  const { task, state, startedAt, endedAt, steps, error, result = "", files = [] } = run;
  const root = useRef<HTMLElement>(null);
  const hasResult = result !== "" || files.length > 0;
  // The steps make room for the result, unless people chose otherwise.
  const [chosen, setChosen] = useState<boolean>();
  const [hadResult, setHadResult] = useState(hasResult);
  if (hadResult !== hasResult) {
    setHadResult(hasResult);
    setChosen(undefined);
  }
  const showSteps = (chosen ?? !hasResult) && steps.length > 0;

  // The last question stays while its card closes.
  const [ask, setAsk] = useState(run.ask);
  if (run.ask && run.ask !== ask) setAsk(run.ask);

  /** The button people pressed goes away, so the focus moves to the state of the run. */
  function focusState() {
    root.current?.querySelector<HTMLElement>("[data-slot=agent-status]")?.focus({ preventScroll: true });
  }

  const pending = useRef(new Set<string>());
  /** What did not work. It shows only in the states where people can still do it. */
  const [problem, setProblem] = useState<{ text: string; states: AgentRunData["state"][] }>();
  const over: AgentRunData["state"][] = ["done", "failed", "stopped"];
  async function call(send: () => Promise<unknown>, failed: string, states: AgentRunData["state"][]) {
    // The second click of a double click.
    if (pending.current.has(failed)) return;
    pending.current.add(failed);
    setProblem(undefined);
    try {
      await send();
    } catch {
      setProblem({ text: failed, states });
    }
    pending.current.delete(failed);
  }

  // People who already work in here can answer the next question at once. All others are not disturbed.
  const askId = run.ask?.id;
  useEffect(() => {
    if (!root.current?.contains(document.activeElement) || document.activeElement?.closest("[data-ask]")) return;
    if (askId) root.current.querySelector<HTMLElement>("[data-ask] section")?.focus();
  }, [askId]);

  return (
    <section ref={root} data-slot="agent-run" data-state={state} aria-label={task} className={cn("@container mx-auto flex w-full max-w-2xl flex-col text-foreground", className)}>
      <h2 className="text-lg/7 font-semibold tracking-tight text-pretty wrap-anywhere @lg:text-xl/8">{task}</h2>
      {run.agent && <RunAgent {...run.agent} className="mt-2" />}

      <div className="mt-4 flex min-h-9 flex-wrap items-center gap-1 @sm:gap-2">
        <AgentStatus
          state={pillStates[state]}
          label={state === "stopped" ? "Stopped" : state === "running" && steps.length === 0 ? "Making a plan" : undefined}
          startedAt={startedAt}
          endedAt={state === "running" ? undefined : endedAt}
          locale={locale}
          className="h-9 [&_[data-part=content]]:pl-0 [&_[data-part=shape]]:hidden"
        />
        {steps.length > 0 && (
          <Button variant="ghost" size="sm" aria-expanded={showSteps} className="font-normal text-muted-foreground @max-sm:px-1.5 hover:text-foreground aria-expanded:[&_svg]:rotate-180" onClick={() => setChosen(!showSteps)}>
            {showSteps ? "Hide steps" : "Show steps"}
            <Icon path="m6 9 6 6 6-6" className="size-3.5 transition-[rotate] duration-200 motion-reduce:transition-none" />
          </Button>
        )}
        <div className="ms-auto flex items-center gap-1.5">
          {(state === "running" || state === "asking") && onStop && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                focusState();
                call(onStop, "It was not stopped. Try again.", ["running", "asking"]);
              }}
            >
              Stop
            </Button>
          )}
          {state === "done" && result && <CopyButton value={result} variant="ghost" size="icon" className="text-muted-foreground" />}
          {(state === "done" || state === "stopped") && onRestart && (
            <Button
              variant={state === "done" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => {
                focusState();
                call(onRestart, "It did not start again. Try again.", over);
              }}
            >
              {state === "done" ? "Run again" : "Start over"}
            </Button>
          )}
          {state === "stopped" && onContinue && (
            <Button
              size="sm"
              onClick={() => {
                focusState();
                call(onContinue, "It did not go on. Try again.", over);
              }}
            >
              Go on
            </Button>
          )}
        </div>
      </div>

      <p role="alert" className="mt-2 text-sm text-destructive empty:hidden">
        {problem?.states.includes(state) && problem.text}
      </p>

      <Fold open={showSteps}>
        <AgentSteps steps={steps} locale={locale} className="mt-4" />
      </Fold>

      <Fold open={state === "asking" && Boolean(run.ask)}>
        <div data-ask className="pt-4">
          {ask && (
            <AgentQuestion
              key={ask.id}
              ask={ask}
              onAnswer={async (answer) => {
                await onAnswer(answer);
                focusState();
              }}
            />
          )}
        </div>
      </Fold>

      {state === "failed" && (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl bg-red-soft p-4 text-sm text-red-ink [--accent-foreground:var(--red-ink)] [--accent:color-mix(in_oklab,var(--red-ink)_12%,transparent)]">
          <p role="alert" className="min-w-48 flex-1 text-pretty wrap-anywhere">
            {error ?? "Something went wrong. Nothing that is done is lost."}
          </p>
          <div className="flex gap-1.5">
            {onContinue && (
              <Button
                size="sm"
                onClick={() => {
                  focusState();
                  call(onContinue, "It did not go on. Try again.", over);
                }}
              >
                Try again
              </Button>
            )}
            {onRestart && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  focusState();
                  call(onRestart, "It did not start again. Try again.", over);
                }}
              >
                Start over
              </Button>
            )}
          </div>
        </div>
      )}

      {hasResult && (
        <article aria-label="Result" aria-busy={state === "running" || undefined} className={cn("mt-5 motion-safe:transition-opacity motion-safe:duration-300 motion-safe:starting:opacity-0", result && "rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4 @lg:p-5")}>
          {result && <Markdown text={result} streaming={state === "running"} />}
          {files.length > 0 && (
            <ul aria-label="Files" className="mt-5 flex flex-wrap gap-2 first:mt-0">
              {files.map((file) => (
                <li key={file.name} className="max-w-full">
                  <FileChip file={file} locale={locale} />
                </li>
              ))}
            </ul>
          )}
        </article>
      )}
    </section>
  );
}

/** Opens and closes by height, so what is below glides instead of jumping. */
function Fold({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div
      inert={!open}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
      )}
    >
      {/* Clipped only while closed, so focus rings can stick out. */}
      <div className={cn("min-h-0 min-w-0", !open && "overflow-hidden")}>{children}</div>
    </div>
  );
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={path} />
    </svg>
  );
}
