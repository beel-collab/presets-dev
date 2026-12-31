"use client";

import { type FormEvent, type RefObject, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { ExpandableText } from "@/components/presets/expandable-text";
import { Input } from "@/components/presets/input";
import { markWords, type Passage } from "@/components/presets/knowledge-base-parts";
import { type KnowledgeItem, PassageNumber } from "@/components/presets/knowledge-base-row";
import { SkeletonText } from "@/components/presets/skeleton";
import { Textarea } from "@/components/presets/textarea";
import { cn } from "@/lib/utils";

export interface Test {
  question: string;
  passages: Passage[];
  /** "again" means the sources changed, and the same question is asked once more. */
  state: "searching" | "again" | "done" | "failed";
  /** It was there when the page opened, so it does not move in. */
  isFirst?: boolean;
}

export interface KnowledgeTestProps {
  test?: Test;
  items: KnowledgeItem[];
  questions: string[];
  onAsk: (question: string, isAgain?: boolean) => void;
  /** People wrote the answer themselves. */
  onAnswer: (question: string, answer: string) => void;
  onRead: (item: KnowledgeItem) => void;
  /** Goes to a source in the list. */
  onShow: (source: string) => void;
  onPoint: (source: string | undefined) => void;
  className?: string;
}

const link = "relative cursor-pointer rounded-sm text-left font-medium underline decoration-foreground/30 underline-offset-4 outline-ring wrap-anywhere after:absolute after:-inset-x-1 after:-inset-y-1.5 hover:decoration-foreground focus-visible:outline-2";

/** Shows what the assistant would read before it answers. It does not write an answer. */
export function KnowledgeTest({ test, items, questions, onAsk, onAnswer, onRead, onShow, onPoint, className }: KnowledgeTestProps) {
  const [text, setText] = useState(test?.question ?? "");
  const result = useRef<HTMLDivElement>(null);
  const missing = items.filter(({ passages }) => passages === 0);
  const others = questions.filter((question) => question !== test?.question);

  function ask(question: string) {
    if (!question.trim()) return;
    flushSync(() => {
      setText(question);
      onAsk(question.trim());
    });
    // The question that was pressed is gone from the list.
    if (document.activeElement === document.body) result.current?.focus({ preventScroll: true });
  }

  return (
    <section aria-labelledby="knowledge-base-test" className={cn("min-w-0 rounded-xl bg-muted p-4", className)}>
      <h3 id="knowledge-base-test" className="text-base leading-6 font-semibold">
        Test a question
      </h3>
      <p className="mt-0.5 text-pretty text-muted-foreground">See what the assistant would read before it answers.</p>
      <form
        className="mt-4 flex gap-2"
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          ask(text);
        }}
      >
        <Input aria-label="Question" placeholder="What do people ask?" value={text} onValueChange={setText} enterKeyHint="search" className="pointer-coarse:h-11" />
        <Button type="submit" className="pointer-coarse:h-11" disabled={!text.trim()} focusableWhenDisabled>
          Test
        </Button>
      </form>

      <div ref={result} tabIndex={-1} aria-busy={test?.state === "searching" || test?.state === "again"} className="mt-4 outline-none">
        <p role="status" className="sr-only">
          {test?.state === "searching" ? "Looking" : test?.state === "done" ? (test.passages.length > 0 ? `${test.passages.length} passages would be used` : "Nothing fits this question") : ""}
        </p>
        {test?.state === "searching" && (
          <div aria-hidden="true" className="grid gap-2">
            {[3, 2].map((lines) => (
              <div key={lines} className="rounded-lg bg-card p-4">
                <SkeletonText lines={lines} className="leading-6" />
              </div>
            ))}
          </div>
        )}
        {test?.state === "failed" && (
          <div role="alert" className="rounded-lg bg-card p-4">
            <p className="font-semibold">The test did not work</p>
            <Button variant="secondary" size="sm" className="mt-3" onClick={() => onAsk(test.question)}>
              Try again
            </Button>
          </div>
        )}
        {test && test.passages.length > 0 && (
          <ol aria-label="Passages, the best one first" className="grid gap-2">
            {test.passages.map((passage, index) => (
              <PassageCard key={passage.id} passage={passage} number={index + 1} moves={!test.isFirst} isFirst={test.passages.findIndex(({ source }) => source === passage.source) === index} question={test.question} source={items.find(({ id }) => id === passage.source)} onRead={onRead} onShow={onShow} onPoint={onPoint} />
            ))}
          </ol>
        )}
        {test && test.passages.length === 0 && (test.state === "done" || test.state === "again") && <Unknown key={test.question} question={test.question} onAnswer={onAnswer} nextFocus={result} />}
        {test && test.state !== "searching" && missing.length > 0 && (
          <p className="mt-3 text-pretty text-muted-foreground">
            Not searched:{" "}
            {missing.map(({ id, name, state }, index) => (
              <span key={id}>
                {index > 0 && ", "}
                <button type="button" onClick={() => onShow(id)} className={cn(link, "text-foreground")}>
                  {name}
                </button>{" "}
                {state === "reading" ? "(still reading)" : "(could not be read)"}
              </span>
            ))}
          </p>
        )}
      </div>

      {others.length > 0 && items.length > 0 && (
        <div className="mt-5">
          <h4 className="text-xs font-medium text-muted-foreground">{test ? "Try another" : "Try one"}</h4>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {others.map((question) => (
              <li key={question}>
                <button
                  type="button"
                  onClick={() => ask(question)}
                  className="min-h-8 cursor-pointer rounded-(--radius-button) bg-secondary px-3 py-1.5 text-left leading-5 outline-ring transition-colors hover:bg-[color-mix(in_oklab,var(--secondary)_88%,var(--foreground))] focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none pointer-coarse:min-h-11"
                >
                  {question}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

interface PassageCardProps extends Pick<KnowledgeTestProps, "onRead" | "onShow" | "onPoint"> {
  passage: Passage;
  number: number;
  question: string;
  source?: KnowledgeItem;
  /** Only the first passage of a source says that it is old. In narrow boxes it also has the button to read it again, because the list is not in sight. */
  isFirst: boolean;
  moves: boolean;
}

function PassageCard({ passage, number, question, source, isFirst, moves, onRead, onShow, onPoint }: PassageCardProps) {
  const name = useRef<HTMLButtonElement>(null);
  if (!source) return null;
  return (
    <li
      onPointerEnter={() => onPoint(source.id)}
      onPointerLeave={() => onPoint(undefined)}
      onFocus={() => onPoint(source.id)}
      onBlur={() => onPoint(undefined)}
      className={cn(
        "rounded-lg bg-card p-4 transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
        moves && "starting:translate-y-2 starting:opacity-0",
      )}
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
        <PassageNumber number={number} />
        <button ref={name} type="button" onClick={() => onShow(source.id)} className={link}>
          {source.name}
        </button>
        {passage.place && <span className="text-muted-foreground">{passage.place}</span>}
        {source.state === "outdated" && isFirst && <Badge variant="yellow">Out of date</Badge>}
        {source.state === "reading" && <span className="text-muted-foreground">Reading again</span>}
      </div>
      <ExpandableText lines={5} about={`passage ${number}`} className="mt-2 leading-6 wrap-anywhere">
        {markWords(passage.text, question).map(({ part, isMarked }, index) =>
          isMarked ? (
            <mark key={index} className="rounded-xs bg-yellow-soft text-yellow-ink">
              {part}
            </mark>
          ) : (
            part
          ),
        )}
      </ExpandableText>
      {source.state === "outdated" && !source.needs && isFirst && (
        <Button
          variant="secondary"
          size="sm"
          className="mt-3 pointer-coarse:h-11 @3xl:hidden"
          aria-label={`Read again: ${source.name}`}
          onClick={() => {
            // This button is about to go.
            name.current?.focus();
            onRead(source);
          }}
        >
          Read again
        </Button>
      )}
    </li>
  );
}

/** Nothing fits. People write the answer here, it becomes a note, and the same question finds it. */
function Unknown({ question, onAnswer, nextFocus }: { question: string; onAnswer: (question: string, answer: string) => void; nextFocus: RefObject<HTMLElement | null> }) {
  const form = useRef<HTMLFormElement>(null);
  const [answer, setAnswer] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  // The passages take the place of this form, and also its focus.
  useLayoutEffect(() => {
    const [element, next] = [form.current, nextFocus.current];
    return () => {
      if (element?.contains(document.activeElement)) next?.focus({ preventScroll: true });
    };
  }, [nextFocus]);
  return (
    <form
      ref={form}
      onSubmit={(event) => {
        event.preventDefault();
        if (!answer.trim() || isSaving) return;
        setIsSaving(true);
        onAnswer(question, answer);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) event.currentTarget.requestSubmit();
      }}
      className="rounded-lg bg-card p-4"
    >
      <p className="font-semibold">Nothing here answers this</p>
      <p className="mt-0.5 text-pretty text-muted-foreground">The assistant would say that it does not know. Write the answer, and next time it knows.</p>
      <Textarea aria-label={`Answer to: ${question}`} placeholder="Your answer" value={answer} readOnly={isSaving} onChange={(event) => setAnswer(event.target.value)} className="mt-3 min-h-20" />
      <Button type="submit" className="mt-2 pointer-coarse:h-11" loading={isSaving} disabled={!answer.trim()} focusableWhenDisabled>
        Save as a note
      </Button>
    </form>
  );
}
