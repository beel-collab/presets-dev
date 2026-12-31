"use client";

import { type KeyboardEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { Kbd } from "@/components/presets/kbd";
import { Spinner } from "@/components/presets/spinner";
import { cn } from "@/lib/utils";

export interface SurveyOption {
  id: string;
  label: string;
  /** A line icon or a real logo. */
  icon: ReactNode;
}

export interface SurveyQuestion {
  id: string;
  /** One or two words for the list at the end, such as "Team size". */
  name: string;
  title: string;
  /** Four fit best, because they fill two rows. */
  options: SurveyOption[];
}

/** The id of the option by the id of the question. Null is skipped, a missing one was not asked yet. */
export type SurveyAnswers = Record<string, string | null | undefined>;

export interface SetupStep {
  /** What happens, such as "Inviting your team". */
  label: string;
  /** Does the work. Its check mark comes when this is over. Throw an error when it did not work. */
  run: () => Promise<unknown>;
}

export interface OnboardingSurveyProps {
  questions: SurveyQuestion[];
  /** What to set up for these answers. The steps run one after the other. */
  setup: (answers: SurveyAnswers) => SetupStep[];
  /** Opens the product. */
  onOpen: (answers: SurveyAnswers) => void;
  /** The words on the last button, such as "Open Presets". */
  openLabel: string;
  /** What you know already. The survey starts at the first question that is not in here. */
  defaultAnswers?: SurveyAnswers;
  /** Puts the focus on the question, so keys work at once. For a page that shows only this. */
  autoFocus?: boolean;
  className?: string;
}

const nothing: SurveyAnswers = {};
const appear = "transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0";

export function OnboardingSurvey({ questions, setup, onOpen, openLabel, defaultAnswers = nothing, autoFocus = false, className }: OnboardingSurveyProps) {
  const [answers, setAnswers] = useState(defaultAnswers);
  /** The question people are at. As many as there are questions: they are all answered. */
  const [at, setAt] = useState(() => {
    const open = questions.findIndex(({ id }) => defaultAnswers[id] === undefined);
    return open < 0 ? questions.length : open;
  });
  /** What is picked but not sent with Continue yet. */
  const [picked, setPicked] = useState<string>();
  const [work, setWork] = useState<{ steps: SetupStep[]; done: number; failed: boolean }>();
  /** People came back from the end to change one answer. */
  const [isEditing, setIsEditing] = useState(false);
  const [hasMoved, setHasMoved] = useState(false);
  const root = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const group = useId();

  const question = questions[at] as SurveyQuestion | undefined;
  const view = question ? "question" : work ? "setup" : "ready";
  const answer = question && (picked ?? answers[question.id]);
  // Setting up is the last part of the way, so the bar is full only at the end.
  const progress = view === "ready" ? 1 : (at + (question ? 1 : work ? work.done / work.steps.length : 0)) / (questions.length + 1);

  useEffect(() => {
    if (autoFocus) heading.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  /** Shows another page, with the focus on its title or on the line that people just changed. */
  function show(change: () => void, line?: string) {
    flushSync(() => {
      change();
      setPicked(undefined);
      setHasMoved(true);
    });
    const target = (line && root.current?.querySelector<HTMLElement>(`[data-line="${line}"]`)) || heading.current;
    target?.focus({ preventScroll: true });
    if (root.current && root.current.getBoundingClientRect().top < 0) root.current.scrollIntoView({ block: "start" });
  }

  async function run(steps: SetupStep[], from: number, line?: string) {
    for (let done = from; done < steps.length; done++) {
      setWork({ steps, done, failed: false });
      try {
        await steps[done].run();
      } catch {
        return setWork({ steps, done, failed: true });
      }
    }
    setWork({ steps, done: steps.length, failed: false });
    // So people see the last check mark.
    await new Promise((resolve) => setTimeout(resolve, 600));
    show(() => {
      setWork(undefined);
      setIsEditing(false);
    }, line);
  }

  function next(value: string | null) {
    if (!question) return;
    const changed = { ...answers, [question.id]: value };
    const to = isEditing ? questions.length : at + 1;
    const steps = to === questions.length ? setup(changed) : [];
    show(() => {
      setAnswers(changed);
      setAt(to);
      if (steps.length) setWork({ steps, done: 0, failed: false });
    });
    if (steps.length) void run(steps, 0, isEditing ? question.id : undefined);
  }

  function back() {
    if (isEditing) {
      show(() => {
        setAt(questions.length);
        setIsEditing(false);
      }, question?.id);
    } else if (at > 0) show(() => setAt(at - 1));
  }

  function onKeyDown(event: KeyboardEvent) {
    if (!question || event.metaKey || event.ctrlKey || event.altKey) return;
    const option = question.options[Number(event.key) - 1];
    if (!option) return;
    event.preventDefault();
    setPicked(option.id);
    // Enter sends the form from here.
    root.current?.querySelector<HTMLElement>(`[data-option="${option.id}"]`)?.focus();
  }

  return (
    <section
      ref={root}
      aria-label="A few questions"
      // A press anywhere in here makes the keys work.
      tabIndex={-1}
      onKeyDown={onKeyDown}
      className={cn("@container w-full max-w-xl scroll-mt-4 rounded-2xl bg-card text-card-foreground shadow-(--shadow-box) outline-none", className)}
    >
      <div className="flex min-h-93 flex-col p-4 @md:p-5">
        <div aria-hidden="true" className="h-1 shrink-0 overflow-hidden rounded-full bg-secondary">
          <div className="h-full origin-left rounded-full bg-primary transition-transform duration-500 ease-out motion-reduce:transition-none rtl:origin-right" style={{ transform: `scaleX(${progress})` }} />
        </div>
        <div className="mt-2.5 flex h-8 shrink-0 items-center justify-between text-xs text-muted-foreground">
          {question ? `Question ${at + 1} of ${questions.length}` : view === "setup" ? "Almost done" : "All done"}
          {question && (
            <Button variant="ghost" size="sm" className="-mr-3 text-foreground pointer-coarse:h-11" onClick={() => next(null)}>
              Skip
            </Button>
          )}
        </div>
        <div key={question?.id ?? view} className={cn("mt-1.5 flex flex-1 flex-col", hasMoved && appear)}>
          <h2 ref={heading} id={`${group}title`} tabIndex={-1} className="text-base font-semibold text-balance outline-none">
            {question ? question.title : view === "setup" ? (work?.failed ? "One step did not work" : "Setting up your workspace") : "Your workspace is ready"}
          </h2>

          {question && (
            <form
              className="flex flex-1 flex-col"
              onSubmit={(event) => {
                event.preventDefault();
                if (answer) next(answer);
              }}
            >
              <div role="radiogroup" aria-labelledby={`${group}title`} className="mt-3 grid grid-cols-2 gap-2">
                {question.options.map((option, place) => (
                  <OptionCard key={option.id} option={option} number={place + 1} name={group + question.id} isPicked={answer === option.id} onPick={() => setPicked(option.id)} />
                ))}
              </div>
              <div className="mt-auto flex items-center justify-between pt-4">
                {(at > 0 || isEditing) && (
                  <Button variant="ghost" className="-ml-3 px-3 pointer-coarse:h-11" onClick={back}>
                    <Icon path="m15 6-6 6 6 6" className="rtl:-scale-x-100" />
                    Back
                  </Button>
                )}
                <Button type="submit" className="ml-auto pointer-coarse:h-11" disabled={!answer} focusableWhenDisabled>
                  {isEditing ? "Save" : "Continue"}
                  <Kbd keys="enter" aria-hidden="true" className="pointer-coarse:hidden" />
                </Button>
              </div>
            </form>
          )}

          {view === "setup" && work && (
            <>
              <p className="mt-0.5 text-sm text-pretty text-muted-foreground">{work.failed ? "Your answers are still here. Try this step again." : "This takes a few seconds."}</p>
              <ul className="mt-3">
                {work.steps.map(({ label }, place) => {
                  const status = place < work.done ? "done" : place > work.done ? "idle" : work.failed ? "error" : "working";
                  return (
                    <li key={label} className={cn("flex min-h-10 items-center gap-3 py-2 text-sm transition-colors motion-reduce:transition-none", status === "idle" ? "text-muted-foreground" : "font-medium")}>
                      <span className={cn("flex size-4.5 shrink-0 rounded-full", status === "idle" && "border-[1.5px] border-muted-foreground/40")}>
                        {status !== "idle" && <Spinner status={status} delay={0} className="size-full" />}
                      </span>
                      {label}
                    </li>
                  );
                })}
              </ul>
              {work.failed && (
                <Button className="mt-auto self-end pointer-coarse:h-11" onClick={() => void run(work.steps, work.done)}>
                  Try again
                </Button>
              )}
            </>
          )}

          {view === "ready" && (
            <>
              <p className="mt-0.5 text-sm text-pretty text-muted-foreground">Press an answer to change it.</p>
              <ul className="mt-3 divide-y border-y">
                {questions.map(({ id, name, options }, place) => {
                  const option = options.find((one) => one.id === answers[id]);
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        data-line={id}
                        onClick={() =>
                          show(() => {
                            setAt(place);
                            setIsEditing(true);
                          })
                        }
                        className="group flex min-h-11 w-full cursor-pointer items-center gap-2 py-2 text-left text-sm outline-ring focus-visible:outline-2"
                      >
                        <span className="mr-auto text-muted-foreground">{name}</span>
                        {option && <span className="flex shrink-0 text-muted-foreground [&_svg]:size-4">{option.icon}</span>}
                        <span className={option ? "font-medium" : "text-muted-foreground"}>{option?.label ?? "Skipped"}</span>
                        <Icon path="m9 6 6 6-6 6" className="ml-1 text-muted-foreground transition-colors group-hover:text-foreground rtl:-scale-x-100" />
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-auto flex justify-end pt-4">
                <Button className="pointer-coarse:h-11" onClick={() => onOpen(answers)}>
                  {openLabel}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function OptionCard({ option, number, name, isPicked, onPick }: { option: SurveyOption; number: number; name: string; isPicked: boolean; onPick: () => void }) {
  return (
    <label
      className={cn(
        "flex min-h-21 min-w-0 cursor-pointer flex-col justify-between gap-3 rounded-xl border p-3.5 text-sm font-medium outline-ring transition-colors select-none hover:border-foreground/25 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 motion-reduce:transition-none @md:px-4",
        isPicked && "border-primary bg-accent inset-ring inset-ring-primary hover:border-primary",
      )}
    >
      <input type="radio" name={name} value={option.id} data-option={option.id} checked={isPicked} aria-keyshortcuts={String(number)} onChange={onPick} className="sr-only" />
      <span className={cn("flex h-5 items-center justify-between transition-colors [&_svg]:size-4.5", !isPicked && "text-muted-foreground")}>
        {option.icon}
        <Kbd keys={String(number)} aria-hidden="true" className="pointer-coarse:hidden" />
      </span>
      <span className="wrap-anywhere">{option.label}</span>
    </label>
  );
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
