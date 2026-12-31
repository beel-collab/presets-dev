"use client";

import { type ReactNode, type RefObject, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AgentRun, type AgentRunData } from "@/components/presets/agent-run";
import type { AgentAnswer } from "@/components/presets/agent-run-question";
import { ChangeCard, type TaskChange } from "@/components/presets/agent-tasks-change";
import { AgentTaskList, taskGroups } from "@/components/presets/agent-tasks-list";
import { Button } from "@/components/presets/button";
import { PromptInput } from "@/components/presets/prompt-input";
import { cn } from "@/lib/utils";

export interface AgentTask extends AgentRunData {
  /** A few words for the list. */
  title: string;
  /** Something new happened, and nobody has opened it since. */
  unseen?: boolean;
  /** What it changed in the code: lines, the pull request and the checks. */
  change?: TaskChange;
}

export interface AgentTasksHandlers {
  /** Starts a new task and gives back its id, to open it. Throw an error when it did not work, and the text comes back. Without it there is no New task button. */
  onNew?: (task: string) => Promise<string>;
  /** Sends the answer to your server. Throw an error when it did not work, and people can answer again. */
  onAnswer: (id: string, answer: AgentAnswer) => Promise<unknown>;
  /** The buttons for these three are only there when you pass them. Throw an error when it did not work. */
  onStop?: (id: string) => Promise<unknown>;
  onContinue?: (id: string) => Promise<unknown>;
  onRestart?: (id: string) => Promise<unknown>;
  /** People opened a task that had something new. */
  onSeen?: (id: string) => void;
}

export interface AgentTasksProps extends AgentTasksHandlers {
  /** Every task as your server knows it now, newest first. Leave it out while you load. */
  tasks?: AgentTask[];
  /** Shows gray shapes, also when tasks is missing. */
  loading?: boolean;
  /** The id of the task that is open at the start, such as from the address of the page. Without it, the first one that needs a person. */
  defaultOpen?: string;
  locale?: string;
  className?: string;
}

const noTasks: AgentTask[] = [];

/** Many tasks that agents work on, and the one that is open beside them. */
export function AgentTasks({ tasks: given, loading: isLoading, onNew, onAnswer, onStop, onContinue, onRestart, onSeen, defaultOpen, locale, className }: AgentTasksProps) {
  const tasks = given ?? noTasks;
  const loading = isLoading || !given;
  const layout = useRef<HTMLDivElement>(null);
  const pane = useRef<HTMLElement>(null);
  const isWide = useIsWide(layout);
  const needing = taskGroups[0].tasksOf(tasks);
  // On a wide page there is always one open. On a phone the list comes first.
  const [openId, setOpenId] = useState(defaultOpen);
  const [paneOpen, setPaneOpen] = useState(defaultOpen !== undefined);
  const [isNew, setIsNew] = useState(false);
  /** The task people just started. It may take a moment until it is in the list. */
  const [started, setStarted] = useState<string>();
  const first = needing[0] ?? tasks[0];
  if (first && (!openId || openId !== started) && !tasks.some(({ id }) => id === openId)) setOpenId(first.id);
  const open = isNew ? undefined : tasks.find(({ id }) => id === openId);
  const next = needing.find(({ id }) => id !== open?.id);
  const paneIsOver = paneOpen && !isWide;

  const seenId = (isWide || paneOpen) && open?.unseen ? open.id : undefined;
  useEffect(() => {
    if (seenId) onSeen?.(seenId);
  }, [seenId, onSeen]);

  const startedIsHere = started !== undefined && open?.id === started;
  useEffect(() => {
    if (startedIsHere) focusSoon(() => pane.current?.querySelector("[data-task]"));
  }, [startedIsHere]);

  function openTask(id: string, withFocus = !isWide) {
    setOpenId(id);
    setIsNew(false);
    setPaneOpen(true);
    if (withFocus) focusSoon(() => pane.current?.querySelector("[data-task]"));
  }
  function startNew() {
    setIsNew(true);
    setPaneOpen(true);
    focusSoon(() => pane.current?.querySelector("textarea"));
  }
  function goBack() {
    setPaneOpen(false);
    const row = isNew ? "[data-new]" : `[data-row="${CSS.escape(open?.id ?? "")}"]`;
    setIsNew(false);
    focusSoon(() => layout.current?.querySelector(row));
  }

  return (
    <div ref={layout} data-slot="agent-tasks" className={cn("@container relative h-dvh w-full overflow-hidden bg-background text-foreground", className)}>
      <main className="flex h-full">
        <section inert={paneIsOver} aria-label="Tasks" className="flex w-full flex-col @3xl:w-88 @3xl:shrink-0 @3xl:border-r @3xl:bg-card">
          <header className="flex h-14 shrink-0 items-center justify-between gap-2 pr-3 pl-4">
            <h1 className="font-semibold">Tasks</h1>
            {onNew && (
              <Button data-new variant="secondary" size="sm" className="pointer-coarse:h-10" onClick={startNew}>
                New task
              </Button>
            )}
          </header>
          <AgentTaskList tasks={tasks} loading={loading} openId={isWide || paneOpen ? open?.id : undefined} onOpen={openTask} locale={locale} />
        </section>

        <section
          ref={pane}
          inert={!isWide && !paneOpen}
          aria-label={isNew ? "New task" : open?.title}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || event.defaultPrevented || event.nativeEvent.isComposing) return;
            goBack();
          }}
          className={cn(
            "flex min-w-0 flex-1 flex-col bg-background transition-[translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
            "@max-3xl:absolute @max-3xl:inset-0 @max-3xl:z-1",
            !paneOpen && "transition-[translate,visibility] @max-3xl:invisible @max-3xl:translate-x-full",
          )}
        >
          <header className="shrink-0 px-2 @3xl:px-6">
            {/* As wide as the task below, so both end on the same line. */}
            <div className="mx-auto flex h-12 w-full max-w-2xl items-center gap-2">
              <Button variant="ghost" size="sm" className="gap-1 pr-3 pl-1.5 pointer-coarse:h-10 @3xl:hidden" onClick={goBack}>
                <Icon path="m15 6-6 6 6 6" />
                Tasks
              </Button>
              {next && (
                <Button variant="secondary" size="sm" className="ms-auto min-w-0 shrink pointer-coarse:h-10 *:min-w-0" onClick={() => openTask(next.id, true)}>
                  <span className="truncate">Next: {next.title}</span>
                  <Icon path="m9 6 6 6-6 6" />
                </Button>
              )}
            </div>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:thin]">
            {isNew || (!open && !loading) ? (
              <NewTask onNew={onNew} onStarted={(id) => {
                  setStarted(id);
                  openTask(id, true);
                }} />
            ) : (
              open && (
                // The state is only words here, so it does not look like a button.
                <div key={open.id} data-task tabIndex={-1} className="px-4 pt-2 pb-12 outline-none [&_[data-slot=agent-status]_[data-part=content]]:pl-0 [&_[data-slot=agent-status]_[data-part=shape]]:hidden @3xl:px-6 @3xl:pt-5">
                  <AgentRun
                    run={open}
                    onAnswer={(answer) => onAnswer(open.id, answer)}
                    onStop={onStop && (() => onStop(open.id))}
                    onContinue={onContinue && (() => onContinue(open.id))}
                    onRestart={onRestart && (() => onRestart(open.id))}
                    locale={locale}
                  />
                  {open.change && (
                    <div className="mx-auto mt-4 max-w-2xl">
                      <ChangeCard change={open.change} />
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

function NewTask({ onNew, onStarted }: { onNew?: AgentTasksHandlers["onNew"]; onStarted: (id: string) => void }) {
  if (!onNew) return null;
  return (
    <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col justify-center gap-5 px-4 pb-24">
      <h2 className="text-2xl font-semibold tracking-tight text-balance">What should be done?</h2>
      <PromptInput label="New task" placeholder="Find out why the build got slower, and fix it" onSend={async ({ text }) => onStarted(await onNew(text))} />
    </div>
  );
}

function Icon({ path }: { path: string }): ReactNode {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

/** What people pressed may be gone, so the focus moves to what came instead, once it is there. */
function focusSoon(find: () => HTMLElement | null | undefined) {
  requestAnimationFrame(() => requestAnimationFrame(() => find()?.focus({ preventScroll: true })));
}

/** Whether the list and a task fit beside each other. The same width as @3xl. */
function useIsWide(layout: RefObject<HTMLElement | null>) {
  return useSyncExternalStore(
    (update) => {
      const observer = new ResizeObserver(update);
      if (layout.current) observer.observe(layout.current);
      return () => observer.disconnect();
    },
    () => (layout.current?.offsetWidth ?? 768) >= 768,
    () => true,
  );
}
