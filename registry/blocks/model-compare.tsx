"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/presets/badge";
import { Button, type ButtonProps } from "@/components/presets/button";
import { Markdown } from "@/components/presets/markdown";
import { type ComparedModel, type ComparedRound, ModelScore, type Pick } from "@/components/presets/model-compare-score";
import { PromptInput } from "@/components/presets/prompt-input";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { cn } from "@/lib/utils";

/** Gives one of the two answers, piece by piece. Throw an error when it fails. */
export type AnswerQuestion = (request: { question: string; side: "a" | "b"; signal: AbortSignal }) => AsyncIterable<string>;

/** Saves what people picked, and only then tells who wrote what. */
export type RevealModels = (round: { question: string; pick: Pick }) => Promise<[ComparedModel, ComparedModel]>;

export interface ModelCompareProps {
  /** Questions people can ask with one press. */
  questions?: string[];
  /** A question that has both answers from the start. Without it, the page starts with a text field. */
  defaultRound?: { question: string; texts: [string, string] };
  answer: AnswerQuestion;
  reveal: RevealModels;
  /** Questions people answered before. */
  history?: ComparedRound[];
  className?: string;
}

interface Round {
  question: string;
  texts: [string, string];
  /** Writing until both answers are there. */
  state: "writing" | "ready" | "failed";
  pick?: Pick;
  models?: [ComparedModel, ComparedModel];
}

const sides = ["a", "b"] as const;
const tones = { a: "bg-blue-soft text-blue-ink", b: "bg-purple-soft text-purple-ink" };
const words: Record<Pick, string> = { a: "You chose", b: "You chose", equal: "You found both equally good", neither: "You found neither good" };

/** Two answers to the same question, without names. When people have picked the better one, the names appear. */
export function ModelCompare({ questions = [], defaultRound, answer, reveal, history = [], className }: ModelCompareProps) {
  const root = useRef<HTMLElement>(null);
  const [round, setRound] = useState<Round | undefined>(defaultRound && { ...defaultRound, state: "ready" });
  const [done, setDone] = useState<ComparedRound[]>(history);
  const [asked, setAsked] = useState(defaultRound ? [defaultRound.question] : []);
  const [saving, setSaving] = useState<Pick>();
  const [notSaved, setNotSaved] = useState(false);
  /** The side whose button people point at. */
  const [pointed, setPointed] = useState<Pick>();
  const running = useRef<AbortController>(undefined);
  useEffect(() => () => running.current?.abort(), []);

  const change = (to: Partial<Round>) => setRound((now) => now && { ...now, ...to });

  async function ask(question: string) {
    running.current?.abort();
    const stopper = new AbortController();
    running.current = stopper;
    setAsked((all) => [...all, question]);
    setPointed(undefined);
    setNotSaved(false);
    setRound({ question, texts: ["", ""], state: "writing" });
    focusOn("[data-question]");
    try {
      const texts = sides.map((side) => answer({ question, side, signal: stopper.signal }));
      for await (const both of inStep(texts, stopper.signal)) change({ texts: both });
      change({ state: "ready" });
    } catch {
      if (!stopper.signal.aborted) change({ state: "failed" });
    }
  }

  function stop() {
    running.current?.abort();
    if (round?.texts.every(Boolean)) change({ state: "ready" });
    else setRound(undefined);
    focusOn(round?.texts.every(Boolean) ? "[data-question]" : "textarea");
  }

  async function choose(pick: Pick) {
    if (!round || round.state !== "ready" || round.pick || saving) return;
    setSaving(pick);
    setNotSaved(false);
    let models: Round["models"];
    try {
      models = await reveal({ question: round.question, pick });
    } catch {
      setNotSaved(true);
    }
    setSaving(undefined);
    if (!models) return;
    change({ pick, models });
    setDone((all) => [...all, { models, pick }]);
    focusOn("[data-result]");
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey || (event.target as Element).matches("input, textarea")) return;
    const pick = ({ a: "a", b: "b", e: "equal", n: "neither" } as const)[event.key.toLowerCase()];
    if (!pick || round?.state !== "ready" || round.pick) return;
    event.preventDefault();
    choose(pick);
  }

  /** What people pressed is gone, so the focus moves to what came instead. */
  function focusOn(selector: string) {
    requestAnimationFrame(() => requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true })));
  }

  const { state, pick, models } = round ?? {};
  const next = questions.find((question) => !asked.includes(question));
  const pickProps = { saving, onPick: choose, onPoint: setPointed };

  return (
    <section ref={root} data-slot="model-compare" aria-label="Compare two answers" onKeyDown={handleKeyDown} className={cn("@container w-full text-foreground", className)}>
      {round && (
        <>
          <h2 data-question tabIndex={-1} className="mx-auto max-w-2xl text-center text-xl font-semibold tracking-tight text-balance wrap-anywhere outline-none @2xl:text-2xl">
            {round.question}
          </h2>
          {/* On small screens the answers stand under each other, so nobody picks without reading both. */}
          <div
            role="group"
            aria-label="Answers"
            // Focusable, so the keys to pick work.
            tabIndex={0}
            className="mt-6 grid gap-3 rounded-xl outline-ring focus-visible:outline-2 focus-visible:outline-offset-4 @2xl:grid-cols-2 @2xl:gap-4"
          >
            {sides.map((side, index) => {
              const model = models?.[index];
              const text = round.texts[index];
              const isBetter = pick === side;
              return (
                <article
                  key={side}
                  data-side={side}
                  aria-label={model ? model.name : `Answer ${side.toUpperCase()}`}
                  aria-busy={state === "writing" || undefined}
                  className={cn(
                    "flex min-w-0 flex-col rounded-xl border border-transparent bg-card shadow-(--shadow-box) transition-[border-color,box-shadow] duration-200 motion-reduce:transition-none",
                    !pick && (pointed === side || pointed === "equal") && "border-foreground/55",
                    isBetter && "border-success ring-3 ring-green-soft",
                  )}
                >
                  <header className="flex h-14 items-center gap-3 px-4 text-sm">
                    <span aria-hidden="true" className={cn("grid size-7 shrink-0 place-items-center rounded-sm text-sm font-semibold", tones[side])}>
                      {side.toUpperCase()}
                    </span>
                    <span className="relative min-w-0 flex-1 overflow-clip">
                      {model ? (
                        <span key="name" className="flex items-baseline gap-2 transition-[opacity,translate] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:translate-y-4 starting:opacity-0">
                          <span className="max-w-[calc(100%-3.5rem)] shrink-0 truncate font-semibold">{model.name}</span>
                          <span className="min-w-0 truncate text-xs text-muted-foreground">{model.detail}</span>
                        </span>
                      ) : (
                        <span className="font-semibold">Answer {side.toUpperCase()}</span>
                      )}
                    </span>
                    {isBetter && (
                      <Badge variant="green" className="transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:scale-75 starting:opacity-0">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                        Your pick
                      </Badge>
                    )}
                  </header>
                  <div className={cn("px-4 pt-1 pb-4 transition-colors [&_p]:text-pretty duration-300 motion-reduce:transition-none", pick && !isBetter && pick !== "equal" && "text-muted-foreground")}>
                    {text ? <Markdown text={text} streaming={state === "writing"} /> : state === "writing" ? <TextShimmer className="text-sm leading-[1.7]">Thinking</TextShimmer> : <p className="text-sm text-muted-foreground">Nothing arrived</p>}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {round && !pick && (
        <div className="sticky bottom-0 z-1 -mx-4 mt-4 bg-background px-4 pt-2 @2xl:mx-0 @2xl:px-0 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {notSaved && (
            <p role="alert" className="mb-2 text-center text-sm text-destructive">
              Your pick was not saved. Try again.
            </p>
          )}
          {state === "ready" ? (
            <div role="group" aria-label="Which answer is better?" className="grid grid-cols-2 gap-2 @2xl:gap-x-4">
              <PickButton value="a" shortcut="A" {...pickProps}>
                A is better
              </PickButton>
              <PickButton value="b" shortcut="B" {...pickProps}>
                B is better
              </PickButton>
              <PickButton value="equal" shortcut="E" variant="secondary" {...pickProps}>
                Equal
              </PickButton>
              <PickButton value="neither" shortcut="N" variant="secondary" {...pickProps}>
                Neither
              </PickButton>
            </div>
          ) : (
            <div className="flex min-h-10 items-center justify-center gap-3 text-sm">
              {state === "failed" ? (
                <>
                  <p role="alert">One of the answers did not arrive.</p>
                  <Button size="sm" onClick={() => ask(round.question)}>
                    Try again
                  </Button>
                </>
              ) : (
                <>
                  {/* The faster one waits for the other, because the speed would tell who it is. */}
                  <TextShimmer>Both are writing</TextShimmer>
                  <Button size="sm" variant="secondary" onClick={stop}>
                    Stop
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {pick && models && (
        <div data-result tabIndex={-1} className="mx-auto mt-6 grid max-w-2xl gap-6 outline-none motion-safe:transition-opacity motion-safe:duration-300 motion-safe:starting:opacity-0">
          <p role="status" className="sr-only">
            {words[pick]}
            {pick === "a" || pick === "b" ? ` ${models[pick === "a" ? 0 : 1].name}` : ""}. A was {models[0].name}, B was {models[1].name}.
          </p>
          <ModelScore rounds={done} now={models.map(({ name }) => name)} />
        </div>
      )}

      {(!round || pick) && (
        <div className="mx-auto mt-6 grid max-w-2xl gap-2">
          {!round && <h2 className="mb-3 text-center text-xl font-semibold tracking-tight text-balance @2xl:text-2xl">Which answer is better?</h2>}
          <PromptInput label="Question" placeholder={round ? "Ask the next question" : "Ask something, and two models answer"} onSend={({ text }) => void ask(text)} />
          {next && (
            <Button variant="secondary" size="sm" className="h-auto pointer-coarse:min-h-9 min-h-8 justify-self-start rounded-full px-4 py-1.5 text-start font-normal whitespace-normal" onClick={() => ask(next)}>
              {next}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}

interface PickButtonProps extends Omit<ButtonProps, "value"> {
  value: Pick;
  shortcut: string;
  saving?: Pick;
  onPick: (pick: Pick) => void;
  /** People point at it, or it has the focus. */
  onPoint: (pick: Pick | undefined) => void;
}

function PickButton({ value, shortcut, saving, onPick, onPoint, className, children, ...props }: PickButtonProps) {
  return (
    <Button
      size="lg"
      aria-keyshortcuts={shortcut}
      loading={saving === value}
      onClick={() => onPick(value)}
      onPointerEnter={() => onPoint(value)}
      onPointerLeave={() => onPoint(undefined)}
      onFocus={() => onPoint(value)}
      onBlur={() => onPoint(undefined)}
      className={cn("text-sm", className)}
      {...props}
    >
      {children}
      <kbd aria-hidden="true" className="grid size-5 place-items-center rounded-[5px] border border-current/45 font-sans text-xs font-medium opacity-80 [@media(hover:none)]:hidden">
        {shortcut}
      </kbd>
    </Button>
  );
}

/** Lets both answers grow at the same pace, so the faster one does not give itself away. */
async function* inStep(answers: AsyncIterable<string>[], signal: AbortSignal): AsyncGenerator<[string, string]> {
  const texts = answers.map(() => ({ text: "", over: false }));
  let error: { reason: unknown } | undefined;
  answers.forEach(async (answer, index) => {
    try {
      for await (const part of answer) texts[index].text += part;
      texts[index].over = true;
    } catch (reason) {
      error = { reason };
    }
  });
  for (let shown = 0; ; ) {
    await new Promise((resolve) => setTimeout(resolve, 30));
    if (signal.aborted) throw signal.reason;
    if (error) throw error.reason;
    const arrived = Math.min(...texts.map(({ text, over }) => (over ? Infinity : text.length)));
    const longest = Math.max(...texts.map(({ text }) => text.length));
    const ready = Math.min(arrived, longest);
    // Long answers go faster, so nobody waits for text that is already here.
    const until = Math.min(shown + Math.max(8, Math.ceil((ready - shown) / 25)), ready);
    if (until > shown) {
      shown = until;
      yield [texts[0].text.slice(0, shown), texts[1].text.slice(0, shown)];
    }
    if (arrived === Infinity && shown >= longest) return;
  }
}
