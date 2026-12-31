"use client";

import { type ComponentProps, type FormEvent, useEffect, useId, useRef, useState } from "react";
import { DataResultView, type DataResult } from "@/components/presets/ask-your-data-result";
import { Button } from "@/components/presets/button";
import { CodeBlock } from "@/components/presets/code-block";
import { Input } from "@/components/presets/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Skeleton } from "@/components/presets/skeleton";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { cn } from "@/lib/utils";

/** One thing the AI had to decide, such as the time. People can decide it differently. */
export interface DataChoice {
  id: string;
  /** What it is about, such as "Time". */
  label: string;
  value: string;
  options: string[];
}

export interface DataAnswer {
  /** The answer in one or two sentences. */
  text: string;
  result: DataResult;
  /** How the question was understood. */
  choices?: DataChoice[];
  /** How it was worked out, step by step, in plain words. */
  steps?: string[];
  /** The query that ran, for people who want to check it. */
  query?: { code: string; lang: string };
  /** What people may want to ask next. */
  more?: string[];
}

export type AskData = (request: {
  question: string;
  /** What people changed, as { id of the choice: value }. */
  choices: Record<string, string>;
  /** The questions before this one, oldest first. */
  history: string[];
  signal: AbortSignal;
}) => Promise<DataAnswer>;

export interface AskYourDataProps extends Omit<ComponentProps<"div">, "children"> {
  /** Finds the answer. Throw an error when it did not work. */
  ask: AskData;
  /** What people ask about, such as "your two shops". It is part of the words in the box. */
  about: string;
  /** Questions to start from. */
  suggestions?: string[];
  /** Answers that are already there, oldest first. */
  defaultAnswers?: { question: string; answer: DataAnswer }[];
  locale?: string;
}

interface Turn {
  id: number;
  question: string;
  choices: Record<string, string>;
  /** Stays on the screen while a changed choice is worked out. */
  answer?: DataAnswer;
  /** The choices this answer was made with. */
  answered?: Record<string, string>;
  state: "working" | "done" | "failed" | "stopped";
}

/** Ends the work on a question. If there is an old answer, its choices are back too. */
const end = (turn: Turn): Turn => (turn.answer ? { ...turn, choices: turn.answered ?? {}, state: "done" } : { ...turn, state: "stopped" });

/** A question in plain words, answered with a sentence, a chart and how it was worked out. */
export function AskYourData({ ask, about, suggestions = [], defaultAnswers = [], locale = "en-US", className, ...props }: AskYourDataProps) {
  const [turns, setTurns] = useState<Turn[]>(() => defaultAnswers.map((turn, id) => ({ ...turn, id, choices: {}, state: "done" })));
  const [at, setAt] = useState(Math.max(defaultAnswers.length - 1, 0));
  const [text, setText] = useState("");
  const running = useRef<AbortController>(undefined);
  const nextId = useRef(defaultAnswers.length);
  const heading = useRef<HTMLHeadingElement>(null);
  const turn = turns[at];
  const working = turn?.state === "working";

  useEffect(() => () => running.current?.abort(), []);

  async function run(turn: Turn, history: string[]) {
    running.current?.abort();
    const stopper = new AbortController();
    running.current = stopper;
    const change = (to: Partial<Turn>) => setTurns((now) => now.map((old) => (old.id === turn.id ? { ...old, ...to } : old)));
    // Only one question is worked out at a time.
    setTurns((now) => [...now.filter(({ id }) => id !== turn.id).map((old) => (old.state === "working" ? end(old) : old)), { ...turn, state: "working" as const }].sort((a, b) => a.id - b.id));
    try {
      const answer = await ask({ question: turn.question, choices: turn.choices, history, signal: stopper.signal });
      if (!stopper.signal.aborted) change({ answer, answered: turn.choices, state: "done" });
    } catch {
      if (!stopper.signal.aborted) change({ state: "failed" });
    }
  }

  function askNew(question: string) {
    setText("");
    setAt(turns.length);
    run(
      { id: nextId.current++, question, choices: {}, state: "working" },
      turns.map((old) => old.question),
    );
    requestAnimationFrame(() => heading.current?.focus());
  }
  const askAgain = (choices: Record<string, string>) =>
    turn &&
    run(
      { ...turn, choices },
      turns.slice(0, at).map((old) => old.question),
    );

  function stop() {
    running.current?.abort();
    setTurns((now) => now.map((old) => (old.state === "working" ? end(old) : old)));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (text.trim()) askNew(text.trim());
  }

  const answer = turn?.answer;
  const next = turn ? (working ? [] : (answer?.more ?? [])) : suggestions;
  return (
    <div data-slot="ask-your-data" className={cn("@container w-full rounded-2xl border border-transparent bg-card shadow-(--shadow-box) text-card-foreground", className)} {...props}>
      {turn && (
        <div aria-busy={working || undefined} className="grid grid-cols-[minmax(0,1fr)] gap-5 p-4 @xl:p-6">
          <div>
            <div className="flex items-start justify-between gap-4">
              <h3 ref={heading} tabIndex={-1} className="min-w-0 py-1.5 text-sm text-pretty wrap-anywhere text-muted-foreground outline-none">
                {turn.question}
              </h3>
              {turns.length > 1 && (
                <div className="-me-2 flex shrink-0 items-center text-xs text-muted-foreground tabular-nums">
                  <Button size="icon" variant="ghost" className="size-8" aria-label="Question before" disabled={at === 0} focusableWhenDisabled onClick={() => setAt(at - 1)}>
                    <Icon path="m15 6-6 6 6 6" className="rtl:-scale-x-100" />
                  </Button>
                  {at + 1} of {turns.length}
                  <Button size="icon" variant="ghost" className="size-8" aria-label="Next question" disabled={at === turns.length - 1} focusableWhenDisabled onClick={() => setAt(at + 1)}>
                    <Icon path="m9 6 6 6-6 6" className="rtl:-scale-x-100" />
                  </Button>
                </div>
              )}
            </div>
            {answer && (
              <p
                key={answer.text}
                className={cn("mt-1 max-w-3xl text-xl leading-snug font-semibold text-pretty wrap-anywhere transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0", working && "opacity-60")}
              >
                {answer.text}
              </p>
            )}
          </div>

          {turn.state === "failed" || turn.state === "stopped" ? (
            <div role={turn.state === "failed" ? "alert" : undefined} className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
              <p>{turn.state === "stopped" ? "You stopped this question." : answer ? "The change did not work. These are still the old numbers." : "The question was not answered. Check your connection."}</p>
              <Button size="sm" variant="secondary" onClick={() => askAgain(turn.choices)}>
                Try again
              </Button>
              {answer && (
                <Button size="sm" variant="ghost" onClick={() => setTurns((now) => now.map((old) => (old.id === turn.id ? end(old) : old)))}>
                  Keep the old numbers
                </Button>
              )}
            </div>
          ) : (
            answer?.choices && (
              <div role="group" aria-label="How the question was understood" className="-mt-1 flex flex-wrap items-center gap-2">
                {answer.choices.map(({ id, label, value, options }) => (
                  <Select key={id} value={turn.choices[id] ?? value} onValueChange={(next) => next && next !== (turn.choices[id] ?? value) && askAgain({ ...turn.choices, [id]: next })}>
                    <SelectTrigger aria-label={label} className="h-8 w-auto gap-1.5 rounded-full border-transparent bg-secondary px-3 text-xs font-medium sm:text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {options.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ))}
                {working && (
                  <span className="ms-1 text-xs">
                    <TextShimmer>Working it out again</TextShimmer>
                  </span>
                )}
              </div>
            )
          )}

          {answer ? (
            <>
              <div className={cn("transition-opacity duration-200 motion-reduce:transition-none", working && "opacity-60")}>
                <DataResultView key={turn.id} result={answer.result} locale={locale} />
              </div>
              {(answer.steps || answer.query) && <Working answer={answer} />}
            </>
          ) : (
            working && (
              <div className="grid gap-5">
                <p className="text-xl leading-snug font-semibold">
                  <TextShimmer>Looking at the numbers</TextShimmer>
                </p>
                <div aria-hidden="true" className="flex h-64 items-end gap-3">
                  {[45, 60, 38, 72, 90, 55].map((height) => (
                    <Skeleton key={height} className="flex-1 rounded-b-none" style={{ height: `${height}%` }} />
                  ))}
                </div>
              </div>
            )
          )}
        </div>
      )}

      <div className={cn("grid gap-3 p-4 @xl:px-6", turn && "border-t")}>
        {next.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {next.map((question) => (
              <li key={question} className="max-w-full">
                <Button variant="outline" className="h-auto min-h-8 max-w-full rounded-full px-3.5 py-1.5 text-start text-xs whitespace-normal" onClick={() => askNew(question)}>
                  {question}
                </Button>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            aria-label={`Ask about ${about}`}
            placeholder="Ask a question"
            enterKeyHint="send"
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="h-11 flex-1 rounded-full px-4 text-ellipsis"
          />
          {working && !text.trim() ? (
            <Button type="button" variant="secondary" className="h-10 pointer-coarse:h-11 rounded-full px-4" onClick={stop}>
              Stop
            </Button>
          ) : (
            <Button type="submit" className="h-10 pointer-coarse:h-11 rounded-full px-4 @md:px-5">
              Ask
            </Button>
          )}
        </form>
      </div>
      <p role="status" className="sr-only">
        {working ? "Looking at the numbers" : turn?.state === "done" ? answer?.text : ""}
      </p>
    </div>
  );
}

/** For people who want to know before they trust it. */
function Working({ answer: { steps = [], query } }: { answer: DataAnswer }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <div>
      <Button variant="ghost" aria-expanded={open} aria-controls={id} className="-ms-2.5 h-8 px-2.5 text-xs text-muted-foreground" onClick={() => setOpen(!open)}>
        How this was worked out
        <Icon path="m6 9 6 6 6-6" className={cn("size-3.5 transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")} />
      </Button>
      <div
        id={id}
        inert={!open}
        className={cn("grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0")}
      >
        <div className="min-h-0 overflow-hidden">
          {steps.length > 0 && (
            <ol className="grid gap-2 pt-2 text-sm">
              {steps.map((step, index) => (
                <li key={index} className="flex gap-3">
                  <span className="grid size-5.5 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium tabular-nums">{index + 1}</span>
                  <span className="min-w-0 pt-px text-pretty">{step}</span>
                </li>
              ))}
            </ol>
          )}
          {query && <CodeBlock code={query.code} lang={query.lang} title="The query" className="mt-4" />}
        </div>
      </div>
    </div>
  );
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg className={cn("size-4", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
