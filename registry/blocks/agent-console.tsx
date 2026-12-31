"use client";

import { type FormEvent, type ReactNode, useState } from "react";
import { type AgentState, Elapsed, StateIcon } from "@/components/presets/agent-state";
import { Button } from "@/components/presets/button";
import { Input } from "@/components/presets/input";
import { ToolCall, type ToolCallData } from "@/components/presets/tool-call";
import { useStayAtEnd } from "@/components/presets/use-stay-at-end";
import { cn } from "@/lib/utils";

export type ConsoleEntry =
  /** Something the agent did with a tool. `tool` is the name the overview counts, such as "Terminal". */
  | (ToolCallData & { kind: "tool"; tool: string })
  /** What the agent says about its work, in a sentence or two. */
  | { kind: "agent"; id: string; text: string }
  /** What a person told it while it worked. It is new until the agent has read it. */
  | { kind: "person"; id: string; text: string; name?: string; isNew?: boolean };

export type ConsoleState = "running" | "paused" | "done" | "failed" | "stopped";

export interface AgentConsoleData {
  id: string;
  /** What it works on, in the words of the person. */
  task: string;
  agent: { name: string; icon?: ReactNode; place?: string };
  state: ConsoleState;
  startedAt?: number;
  endedAt?: number;
  /** Everything that happened so far, the oldest first. */
  entries: ConsoleEntry[];
  /** What it has cost so far, and what it may cost. Without a limit there is no bar. */
  cost?: { spent: number; limit?: number };
  /** How much it has read and written. */
  tokens?: { read: number; written: number };
}

export interface AgentConsoleProps {
  session: AgentConsoleData;
  /** Each button is only there when you pass it. Throw an error when it did not work. */
  onPause?: () => Promise<unknown>;
  onContinue?: () => Promise<unknown>;
  onStop?: () => Promise<unknown>;
  /** Tells the agent something while it works. Add the text to the entries. */
  onTell?: (text: string) => Promise<unknown>;
  /** Three letters, such as "USD". */
  currency?: string;
  locale?: string;
  className?: string;
}

const states: Record<ConsoleState, { name: string; icon: AgentState }> = {
  running: { name: "Working", icon: "running" },
  paused: { name: "Paused", icon: "asking" },
  done: { name: "Done", icon: "done" },
  failed: { name: "Failed", icon: "failed" },
  stopped: { name: "Stopped", icon: "skipped" },
};

/** One agent at work, live: what it does, what it uses and costs, and the ways to step in. */
export function AgentConsole({ session, onPause, onContinue, onStop, onTell, currency = "USD", locale = "en-US", className }: AgentConsoleProps) {
  const { task, agent, state, startedAt, endedAt, entries, cost, tokens } = session;
  const { scroller, content, away, toEnd } = useStayAtEnd();
  const [busy, setBusy] = useState<string>();
  const [problem, setProblem] = useState<string>();
  const [text, setText] = useState("");
  const isLive = state === "running" || state === "paused";

  async function call(name: string, send: () => Promise<unknown>, failed: string) {
    if (busy) return false;
    setBusy(name);
    setProblem(undefined);
    try {
      await send();
      return true;
    } catch {
      setProblem(failed);
      return false;
    } finally {
      setBusy(undefined);
    }
  }

  async function tell(event: FormEvent) {
    event.preventDefault();
    const clean = text.trim();
    if (!clean || !onTell) return;
    if (await call("tell", () => onTell(clean), "Your message did not arrive. Try again.")) {
      setText("");
      toEnd();
    }
  }

  const money = new Intl.NumberFormat(locale, { style: "currency", currency });
  const short = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });
  const part = cost?.limit ? Math.min(cost.spent / cost.limit, 1) : 0;
  const tools = Object.entries(Object.groupBy(entries.filter((entry) => entry.kind === "tool"), ({ tool }) => tool))
    .map(([name, calls = []]) => ({ name, count: calls.length, icon: calls[0]?.icon }))
    .sort((a, b) => b.count - a.count);

  return (
    <section data-slot="agent-console" aria-label={task} className={cn("@container w-full overflow-hidden rounded-xl bg-card text-sm text-card-foreground shadow-(--shadow-box)", className)}>
      <header className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b px-4 py-3">
        <div className="min-w-0 flex-1 basis-60">
          <h2 className="font-semibold text-pretty">{task}</h2>
          <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            {agent.icon && (
              <span aria-hidden="true" className="shrink-0 text-foreground [&_svg]:size-3.5">
                {agent.icon}
              </span>
            )}
            <span className="shrink-0">{agent.name}</span>
            {agent.place && <span className="ms-1.5 truncate">{agent.place}</span>}
          </p>
        </div>
        {isLive && (
          <div className="flex gap-2">
            {state === "running" && onPause && (
              <Button size="sm" variant="secondary" loading={busy === "pause"} onClick={() => call("pause", onPause, "It could not be paused. Try again.")}>
                Pause
              </Button>
            )}
            {state === "paused" && onContinue && (
              <Button size="sm" loading={busy === "continue"} onClick={() => call("continue", onContinue, "It could not go on. Try again.")}>
                Continue
              </Button>
            )}
            {onStop && (
              <Button size="sm" variant="destructive" loading={busy === "stop"} onClick={() => call("stop", onStop, "It could not be stopped. Try again.")}>
                Stop
              </Button>
            )}
          </div>
        )}
      </header>

      <div className="grid @3xl:grid-cols-[1fr_15rem]">
        <dl aria-label="Overview" className="grid content-start gap-x-6 gap-y-5 border-b px-4 py-4 @max-3xl:grid-cols-2 @3xl:order-1 @3xl:border-s @3xl:border-b-0">
          <Fact name="State">
            <span className="flex items-center gap-1.5">
              <StateIcon state={states[state].icon} />
              {states[state].name}
            </span>
          </Fact>
          <Fact name="Time">
            <Elapsed startedAt={startedAt} endedAt={endedAt} locale={locale} />
          </Fact>
          {cost && (
            <Fact name="Cost">
              <span className="tabular-nums">{money.format(cost.spent)}</span>
              {cost.limit !== undefined && (
                <>
                  <span className="font-normal text-muted-foreground tabular-nums"> of {money.format(cost.limit)}</span>
                  <span aria-hidden="true" className="mt-2 block h-1.5 overflow-hidden rounded-full bg-secondary">
                    <span
                      className={cn("block h-full origin-left rounded-full transition-[scale] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none rtl:origin-right", part >= 0.9 ? "bg-destructive" : "bg-chart-1")}
                      style={{ scale: `${part} 1` }}
                    />
                  </span>
                </>
              )}
            </Fact>
          )}
          {tokens && (
            <Fact name="Tokens">
              <span className="tabular-nums">{short.format(tokens.read)}</span> <span className="font-normal text-muted-foreground">read</span>
              <span className="ms-2.5 tabular-nums">{short.format(tokens.written)}</span> <span className="font-normal text-muted-foreground">written</span>
            </Fact>
          )}
          {tools.length > 0 && (
            <Fact name="Tools" className="@max-3xl:col-span-2">
              <ul className="grid gap-2 pt-0.5 font-normal @max-3xl:grid-cols-2 @max-3xl:gap-x-6">
                {tools.map(({ name, count, icon }) => (
                  <li key={name} className="flex min-w-0 items-center gap-2 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
                    {icon && (
                      <span aria-hidden="true" className="shrink-0 [&_svg]:size-4">
                        {icon}
                      </span>
                    )}
                    <span className="min-w-0 flex-1 truncate">{name}</span>
                    <span className="text-muted-foreground tabular-nums">{count}</span>
                  </li>
                ))}
              </ul>
            </Fact>
          )}
        </dl>

        <div className="relative flex min-w-0 flex-col">
          <div ref={scroller} role="log" aria-label="What happened" tabIndex={0} className="h-96 overflow-y-auto overscroll-contain px-4 py-3 outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2">
            <div ref={content} className="grid gap-1.5">
              {entries.length === 0 && <p className="py-2 text-muted-foreground">Nothing has happened yet</p>}
              {entries.map((entry) => (
                <div key={entry.id} className="min-w-0 transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:translate-y-2 starting:opacity-0">
                  <Entry entry={entry} locale={locale} />
                </div>
              ))}
            </div>
          </div>
          {away && (
            <Button size="sm" variant="secondary" className="absolute bottom-18 left-1/2 -translate-x-1/2 shadow-(--shadow-popup)" onClick={() => toEnd()}>
              Newest
            </Button>
          )}
          {onTell && isLive && (
            <form onSubmit={tell} className="mt-auto flex gap-2 border-t p-3">
              <Input value={text} onValueChange={setText} readOnly={busy === "tell"} aria-label={`Message to ${agent.name}`} placeholder={`Tell ${agent.name} something`} autoComplete="off" />
              <Button type="submit" variant="secondary" loading={busy === "tell"}>
                Send
              </Button>
            </form>
          )}
        </div>
      </div>
      {problem && (
        <p role="alert" className="border-t px-4 py-3 text-destructive">
          {problem}
        </p>
      )}
      <span role="status" className="sr-only">
        {states[state].name}
      </span>
    </section>
  );
}

function Fact({ name, className, children }: { name: string; className?: string; children: ReactNode }) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-xs text-muted-foreground">{name}</dt>
      <dd className="mt-1 min-h-5 font-medium">{children}</dd>
    </div>
  );
}

function Entry({ entry, locale }: { entry: ConsoleEntry; locale?: string }) {
  if (entry.kind === "agent") return <p className="max-w-prose py-1.5 leading-relaxed text-pretty">{entry.text}</p>;
  if (entry.kind === "person")
    return (
      <div className="my-1.5 ms-auto w-fit max-w-[85%] rounded-xl bg-secondary px-3.5 py-2 text-secondary-foreground">
        <p className="text-pretty wrap-anywhere">
          {entry.name && <span className="sr-only">{entry.name}: </span>}
          {entry.text}
        </p>
        {entry.isNew && <p className="text-xs text-muted-foreground">Not read yet</p>}
      </div>
    );
  const { kind: _, id: __, tool: ___, ...call } = entry;
  return <ToolCall {...call} locale={locale} />;
}
