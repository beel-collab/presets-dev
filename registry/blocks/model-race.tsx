"use client";

import { type ReactNode, useEffect, useEffectEvent, useRef, useState } from "react";
import { formatDuration, useNow } from "@/components/presets/agent-state";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Markdown } from "@/components/presets/markdown";
import { PromptInput } from "@/components/presets/prompt-input";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { cn } from "@/lib/utils";

export interface RaceModel {
  id: string;
  name: string;
  icon?: ReactNode;
  /** One short fact, such as "For quick questions". */
  detail?: string;
}

/** Gives the answer of one model, piece by piece. Throw an error when it fails. */
export type RaceAnswer = (request: { question: string; model: string; signal: AbortSignal }) => AsyncIterable<string>;

export interface ModelRaceProps {
  /** Two to four models. */
  models: RaceModel[];
  answer: RaceAnswer;
  /** A question that runs at once, when the block comes into view. */
  defaultQuestion?: string;
  /** Called when people choose the answer they like best. */
  onPick?: (pick: { question: string; model: string }) => void;
  locale?: string;
  className?: string;
}

interface Lane {
  text: string;
  state: "waiting" | "writing" | "done" | "failed" | "stopped";
  /** Milliseconds after the start. */
  first?: number;
  end?: number;
}

const curve = "ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";
const order = ["First", "Second", "Third", "Fourth"];

/** Several models get the same question at the same moment. People see who starts first, who is done first, and pick the best answer. */
export function ModelRace({ models, answer, defaultQuestion, onPick, locale = "en-US", className }: ModelRaceProps) {
  const root = useRef<HTMLElement>(null);
  const [question, setQuestion] = useState(defaultQuestion);
  const [startedAt, setStartedAt] = useState<number>();
  const [lanes, setLanes] = useState<Record<string, Lane>>({});
  const [pick, setPick] = useState<string>();
  const running = useRef<AbortController>(undefined);
  useEffect(() => () => running.current?.abort(), []);

  const laneOf = (id: string): Lane => lanes[id] ?? { text: "", state: "waiting" };
  const isBusy = startedAt !== undefined && models.some(({ id }) => ["waiting", "writing"].includes(laneOf(id).state));
  const now = useNow(isBusy, 200, startedAt);
  // How fast each one was only counts when it finished.
  const ranking = models.filter(({ id }) => laneOf(id).state === "done").sort((a, b) => laneOf(a.id).end! - laneOf(b.id).end!);

  function start(text: string, begin: number) {
    running.current?.abort();
    const stopper = new AbortController();
    running.current = stopper;
    setQuestion(text);
    setStartedAt(begin);
    setPick(undefined);
    setLanes({});
    for (const { id } of models) void run(id, text, begin, stopper.signal);
  }

  async function run(id: string, text: string, begin: number, signal: AbortSignal) {
    const change = (to: (lane: Lane) => Lane) => !signal.aborted && setLanes((all) => ({ ...all, [id]: to(all[id] ?? { text: "", state: "waiting" }) }));
    try {
      for await (const piece of answer({ question: text, model: id, signal })) {
        const time = Date.now() - begin;
        change((lane) => ({ ...lane, state: "writing", first: lane.first ?? time, text: lane.text + piece }));
      }
      const time = Date.now() - begin;
      change((lane) => ({ ...lane, state: "done", end: time }));
    } catch {
      const time = Date.now() - begin;
      change((lane) => ({ ...lane, state: "failed", end: time }));
    }
  }

  function stop() {
    running.current?.abort();
    const time = Date.now() - (startedAt ?? 0);
    setLanes(Object.fromEntries(models.map(({ id }) => [id, ["waiting", "writing"].includes(laneOf(id).state) ? { ...laneOf(id), state: "stopped" as const, end: time } : laneOf(id)])));
  }

  // The first race waits until people can see it.
  const startFirst = useEffectEvent((text: string) => start(text, Date.now()));
  useEffect(() => {
    if (!defaultQuestion || !root.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      startFirst(defaultQuestion);
    }, { threshold: 0.3 });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [defaultQuestion]);

  // All lines share one scale. It grows with the slowest one that still runs.
  const passed = Math.max(1000, ...models.map(({ id }) => laneOf(id).end ?? (startedAt && now ? now - startedAt : 0)));

  return (
    <section ref={root} data-slot="model-race" aria-label="Race between models" className={cn("@container w-full text-sm text-foreground", className)}>
      {question && (
        <>
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
            <h2 className="min-w-0 flex-1 basis-64 text-lg font-semibold tracking-tight text-balance wrap-anywhere">{question}</h2>
            {isBusy ? (
              <Button size="sm" variant="secondary" onClick={stop}>
                Stop all
              </Button>
            ) : (
              <Button size="sm" variant="secondary" onClick={() => start(question, Date.now())}>
                Run again
              </Button>
            )}
          </div>

          <div className={cn("mt-5 grid gap-3", models.length === 3 ? "@3xl:grid-cols-3" : "@2xl:grid-cols-2", models.length > 3 && "@5xl:grid-cols-4")}>
            {models.map((model) => {
              const lane = laneOf(model.id);
              const { state, first, end, text } = lane;
              const place = ranking.indexOf(model);
              const time = end ?? (startedAt && now ? Math.max(now - startedAt, 0) : 0);
              const share = (value: number) => `${Math.min(value / passed, 1) * 100}%`;
              const isPicked = pick === model.id;
              return (
                <article
                  key={model.id}
                  aria-label={model.name}
                  aria-busy={state === "waiting" || state === "writing" || undefined}
                  className={cn("flex min-w-0 flex-col rounded-xl border border-transparent bg-card shadow-(--shadow-box) transition-[border-color,box-shadow] duration-200", curve, isPicked && "border-foreground ring-3 ring-foreground/10")}
                >
                  <header className="flex items-center gap-2.5 px-4 pt-3.5">
                    {model.icon && (
                      <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-md bg-muted [&_svg]:size-4">
                        {model.icon}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-semibold">{model.name}</h3>
                      {model.detail && <p className="truncate text-xs text-muted-foreground">{model.detail}</p>}
                    </div>
                    {place >= 0 && (
                      <Badge variant={place === 0 ? "green" : "secondary"} className={cn("transition-[opacity,scale] duration-300 starting:scale-75 starting:opacity-0", curve)}>
                        {order[place]}
                      </Badge>
                    )}
                  </header>

                  {/* The pale part is the wait for the first word. The strong part is the writing. */}
                  <div className="px-4 pt-3.5">
                    <div aria-hidden="true" className="relative h-1.5 overflow-hidden rounded-full bg-secondary">
                      <span className="absolute inset-y-0 left-0 rounded-full bg-chart-1/30" style={{ width: share(first ?? time) }} />
                      {first !== undefined && <span className={cn("absolute inset-y-0 rounded-full", state === "failed" ? "bg-destructive" : "bg-chart-1")} style={{ left: share(first), width: share(time - first) }} />}
                    </div>
                    <dl className="mt-2 flex justify-between gap-3 text-xs text-muted-foreground tabular-nums">
                      <div className="flex gap-1.5">
                        <dt>First word</dt>
                        <dd className="text-foreground">{first === undefined ? "-" : formatDuration(first, locale)}</dd>
                      </div>
                      <div className="flex gap-1.5">
                        <dt>Total</dt>
                        <dd className="text-foreground">{end === undefined ? "-" : formatDuration(end, locale)}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="flex-1 px-4 pt-3 pb-4 [&_p]:text-pretty">
                    {text ? <Markdown text={text} streaming={state === "writing"} /> : state === "waiting" && startedAt ? <TextShimmer>Thinking</TextShimmer> : null}
                    {state === "failed" && <p className="mt-1 text-destructive">This answer did not arrive.</p>}
                    {state === "stopped" && <p className="mt-1 text-muted-foreground">Stopped</p>}
                  </div>

                  <div className="px-4 pb-4">
                    <Button
                      size="sm"
                      variant={isPicked ? "default" : "outline"}
                      className="w-full"
                      aria-pressed={isPicked}
                      disabled={state !== "done"}
                      focusableWhenDisabled
                      onClick={() => {
                        setPick(model.id);
                        if (!isPicked) onPick?.({ question, model: model.id });
                      }}
                    >
                      {isPicked ? "Your pick" : "Best answer"}
                      <span className="sr-only">: {model.name}</span>
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
      <PromptInput className="mt-5" label="Question" placeholder={question ? "Ask the next question" : "Ask something, and all of them answer"} busy={isBusy} onStop={stop} onSend={({ text }) => start(text, Date.now())} />
      <span role="status" className="sr-only">
        {startedAt && !isBusy && ranking.length > 0 ? `All are over. ${ranking.map(({ name }, index) => `${order[index]}: ${name}`).join(". ")}` : ""}
      </span>
    </section>
  );
}
