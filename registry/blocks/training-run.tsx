"use client";

import { type ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { type AgentState, StateIcon } from "@/components/presets/agent-state";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { InfoTip } from "@/components/presets/info-tip";
import { TrainingChart } from "@/components/presets/training-run-chart";
import { findBestSave, judge, type TrainingPoint } from "@/components/presets/training-run-judge";
import { cn } from "@/lib/utils";

export type { TrainingPoint } from "@/components/presets/training-run-judge";

export interface TrainingRunData {
  name: string;
  /** What it learns, from what and on top of which model. */
  about?: string;
  state: "waiting" | "running" | "done" | "stopped" | "failed";
  /** What was measured so far, in order. */
  points: TrainingPoint[];
  /** How many steps are planned. */
  steps: number;
  /** The steps at which a version was saved. */
  saves?: number[];
  /** How long it has been training, in seconds. */
  seconds?: number;
  /** What it cost so far. */
  cost?: number;
  /** Why it failed or waits, and what helps, in words for people. */
  problem?: string;
}

export interface TrainingRunProps {
  /** The run as your server knows it now. */
  run: TrainingRunData;
  /** Stops it. Like the two below, its button is only there when you pass it. Throw an error when it did not work. */
  onStop?: () => Promise<unknown>;
  /** Goes on from the last saved version, after it stopped or failed. */
  onContinue?: (step: number) => Promise<unknown>;
  /** Starts to use the version that was saved at this step. */
  onUse?: (step: number) => Promise<unknown>;
  currency?: string;
  locale?: string;
  className?: string;
}

const states: Record<TrainingRunData["state"], { icon: AgentState; text: string }> = {
  waiting: { icon: "waiting", text: "Waiting to start" },
  running: { icon: "running", text: "Training" },
  done: { icon: "done", text: "Done" },
  stopped: { icon: "skipped", text: "Stopped" },
  failed: { icon: "failed", text: "Failed" },
};

/** A model that is being trained: whether it still gets better, what it costs, and which version to keep. */
export function TrainingRun({ run, onStop, onContinue, onUse, currency = "USD", locale = "en-US", className }: TrainingRunProps) {
  const { name, about, state, points, steps, saves = [], seconds, cost, problem } = run;
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState<string>();
  const [error, setError] = useState("");
  const [inUse, setInUse] = useState<number>();
  const box = useRef<HTMLDivElement>(null);

  const step = points.at(-1)?.step ?? 0;
  const share = steps > 0 ? Math.min(step / steps, 1) : 0;
  const { verdict, best } = judge(points);
  const bestSave = findBestSave(points, saves);
  const lastSave = saves.length ? Math.max(...saves) : undefined;
  const count = new Intl.NumberFormat(locale).format;
  const money = (value: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: value >= 100 ? 0 : 2 }).format(value);
  const running = state === "running";
  // Too early, a guess would jump around.
  const canGuess = running && share >= 0.05;

  async function call(what: string, send: () => Promise<unknown>, failed: string) {
    if (busy) return;
    setBusy(what);
    setError("");
    try {
      await send();
      // The button that was pressed goes away, so the focus goes to what happens now.
      flushSync(() => setAsking(false));
      if (!document.activeElement?.closest("button")) box.current?.querySelector<HTMLElement>("[data-state]")?.focus();
      setBusy(undefined);
      return true;
    } catch {
      setError(failed);
    }
    setBusy(undefined);
  }

  const heads: Record<string, { tint: string; title: string; text: string }> = {
    waiting: { tint: "bg-muted", title: "It has not started yet", text: problem ?? "It starts by itself when a machine is free. You pay nothing until then." },
    failed: { tint: "bg-red-soft text-red-ink", title: `It broke at step ${count(step)}`, text: problem ?? "Something went wrong. Versions that were saved are still there." },
    early: { tint: "bg-muted", title: "Too early to say", text: "After a few more checks you see here whether it helps." },
    better: { tint: "bg-green-soft text-green-ink", title: running ? "It still gets better" : "It got better until the end", text: running ? "Let it go on. The mistakes on new examples still go down." : "More steps could help even more." },
    flat: { tint: "bg-yellow-soft text-yellow-ink", title: running ? "It hardly gets better" : "It hardly got better at the end", text: running ? "The last checks were nearly the same. You could stop here and save money." : "Fewer steps would have been enough." },
    worse: { tint: "bg-yellow-soft text-yellow-ink", title: running ? `It has not got better since step ${count(best ?? 0)}` : `It got no better after step ${count(best ?? 0)}`, text: running ? "It now learns its examples by heart, and does worse on new ones. You can stop it." : "After that it learned its examples by heart. Use the best version, not the last one." },
    broken: { tint: "bg-red-soft text-red-ink", title: "The mistakes shoot up", text: "This hardly ever gets better by itself. Stop it, and start again with a smaller learning rate." },
  };
  const head = heads[state === "waiting" || state === "failed" ? state : verdict];

  return (
    <Card ref={box} data-slot="training-run" className={cn("@container w-full max-w-4xl gap-0 overflow-clip p-0 text-sm", className)}>
      <header className="flex flex-wrap items-start gap-x-4 gap-y-3 p-4 @2xl:p-5">
        <div className="me-auto min-w-0">
          <h2 className="text-lg leading-6 font-semibold wrap-anywhere">{name}</h2>
          {about && <p className="mt-1 text-pretty text-muted-foreground">{about}</p>}
        </div>
        <p data-state={state} tabIndex={-1} className="flex h-8 items-center gap-2 rounded-sm font-medium outline-ring focus-visible:outline-2 focus-visible:outline-offset-4">
          <StateIcon state={states[state].icon} />
          {states[state].text}
        </p>
        {(running || state === "waiting") && onStop && !asking && (
          <Button variant="secondary" size="sm" onClick={() => setAsking(true)}>
            {running ? "Stop" : "Cancel"}
          </Button>
        )}
      </header>

      {asking && (running || state === "waiting") && onStop && (
        <div role="group" aria-label="Stop the training?" className="mx-4 mb-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg bg-muted p-4 @2xl:mx-5 @2xl:mb-5">
          <p className="min-w-52 flex-1 text-pretty">
            <span className="font-medium">{running ? "Stop the training?" : "Take it out of the line?"}</span>{" "}
            {!running ? "It will not start." : bestSave === undefined ? "No version is saved yet, so nothing is left of it." : `The best version, from step ${count(bestSave)}, stays. Steps after ${count(lastSave ?? 0)} are lost.`}
          </p>
          <div className="flex gap-2">
            <Button autoFocus variant="secondary" size="sm" className="bg-card" disabled={busy === "stop"} onClick={() => setAsking(false)}>
              Go on
            </Button>
            <Button size="sm" loading={busy === "stop"} onClick={() => call("stop", onStop, "It was not stopped. Try again.")}>
              {running ? "Stop it" : "Take it out"}
            </Button>
          </div>
        </div>
      )}
      <p role="alert" className="px-4 pb-4 text-destructive empty:hidden @2xl:px-5">
        {error}
      </p>

      <div className="px-4 @2xl:px-5">
        <div className={cn("flex flex-wrap items-center gap-x-6 gap-y-3 rounded-lg px-4 py-3.5 transition-colors duration-300 motion-reduce:transition-none @2xl:px-4 @2xl:py-4", head.tint)}>
          <div role="status" className="min-w-52 flex-1">
            <p className="text-lg leading-6 font-semibold text-balance">{head.title}</p>
            <p className="mt-1 text-pretty wrap-anywhere">{head.text}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(state === "failed" || state === "stopped") && onContinue && lastSave !== undefined && (
              <Button size="sm" loading={busy === "continue"} variant={state === "failed" ? "default" : "outline"} className={state === "failed" ? undefined : "border-current/30 hover:not-data-disabled:bg-transparent hover:not-data-disabled:text-current"} onClick={() => call("continue", () => onContinue(lastSave), "It did not go on. Try again.")}>
                Go on from step {count(lastSave)}
              </Button>
            )}
            {(state === "done" || state === "stopped") && onUse && bestSave !== undefined && (
              <Button
                size="sm"
                loading={busy === "use"}
                disabled={inUse === bestSave}
                focusableWhenDisabled
                onClick={async () => {
                  if (await call("use", () => onUse(bestSave), "This version is not in use yet. Try again.")) setInUse(bestSave);
                }}
              >
                {inUse === bestSave ? "In use now" : "Use the best version"}
              </Button>
            )}
          </div>
        </div>
      </div>

      {points.length > 0 && (
        <section aria-label={`Mistakes of ${name}`} className="px-4 pt-5 @2xl:px-5">
          <h3 className="mb-2 flex items-center gap-1.5 text-base font-semibold">
            Mistakes
            <InfoTip label="Mistakes">How far off its answers are, also called loss. Lower is better. It counts most on examples it has not seen.</InfoTip>
          </h3>
          <TrainingChart points={points} steps={Math.max(steps, step)} saves={saves} bestSave={bestSave} brokeAt={state === "failed" ? step : undefined} locale={locale} />
        </section>
      )}

      <dl className={cn("grid grid-cols-2 gap-x-6 gap-y-4 border-t p-4 tabular-nums @2xl:p-5 @3xl:grid-cols-4", points.length === 0 && "mt-4 @2xl:mt-6")}>
        <Fact name="Steps" value={count(step)} note={`of ${count(steps)}`}>
          <span aria-hidden="true" className="mt-2 block h-1.5 overflow-hidden rounded-full bg-secondary">
            <span className="block h-full origin-left rounded-full bg-foreground transition-[scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none rtl:origin-right" style={{ scale: `${share} 1` }} />
          </span>
        </Fact>
        {seconds !== undefined && <Fact name="Time" value={writeSpan(seconds, locale)} note={canGuess ? `about ${writeSpan((seconds / share) * (1 - share), locale)} left` : undefined} />}
        {cost !== undefined && <Fact name="Cost" value={money(cost)} note={canGuess ? `about ${money(cost / share)} at the end` : state === "waiting" ? undefined : "in all"} />}
        <Fact name="Saved versions" value={count(saves.length)} note={bestSave === undefined ? "none yet" : `best at step ${count(bestSave)}`} />
      </dl>
    </Card>
  );
}

function Fact({ name, value, note, children }: { name: string; value: string; note?: string; children?: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-muted-foreground">{name}</dt>
      <dd className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5">
        <span className="text-lg leading-7 font-semibold">{value}</span>
        {note && <span className={cn("text-xs text-balance text-muted-foreground", !children && "basis-full")}>{note}</span>}
      </dd>
      {children}
    </div>
  );
}

/** 45 sec, 12 min or 1 hr 40 min. */
function writeSpan(seconds: number, locale: string) {
  const write = (value: number, unit: string) => new Intl.NumberFormat(locale, { style: "unit", unit }).format(value);
  if (seconds < 59.5) return write(Math.round(seconds), "second");
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return write(minutes, "minute");
  return [write(Math.floor(minutes / 60), "hour"), minutes % 60 && write(minutes % 60, "minute")].filter(Boolean).join(" ");
}
