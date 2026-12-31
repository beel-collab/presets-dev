"use client";

import { type ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { AgentAnswer, AgentAsk } from "@/components/presets/agent-run-question";
import type { AgentState } from "@/components/presets/agent-state";
import { AgentStatus } from "@/components/presets/agent-status";
import type { AgentStep } from "@/components/presets/agent-steps";
import { TeamCard, TeamLogo } from "@/components/presets/agent-team-card";
import { nameList, stagesOf } from "@/components/presets/agent-team-plan";
import { TeamSheet } from "@/components/presets/agent-team-sheet";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

export interface TeamHelper {
  id: string;
  /** Its part of the job in a few words, such as "Find the cause". */
  name: string;
  /** The agent or model that does it, such as "Claude Code". */
  agent?: string;
  /** The logo of that agent. Without it, the first letter shows. */
  icon?: ReactNode;
  /** The part of the job it got from the lead. */
  brief: string;
  /** The ids of the helpers that must be done first. */
  needs?: string[];
  state: AgentState;
  /** What it does now, what went wrong, or what came out. A few words. */
  now?: string;
  steps?: AgentStep[];
  /** When it started and ended, in milliseconds, as Date.now() gives it. */
  startedAt?: number;
  endedAt?: number;
  /** What it used so far, such as "11.2K tokens". */
  usage?: string;
  /** 2 after it was started again. */
  tries?: number;
  /** What it needs from the person while the state is asking. */
  ask?: AgentAsk;
  /** Its part of the result, as markdown. */
  part?: string;
}

export interface AgentTeamData {
  id: string;
  /** The job in the words of the person. */
  job: string;
  /** The agent that splits the job and puts the parts together. */
  lead?: { name: string; icon?: ReactNode };
  state: "running" | "done" | "stopped";
  startedAt?: number;
  endedAt?: number;
  helpers: TeamHelper[];
  /** What the parts become together, such as "Pull request". */
  title: string;
  /** The ids of the helpers in the order of the finished page. By default the order of the helpers. */
  order?: string[];
  /** The last word of the lead: what it checked, and what is left for the person. */
  note?: string;
}

export interface AgentTeamHandlers {
  /** Sends the answer to your server. Throw an error when it did not work, and people can answer again. */
  onAnswer: (helper: string, answer: AgentAnswer) => Promise<unknown>;
  /** Starts a helper again that failed. Like the two below it, its button is only there when you pass it. Throw an error when it did not work. */
  onRestart?: (helper: string) => Promise<unknown>;
  /** Stops everyone. */
  onStop?: () => Promise<unknown>;
  /** Goes on after a stop. */
  onContinue?: () => Promise<unknown>;
}

export interface AgentTeamProps extends AgentTeamHandlers {
  /** The team as your server knows it now. */
  team: AgentTeamData;
  locale?: string;
  className?: string;
}

/** One job, split over several agents: who does what now, and one result that fills with their parts. */
export function AgentTeam({ team, ...props }: AgentTeamProps) {
  return <TeamView key={team.id} team={team} {...props} />;
}

/** What the lead does follows from the helpers. */
function leadOf({ state, helpers }: AgentTeamData, locale: string): { state: AgentState; label: string } {
  if (state === "done") return { state: "done", label: "Finished" };
  if (state === "stopped") return { state: "skipped", label: "Stopped" };
  if (helpers.length === 0) return { state: "running", label: "Splitting the job" };
  const all = (state: AgentState) => helpers.filter((helper) => helper.state === state).map(({ name }) => name);
  const words = (names: string[]) => (names.length > 3 ? `${names.length} helpers` : nameList(names, locale));
  const [asking, failed, working] = [all("asking"), all("failed"), all("running")];
  if (asking.length) return { state: "asking", label: `${words(asking)} ${asking.length === 1 ? "needs" : "need"} an answer` };
  if (working.length) return { state: "running", label: `Waiting for ${words(working)}` };
  if (failed.length) return { state: "failed", label: `${words(failed)} did not finish` };
  return { state: "running", label: "Putting the parts together" };
}

function TeamView({ team, onAnswer, onRestart, onStop, onContinue, locale = "en-US", className }: AgentTeamProps) {
  const { job, state, helpers, startedAt, endedAt } = team;
  const root = useRef<HTMLElement>(null);
  // A question opens by itself, unless people chose another helper. null means they closed it.
  const [chosen, setChosen] = useState<string | null>();
  const asking = helpers.find((helper) => helper.state === "asking" && helper.ask);
  const [lastAsk, setLastAsk] = useState(asking?.ask?.id);
  if (asking?.ask?.id !== lastAsk) {
    setLastAsk(asking?.ask?.id);
    if (chosen === null) setChosen(undefined);
  }
  const openId = chosen === undefined ? asking?.id : chosen;
  const status = leadOf(team, locale);
  const lead = team.lead ?? { name: "Lead agent" };

  const focusHelper = (id: string) => root.current?.querySelector<HTMLElement>(`[data-helper="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
  const focusLead = () => root.current?.querySelector<HTMLElement>("[data-slot=agent-status]")?.focus({ preventScroll: true });

  const pending = useRef(new Set<string>());
  /** What did not work. It shows as long as people can still do it. */
  const [problem, setProblem] = useState<{ text: string; isOpen: (team: AgentTeamData) => boolean }>();
  async function call(send: () => Promise<unknown>, text: string, isOpen: (team: AgentTeamData) => boolean) {
    // The second click of a double click.
    if (pending.current.has(text)) return;
    pending.current.add(text);
    setProblem(undefined);
    try {
      await send();
    } catch {
      setProblem({ text, isOpen });
    }
    pending.current.delete(text);
  }

  async function answer(id: string, answer: AgentAnswer) {
    await onAnswer(id, answer);
    // The question goes away, so the focus moves to the helper that asked.
    const hadFocus = document.activeElement === document.body || document.activeElement?.closest("[data-panel]");
    flushSync(() => setChosen(undefined));
    if (hadFocus) focusHelper(id);
  }

  return (
    <section
      ref={root}
      data-slot="agent-team"
      data-state={state}
      aria-label={job}
      className={cn("@container w-full max-w-3xl rounded-xl border border-transparent bg-card text-sm text-card-foreground shadow-(--shadow-box)", className)}
    >
      <header className="flex items-start justify-between gap-4 border-b p-4 @lg:px-5 @lg:py-4">
        <div className="min-w-0">
          <h2 className="text-base/6 font-semibold text-pretty wrap-anywhere">{job}</h2>
          <p role="alert" className="mt-1 text-destructive empty:hidden">
            {problem?.isOpen(team) && problem.text}
          </p>
        </div>
        {state === "running" && onStop && (
          <Button
            variant="secondary"
            size="sm"
            className="pointer-coarse:h-10"
            onClick={() => {
              focusLead();
              call(onStop, "It was not stopped. Try again.", ({ state }) => state === "running");
            }}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-3">
              <rect x="4" y="4" width="16" height="16" rx="3" />
            </svg>
            Stop
          </Button>
        )}
        {state === "stopped" && onContinue && (
          <Button
            size="sm"
            className="pointer-coarse:h-10"
            onClick={() => {
              focusLead();
              call(onContinue, "It did not go on. Try again.", ({ state }) => state === "stopped");
            }}
          >
            Go on
          </Button>
        )}
      </header>

      <div className="p-4 @lg:p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <TeamLogo name={lead.name} icon={lead.icon} className="size-8" />
          <p className="font-semibold">
            {lead.name} {team.lead && <span className="ms-1 font-normal text-muted-foreground">Lead</span>}
          </p>
          <AgentStatus
            state={status.state}
            label={status.label}
            aria-label="Lead agent"
            startedAt={startedAt}
            endedAt={state === "running" ? undefined : endedAt}
            locale={locale}
            className="ms-auto h-8 @max-lg:ms-11 @max-lg:w-full [&_[data-part=content]]:px-0 [&_[data-part=shape]]:hidden"
          />
        </div>

        {/* The line goes from the lead to the result, and each helper hangs on it. */}
        <ol aria-label="Helpers" className="ms-4 space-y-2.5 border-s py-4 ps-4 @lg:ps-7">
          {helpers.length === 0 && <li className="text-muted-foreground">The lead reads the job and decides who does what.</li>}
          {stagesOf(helpers)
            .flat()
            .map((helper) => (
              <TeamCard
                key={helper.id}
                helper={helper}
                waitsFor={nameList(helpers.filter(({ id, state }) => helper.needs?.includes(id) && state !== "done").map(({ name }) => name), locale)}
                open={openId === helper.id}
                onOpenChange={(open) => setChosen(open ? helper.id : null)}
                onAnswer={(value) => answer(helper.id, value)}
                onRestart={
                  onRestart && state === "running"
                    ? () => {
                        focusHelper(helper.id);
                        call(() => onRestart(helper.id), `${helper.name} did not start again. Try again.`, ({ helpers }) => helpers.some(({ id, state }) => id === helper.id && state === "failed"));
                      }
                    : undefined
                }
                locale={locale}
              />
            ))}
        </ol>

        {helpers.length > 0 && <TeamSheet team={team} />}
      </div>
    </section>
  );
}
