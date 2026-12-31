"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import type { ReactNode } from "react";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { diffWords, type WordPiece } from "@/components/presets/code-diff-lines";
import { checksSay, isRight, type Outcome, outcomeOf, outcomes, type TestAnswer, type TestCase, wasRight } from "@/components/presets/test-results-sums";
import { cn } from "@/lib/utils";

const marks = {
  right: { path: "M20 6 9 17l-5-5", look: "bg-green-soft text-green-ink" },
  wrong: { path: "M17 7 7 17M7 7l10 10", look: "bg-red-soft text-red-ink" },
};

function Mark({ right, className }: { right: boolean; className?: string }) {
  const { path, look } = marks[right ? "right" : "wrong"];
  return (
    <span aria-hidden="true" className={cn("grid size-5 shrink-0 place-items-center rounded-full", look, className)}>
      <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <path d={path} />
      </svg>
    </span>
  );
}

/** The old result, and what it turned into. */
export function OutcomeMark({ outcome }: { outcome: Outcome }) {
  return (
    <span aria-hidden="true" className="flex shrink-0 items-center gap-0.5">
      <Mark right={outcome === "broke" || outcome === "right"} className="opacity-70" />
      <svg viewBox="0 0 24 24" className="size-3 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12h16M14 6l6 6-6 6" />
      </svg>
      <Mark right={outcome === "better" || outcome === "right"} />
    </span>
  );
}

export interface CaseRowProps {
  test: TestCase;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  versions: { before: string; after: string };
  onVerdict: (verdict: TestCase["verdict"]) => void;
  notSaved: boolean;
  /** Asks the new version once more. Only for a question without an answer. */
  onRunAgain?: () => void;
  running?: "running" | "failed";
  onNext?: () => void;
  /** Writes how long an answer took and what it cost. */
  writeCost: (answer: TestAnswer) => string;
}

/** One question. It opens in its place, with the old and the new answer side by side. */
export function CaseRow({ test, open, onOpenChange, versions, onVerdict, notSaved, onRunAgain, running, onNext, writeCost }: CaseRowProps) {
  const outcome = outcomeOf(test);
  const words = diffWords(test.before.text, test.after.text);
  return (
    <Collapsible.Root open={open} onOpenChange={onOpenChange}>
      <h3>
        <Collapsible.Trigger
          data-case={test.id}
          className="group flex w-full scroll-mt-4 cursor-pointer items-center gap-3 px-4 py-3 text-left -outline-offset-2 outline-ring transition-colors hover:bg-accent/50 focus-visible:outline-2 motion-reduce:transition-none @2xl:px-5"
        >
          <OutcomeMark outcome={outcome} />
          <span className="sr-only">{outcomes.find(({ value }) => value === outcome)?.label}: </span>
          <span className="min-w-0 flex-1 text-pretty wrap-anywhere group-data-panel-open:font-semibold">{test.question}</span>
          {!test.after.text && <Badge variant="destructive">No answer</Badge>}
          <span className="max-w-40 shrink-0 truncate text-muted-foreground @max-lg:hidden">{test.topic}</span>
          <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-panel-open:rotate-180 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </Collapsible.Trigger>
      </h3>
      {/* It glides open and closes at once, so the place of the next question is known right away. */}
      {open && (
        <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
          <div className="px-4 pt-1 pb-4 @2xl:px-5">
            <div className="grid gap-3 @xl:grid-cols-2">
              <Side name={versions.before} answer={test.before} pieces={words?.before} right={wasRight(test)} checks={test.checks.map(({ label, before }) => ({ label, passed: before }))} costs={writeCost(test.before)} className="bg-muted" />
              <Side
                name={versions.after}
                answer={test.after}
                pieces={words?.after}
                right={isRight(test)}
                checks={test.checks.map(({ label, after }) => ({ label, passed: after }))}
                costs={writeCost(test.after)}
                className="border border-transparent bg-card shadow-(--shadow-box)"
              >
                {test.verdict && <Badge variant="blue">You decided</Badge>}
              </Side>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {/* One button for both, so the keyboard stays on it. */}
              {onRunAgain && (
                <Button size="sm" className="pointer-coarse:h-10" loading={running === "running"} onClick={onRunAgain}>
                  Ask again
                </Button>
              )}
              <Button size="sm" variant="secondary" className="pointer-coarse:h-10" onClick={() => onVerdict(test.verdict ? undefined : checksSay(test) ? "wrong" : "right")}>
                {test.verdict ? "Go back to what the checks say" : `Count it as ${checksSay(test) ? "wrong" : "right"}`}
              </Button>
              {running === "failed" && (
                <p role="alert" className="text-destructive">
                  Still no answer. Try again later.
                </p>
              )}
              {notSaved && (
                <p role="alert" className="text-destructive">
                  That was not saved. Try again.
                </p>
              )}
              {onNext && (
                <Button size="sm" variant="ghost" className="ml-auto pointer-coarse:h-10" onClick={onNext}>
                  Next question
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 5v14M6 13l6 6 6-6" />
                  </svg>
                </Button>
              )}
            </div>
          </div>
        </Collapsible.Panel>
      )}
    </Collapsible.Root>
  );
}

interface SideProps {
  name: string;
  answer: TestAnswer;
  /** The answer in pieces, where the words that differ are marked. */
  pieces?: WordPiece[];
  right: boolean;
  checks: { label: string; passed: boolean }[];
  costs: string;
  className?: string;
  children?: ReactNode;
}

function Side({ name, answer, pieces, right, checks, costs, className, children }: SideProps) {
  return (
    <section aria-label={name} className={cn("flex min-w-0 flex-col gap-4 rounded-lg p-4", className)}>
      <div className="flex min-h-6 flex-wrap items-center gap-2">
        <h4 className="min-w-0 font-semibold wrap-anywhere">{name}</h4>
        <Badge variant={right ? "green" : "destructive"}>{right ? "Right" : "Wrong"}</Badge>
        {children}
      </div>
      {answer.text ? (
        <p className="text-base leading-6.5 wrap-anywhere whitespace-pre-wrap">
          {pieces
            ? pieces.map(({ text, changed }, index) =>
                changed && text.trim() ? (
                  <mark key={index} className="rounded-[4px] bg-yellow-soft box-decoration-clone py-0.5 text-yellow-ink">
                    {text}
                  </mark>
                ) : (
                  text
                ),
              )
            : answer.text}
        </p>
      ) : (
        <div className="rounded-md bg-red-soft px-3 py-2.5 text-red-ink">
          <p className="font-medium">No answer came</p>
          {answer.problem && <p className="mt-0.5 text-pretty wrap-anywhere">{answer.problem}</p>}
        </div>
      )}
      <ul aria-label="Checks" className="mt-auto flex flex-col gap-2 border-t pt-4">
        {checks.map(({ label, passed }) => (
          <li key={label} className="flex gap-2">
            <svg viewBox="0 0 24 24" className={cn("mt-0.5 size-4 shrink-0", passed ? "text-success" : "text-destructive")} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={marks[passed ? "right" : "wrong"].path} />
            </svg>
            <span className="min-w-0 text-pretty wrap-anywhere">
              {label}
              <span className="sr-only">: {passed ? "yes" : "no"}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground tabular-nums">{costs}</p>
    </section>
  );
}
