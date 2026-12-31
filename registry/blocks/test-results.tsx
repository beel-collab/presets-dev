"use client";

import { type ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { ChipGroup } from "@/components/presets/chip-group";
import { EmptyState } from "@/components/presets/empty-state";
import { Skeleton } from "@/components/presets/skeleton";
import { CaseRow } from "@/components/presets/test-results-case";
import { isRight, type Outcome, outcomeOf, outcomes, sumUp, type TestCase } from "@/components/presets/test-results-sums";
import { TopicLines } from "@/components/presets/test-results-topics";
import { cn } from "@/lib/utils";

export interface TestResultsProps {
  /** What was tested. */
  title?: string;
  /** Every question that both versions answered. Leave it out while you load. */
  cases?: TestCase[];
  /** The names of the two versions. */
  versions: { before: string; after: string };
  /** Saves that a person decided about the new answer. Without a verdict, the checks count again. Throw an error when it did not work. */
  onVerdict: (id: string, verdict: TestCase["verdict"]) => Promise<unknown>;
  /** Asks the new version once more when no answer came. Return the question with its new answer and checks. Without it, there is no button for that. */
  onRunAgain?: (id: string) => Promise<TestCase>;
  /** Shows gray shapes, also when cases is missing. */
  loading?: boolean;
  currency?: string;
  locale?: string;
  className?: string;
}

const pageSize = 12;
const none: TestCase[] = [];

/** The first one that broke is open, because that is what people came for. */
const firstOpen = (cases: TestCase[]) => sortCases(cases).find((one) => outcomeOf(one) === "broke")?.id;

/** What got better and what broke since the last version, by topic, with both answers for each question. */
export function TestResults({ title = "Test results", cases: given, versions, onVerdict, onRunAgain, loading, currency = "USD", locale = "en-US", className }: TestResultsProps) {
  const first = given ?? none;
  const [loaded, setLoaded] = useState(first);
  const [cases, setCases] = useState(first);
  const [topic, setTopic] = useState("");
  const [outcome, setOutcome] = useState<Outcome>();
  const sorted = sortCases(cases);
  const [open, setOpen] = useState<string | undefined>(() => firstOpen(first));
  // New results from outside. The question people read stays open, and the same results in a new list change nothing.
  if (loaded !== first) {
    setLoaded(first);
    if (JSON.stringify(loaded) !== JSON.stringify(first)) {
      setCases(first);
      if (loaded.length === 0 || (open && !first.some(({ id }) => id === open))) setOpen(firstOpen(first));
    }
  }
  /** Rows that people decided about stay until the filter changes, also when they no longer fit it. */
  const [kept, setKept] = useState<string[]>([]);
  const [size, setSize] = useState(pageSize);
  const [notSaved, setNotSaved] = useState<string>();
  const [news, setNews] = useState("");
  /** The question that is asked again, and how it goes. */
  const [again, setAgain] = useState<{ id: string; state: "running" | "failed" }>();
  const list = useRef<HTMLUListElement>(null);
  /** The saves of each question that are on their way, and what your server knows. They go out one after the other. */
  const saves = useRef(new Map<string, { known: TestCase["verdict"]; waiting: number; last: Promise<unknown> }>());

  if (loading || !given) return <Loading title={title} className={className} />;

  const topics = [...new Set(cases.map((one) => one.topic))];
  const inTopic = sorted.filter((one) => !topic || one.topic === topic);
  const sums = sumUp(inTopic);
  const fitting = inTopic.filter((one) => !outcome || outcomeOf(one) === outcome || kept.includes(one.id));
  const shown = fitting.slice(0, size);

  const count = new Intl.NumberFormat(locale);
  const seconds = new Intl.NumberFormat(locale, { style: "unit", unit: "second", maximumFractionDigits: 1 });
  const money = new Intl.NumberFormat(locale, { style: "currency", currency });
  const smallMoney = new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 4 });

  function filter(next: { topic?: string; outcome?: Outcome }) {
    if (next.topic !== undefined) setTopic(next.topic);
    if ("outcome" in next) setOutcome(next.outcome);
    setKept([]);
    setSize(pageSize);
    setNews("");
  }

  function goTo(index: number) {
    const { id } = fitting[index];
    flushSync(() => {
      setOpen(id);
      setSize(Math.max(size, index + 1));
    });
    const row = list.current?.querySelector<HTMLElement>(`[data-case="${CSS.escape(id)}"]`);
    row?.focus({ preventScroll: true });
    const top = row?.getBoundingClientRect().top ?? 0;
    // Near the top there is room for both answers below it.
    if (top < 0 || top > window.innerHeight / 3) row?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  async function decide(one: TestCase, verdict: TestCase["verdict"]) {
    const change = (to: TestCase["verdict"]) => setCases((all) => all.map((item) => (item.id === one.id ? { ...item, verdict: to } : item)));
    const next = cases.map((item) => (item.id === one.id ? { ...item, verdict } : item));
    setNotSaved(undefined);
    setNews("");
    setKept((all) => [...all, one.id]);
    change(verdict);
    const mine = saves.current.get(one.id) ?? { known: one.verdict, waiting: 0, last: Promise.resolve() };
    saves.current.set(one.id, mine);
    mine.waiting++;
    const save = mine.last.then(() => onVerdict(one.id, verdict));
    mine.last = save.catch(() => {});
    let saved = true;
    try {
      await save;
      mine.known = verdict;
    } catch {
      saved = false;
    }
    // People decided again in the meantime. The last one says how it ended.
    if (--mine.waiting) return;
    saves.current.delete(one.id);
    change(mine.known);
    if (saved) setNews(`Counts as ${isRight({ ...one, verdict }) ? "right" : "wrong"} now. ${next.filter(isRight).length} of ${next.length} are right.`);
    else setNotSaved(one.id);
  }

  async function runAgain(id: string) {
    if (!onRunAgain || again?.state === "running") return;
    setAgain({ id, state: "running" });
    try {
      const answered = await onRunAgain(id);
      flushSync(() => {
        setCases((all) => all.map((one) => (one.id === id ? answered : one)));
        setKept((all) => [...all, id]);
        setAgain(undefined);
        setNews(answered.after.text ? `The answer is ${isRight(answered) ? "right" : "wrong"}.` : "Still no answer.");
      });
      // The button goes away with the answer.
      if (document.activeElement === document.body) list.current?.querySelector<HTMLElement>(`[data-case="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
    } catch {
      setAgain({ id, state: "failed" });
    }
  }

  const difference = sums.after.right - sums.before.right;

  return (
    <Card data-slot="test-results" className={cn("@container w-full max-w-5xl gap-0 overflow-clip p-0 [overflow-anchor:none] text-sm", className)}>
      <header className="p-4 pb-0 @2xl:p-5 @2xl:pb-0">
        <h2 className="text-lg leading-6 font-semibold text-pretty wrap-anywhere">{title}</h2>
        <p className="mt-0.5 text-pretty text-muted-foreground">
          {versions.after} against {versions.before}, {count.format(cases.length)} {cases.length === 1 ? "question" : "questions"}
        </p>
      </header>
      <p role="status" className="sr-only">
        {news}
      </p>

      {cases.length === 0 ? (
        <EmptyState title="No results yet" description="Run your test questions with both versions. What changed shows up here." />
      ) : (
        <>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-6 p-4 @2xl:p-5 @3xl:grid-cols-[15rem_minmax(0,1fr)]">
            <section aria-label={topic || "All topics"} className="flex min-w-0 flex-col">
              <p className="truncate font-medium text-muted-foreground">Right answers{topic && `, ${topic}`}</p>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="text-4xl font-semibold tracking-tight tabular-nums">
                  <AnimatedCounter value={sums.after.right} locale={locale} />
                  <span className="text-xl text-muted-foreground"> of {count.format(sums.total)}</span>
                </span>
                {difference !== 0 && (
                  <Badge variant={difference > 0 ? "green" : "destructive"}>
                    {count.format(Math.abs(difference))} {difference > 0 ? "more" : "fewer"}
                  </Badge>
                )}
              </p>
              <dl className="mt-5 grid gap-x-6 gap-y-2 @lg:grid-cols-2 @lg:gap-y-4 @3xl:grid-cols-1">
                <Fact label="Time for an answer" value={seconds.format(sums.after.time)} before={seconds.format(sums.before.time)} />
                <Fact label="1,000 answers cost" value={money.format(sums.after.cost)} before={money.format(sums.before.cost)} />
              </dl>
            </section>
            {topics.length > 1 && <TopicLines cases={cases} topics={topics} value={topic} onValueChange={(next) => filter({ topic: next })} before={versions.before} after={versions.after} />}
          </div>

          <div className="border-t px-4 py-3 @2xl:px-5">
            <ChipGroup
              aria-label="What happened"
              multiple={false}
              options={outcomes.map(({ value, label }) => ({ value, label, count: inTopic.filter((one) => outcomeOf(one) === value).length }))}
              value={outcome ? [outcome] : []}
              onValueChange={([next]) => filter({ outcome: next })}
            />
          </div>

          {shown.length === 0 ? (
            <EmptyState
              kind="no-results"
              className="border-t"
              title={outcome === "broke" ? "Nothing broke here" : "No questions here"}
              description={`${topic || "This list"} has no question that ${{ broke: "broke", better: "got better", wrong: "is still wrong", right: "is still right" }[outcome ?? "broke"]}.`}
              action={
                <Button variant="secondary" onClick={() => filter({ topic: "", outcome: undefined })}>
                  Show all questions
                </Button>
              }
            />
          ) : (
            <ul ref={list} className="divide-y border-t">
              {shown.map((one, index) => (
                <li key={one.id}>
                  <CaseRow
                    test={one}
                    open={open === one.id}
                    onOpenChange={(next) => setOpen(next ? one.id : undefined)}
                    versions={versions}
                    onVerdict={(verdict) => decide(one, verdict)}
                    notSaved={notSaved === one.id}
                    onRunAgain={onRunAgain && !one.after.text ? () => runAgain(one.id) : undefined}
                    running={again?.id === one.id ? again.state : undefined}
                    onNext={fitting[index + 1] && (() => goTo(index + 1))}
                    writeCost={({ time, cost }) => `${seconds.format(time)}, ${smallMoney.format(cost)}`}
                  />
                </li>
              ))}
            </ul>
          )}
          {fitting.length > shown.length && (
            <div className="flex justify-center border-t p-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const next = fitting[size].id;
                  flushSync(() => setSize(size + 50));
                  list.current?.querySelector<HTMLElement>(`[data-case="${CSS.escape(next)}"]`)?.focus({ preventScroll: true });
                }}
              >
                Show more, {count.format(fitting.length - shown.length)} left
              </Button>
            </div>
          )}
        </>
      )}
    </Card>
  );
}

/** What broke comes first. The order follows the checks, so a row stays in its place when people decide about it. */
function sortCases(cases: TestCase[]) {
  const place = (one: TestCase) => outcomes.findIndex(({ value }) => value === outcomeOf({ ...one, verdict: undefined }));
  return [...cases].sort((a, b) => place(a) - place(b));
}

function Fact({ label, value, before }: { label: ReactNode; value: string; before: string }) {
  return (
    <div className="flex justify-between gap-x-4 gap-y-0.5 @lg:flex-col">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="whitespace-nowrap tabular-nums">
        <span className="font-semibold">{value}</span>
        {value !== before && <span className="text-muted-foreground">, was {before}</span>}
      </dd>
    </div>
  );
}

function Loading({ title, className }: { title: string; className?: string }) {
  return (
    <Card className={cn("@container w-full max-w-5xl gap-0 p-0 text-sm", className)}>
      <h2 className="p-4 pb-0 text-lg leading-6 font-semibold wrap-anywhere @2xl:p-5 @2xl:pb-0">{title}</h2>
      <p role="status" className="sr-only">
        Loading the results
      </p>
      <div aria-hidden="true">
        <div className="grid gap-x-10 gap-y-8 p-4 pt-6 @2xl:p-5 @2xl:pt-6 @3xl:grid-cols-[15rem_minmax(0,1fr)]">
          <div className="flex flex-col gap-4">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-9 w-36" />
          </div>
          <div className="flex flex-col gap-6">
            {[1, 2, 3, 4].map((one) => (
              <div key={one} className="grid grid-cols-[6rem_1fr] items-center gap-6">
                <Skeleton className="h-3.5" />
                <Skeleton className="h-1.5" />
              </div>
            ))}
          </div>
        </div>
        {[48, 62, 40, 55].map((width) => (
          <div key={width} className="flex h-11 items-center gap-3 border-t px-4 @2xl:px-5">
            <Skeleton className="size-5 rounded-full" />
            <Skeleton className="h-3.5" style={{ width: `${width}%` }} />
          </div>
        ))}
      </div>
    </Card>
  );
}
