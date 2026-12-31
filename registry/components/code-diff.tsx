"use client";

import { type ComponentProps, Fragment, memo, type ReactNode, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { type CodeLine as ColoredLine, createHighlighter } from "@/components/presets/code-block-highlight";
import { applyAnswers, type DiffAnswer, type DiffPart, diffLines, diffWords } from "@/components/presets/code-diff-lines";
import { DiffText } from "@/components/presets/code-diff-text";
import { cn } from "@/lib/utils";

export interface CodeDiffResult {
  /** The file with the accepted changes. Changes without an answer are not in it yet. */
  text: string;
  /** How many changes have no answer yet. */
  left: number;
}

export interface CodeDiffProps extends Omit<ComponentProps<"figure">, "children"> {
  /** The name of the file. */
  file: string;
  before: string;
  after: string;
  /** The language, such as "tsx" or "python". By default the end of the file name. Languages it does not know have no colors. */
  lang?: string;
  /** How it starts. Side by side needs room, so narrow places always show one column. */
  defaultView?: "split" | "unified";
  /** Lines to keep around each change. */
  context?: number;
  /** Lets people accept or reject each change. Called after every answer. */
  onReview?: (result: CodeDiffResult) => void;
}

type Change = Extract<DiffPart, { kind: "change" }>;
type Colors = Record<"before" | "after", ColoredLine[]>;
const none: Record<number, DiffAnswer> = {};

export function CodeDiff({ file, before, after, lang = file.split(".").pop(), defaultView = "split", context = 3, onReview, className, ref, ...props }: CodeDiffProps) {
  const root = useRef<HTMLElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  const bar = useRef<HTMLDivElement>(null);
  const [view, setView] = useState(defaultView);
  const source = `${before.length} ${before}${after}`;
  const [review, setReview] = useState({ source, answers: none });
  // Answers belong to one pair of files. New text starts over.
  const answers = review.source === source ? review.answers : none;

  const parts = useMemo(() => diffLines(before, after), [before, after]);
  const colors = useMemo<Colors>(() => ({ before: createHighlighter()(before, lang), after: createHighlighter()(after, lang) }), [before, after, lang]);
  const changes = parts.filter((part) => part.kind === "change");
  const added = changes.reduce((sum, part) => sum + part.added.length, 0);
  const removed = changes.reduce((sum, part) => sum + part.removed.length, 0);
  const left = changes.filter(({ id }) => !answers[id]).length;

  function save(next: Record<number, DiffAnswer>) {
    setReview({ source, answers: next });
    onReview?.({ text: applyAnswers(before, parts, next), left: changes.filter(({ id }) => !next[id]).length });
  }

  function saveAll(next: Record<number, DiffAnswer>) {
    save(next);
    // The pressed button is replaced by another one. The bar takes the focus, so a second press does nothing.
    bar.current?.focus();
  }

  function answer(id: number, value: DiffAnswer | undefined) {
    const next = { ...answers };
    if (value) next[id] = value;
    else delete next[id];
    save(next);
    // The focus goes to the next change that waits, so people can go through all of them with one key.
    const waiting = value && (changes.find((change) => change.id > id && !next[change.id]) ?? changes.find((change) => !next[change.id]));
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-change="${waiting ? waiting.id : id}"] button`)?.focus());
  }

  return (
    <figure
      ref={root}
      data-slot="code-diff"
      data-view={view}
      dir="ltr"
      className={cn("@container w-full min-w-0 overflow-clip rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm text-card-foreground", className)}
      {...props}
    >
      <style href="code-diff" precedence="default">
        {styles}
      </style>
      <figcaption className="flex h-9 items-center gap-3 border-b bg-muted pr-1.5 pl-4">
        <span className="truncate font-mono text-xs" title={file}>
          {file}
        </span>
        <span className="flex shrink-0 gap-2 text-xs font-medium tabular-nums">
          <span className="text-green-ink">
            <span aria-hidden="true">+</span>
            {added}
            <span className="sr-only"> lines added</span>
          </span>
          <span className="text-red-ink">
            <span aria-hidden="true">−</span>
            {removed}
            <span className="sr-only"> lines removed</span>
          </span>
        </span>
        <span className="ml-auto hidden rounded-md @3xl:flex" role="group" aria-label="View">
          <ViewButton name="Side by side" pressed={view === "split"} onClick={() => setView("split")} path="M3 5h18v14H3zM12 5v14" />
          <ViewButton name="One column" pressed={view === "unified"} onClick={() => setView("unified")} path="M3 5h18v14H3zM3 12h18" />
        </span>
      </figcaption>

      <div translate="no" className="py-1 font-mono text-xs/5.5 [tab-size:2]">
        {changes.length === 0 && <p className="px-4 py-3 font-sans text-sm text-muted-foreground">Nothing changed</p>}
        {changes.length > 0 &&
          parts.map((part, index) =>
            part.kind === "same" ? (
              <Same
                key={`same ${part.before}`}
                part={part}
                colors={colors}
                top={index === 0 ? 0 : context}
                bottom={index === parts.length - 1 ? 0 : context}
              />
            ) : (
              <ChangeBlock
                key={`change ${part.id}`}
                part={part}
                colors={colors}
                name={`Change ${part.id + 1} of ${changes.length}`}
                answer={answers[part.id]}
                controls={
                  onReview && (
                    <Controls name={`Change ${part.id + 1} of ${changes.length}`} answer={answers[part.id]} onAnswer={(value) => answer(part.id, value)} />
                  )
                }
              />
            ),
          )}
      </div>

      {onReview && changes.length > 0 && (
        <div
          ref={bar}
          tabIndex={-1}
          className="sticky bottom-0 z-1 flex flex-wrap items-center justify-between gap-2 border-t bg-card p-2 -outline-offset-2 outline-ring focus-visible:outline-2"
        >
          <p role="status" className="px-2 text-xs text-muted-foreground tabular-nums">
            {left ? `${left} of ${changes.length} ${changes.length === 1 ? "change" : "changes"} left` : "All changes have an answer"}
          </p>
          <div className="ms-auto flex gap-2">
            {left ? (
              <>
                <Button size="sm" variant="ghost" onClick={() => saveAll(answerAll(changes, answers, "rejected"))}>
                  Reject all
                </Button>
                <Button size="sm" onClick={() => saveAll(answerAll(changes, answers, "accepted"))}>
                  Accept all
                </Button>
              </>
            ) : (
              <Button size="sm" variant="ghost" onClick={() => saveAll(none)}>
                Start over
              </Button>
            )}
          </div>
        </div>
      )}
    </figure>
  );
}

/** Answers the rest. Answers that were given before stay. */
function answerAll(changes: Change[], answers: Record<number, DiffAnswer>, value: DiffAnswer) {
  return Object.fromEntries(changes.map(({ id }) => [id, answers[id] ?? value]));
}

function ViewButton({ name, pressed, path, onClick }: { name: string; pressed: boolean; path: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={name}
      title={name}
      aria-pressed={pressed}
      onClick={onClick}
      className="grid size-7 cursor-pointer place-items-center rounded-(--radius-button) text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 aria-pressed:bg-accent aria-pressed:text-foreground"
    >
      <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
      </svg>
    </button>
  );
}

function Controls({ name, answer, onAnswer }: { name: string; answer?: DiffAnswer; onAnswer: (answer?: DiffAnswer) => void }) {
  return (
    <div
      role="group"
      aria-label={name}
      // A held key must not answer one change after the other.
      onKeyDown={(event) => event.repeat && event.key !== "Tab" && event.preventDefault()}
      className="flex h-10 items-center justify-end gap-1.5 bg-muted px-2 font-sans"
    >
      <span className="me-auto ps-2 text-xs text-muted-foreground">{answer ? (answer === "accepted" ? "Accepted" : "Rejected") : name}</span>
      {answer ? (
        <Button variant="ghost" className={small} onClick={() => onAnswer(undefined)}>
          Undo
        </Button>
      ) : (
        <>
          <Button variant="secondary" className={cn(small, "order-1")} onClick={() => onAnswer("accepted")}>
            <Sign path="m5 12.5 4.5 4.5L19 7.5" />
            Accept
          </Button>
          <Button variant="ghost" className={small} onClick={() => onAnswer("rejected")}>
            <Sign path="M17 7 7 17M7 7l10 10" />
            Reject
          </Button>
        </>
      )}
    </div>
  );
}

const small = "h-7 gap-1.5 px-2.5 text-xs pointer-coarse:h-9";

function Sign({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-3.5">
      <path d={path} />
    </svg>
  );
}

/** Long parts are not drawn until they are near the screen. */
const lazy = "[contain-intrinsic-size:auto_20rem] [content-visibility:auto]";

// Side by side is only CSS, so it follows the width of the place it is in. Both columns are always there, and each line
// knows its row. In one column, removed lines have no number, so the numbers only go up. After an answer, the lines that lost fold away in one column, and are crossed out side by side.
const styles = `
.diff-line { display: grid; transition: grid-template-rows 300ms cubic-bezier(0.16, 1, 0.3, 1), opacity 300ms, visibility 300ms, background-color 300ms }
.diff-line > div { min-height: 0; overflow: hidden }
.diff-copy { display: none }
.diff-old .diff-number { visibility: hidden }
[data-answer] :is(.diff-line, .diff-word) { background-color: transparent; text-decoration: none }
[data-answer] .diff-sign { opacity: 0 }
:is([data-answer=accepted] .diff-old, [data-answer=rejected] .diff-new) { grid-template-rows: 0fr; opacity: 0; visibility: hidden }
@container (min-width: 48rem) {
  [data-view=split] .diff-lines { grid-template-columns: 1fr 1fr; background: linear-gradient(var(--border) 0 0) 50% 0 / 1px 100% no-repeat }
  [data-view=split] .diff-line { grid-row: var(--row); grid-column: 1 }
  [data-view=split] .diff-new { grid-column: 2 }
  [data-view=split] .diff-copy { display: grid }
  [data-view=split] .diff-old .diff-number { visibility: visible }
  [data-view=split] :is([data-answer=accepted] .diff-old, [data-answer=rejected] .diff-new) { grid-template-rows: 1fr; opacity: 1; visibility: visible; color: var(--muted-foreground) }
  [data-view=split] :is([data-answer=accepted] .diff-old, [data-answer=rejected] .diff-new) :is(ins, del) { text-decoration: line-through }
}
@media (prefers-reduced-motion: reduce) { .diff-line { transition: none } }`;

const place = (row: number) => ({ "--row": row + 1 }) as ComponentProps<"div">["style"];

interface CodeLineProps {
  text: string;
  number: number;
  sign?: "+" | "−";
  as?: "ins" | "del" | "span";
  children: ReactNode;
}

/** The number and the sign are drawn with CSS, so they are not part of the text people copy. */
function CodeLine({ number, sign, text, as: Tag = "span", children }: CodeLineProps) {
  // A line that does not fit goes on a little further in than it starts.
  const inset = `${/^\s*/.exec(text)![0].replaceAll("\t", "  ").length + 2}ch`;
  return (
    <div className="grid grid-cols-[3.25rem_1.25rem_minmax(0,1fr)] pr-3">
      <span
        aria-hidden="true"
        data-text={number + 1}
        className="diff-number pr-3 text-right text-xs/5.5 text-muted-foreground tabular-nums select-none before:content-[attr(data-text)]"
      />
      <span
        aria-hidden="true"
        data-text={sign}
        className={cn("diff-sign font-medium transition-opacity select-none before:content-[attr(data-text)]", sign === "+" ? "text-green-ink" : "text-red-ink")}
      />
      <Tag style={{ paddingLeft: inset, textIndent: `-${inset}` }} className="wrap-anywhere whitespace-pre-wrap no-underline">
        {children}
        {"\n"}
      </Tag>
    </div>
  );
}

const Same = memo(function Same({ part, colors, top, bottom }: { part: Extract<DiffPart, { kind: "same" }>; colors: Colors; top: number; bottom: number }) {
  const [open, setOpen] = useState(false);
  // Files end with a line break. The empty line after it is not worth a row.
  const count = part.lines.length - (bottom === 0 && part.lines[part.lines.length - 1] === "" ? 1 : 0);
  const hidden = count - top - bottom;
  // Folding two or three lines would save nothing.
  const folds = !open && hidden > 3;
  const show = (from: number, to: number) => <SameLines part={part} colors={colors} from={from} to={to} />;

  if (open) {
    return (
      // The button that opened the lines is gone, so the lines take the focus.
      <div ref={focusOnce} tabIndex={-1} role="group" aria-label="Unchanged lines" className="outline-none">
        {show(0, count)}
      </div>
    );
  }
  if (!folds) return show(0, count);
  return (
    <>
      {show(0, top)}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="my-1 flex h-8 w-full cursor-pointer items-center gap-2 border-y bg-background/50 pl-[2.1rem] text-left font-sans text-xs text-muted-foreground -outline-offset-2 outline-ring transition-colors first:mt-0 first:border-t-0 last:mb-0 last:border-b-0 hover:text-foreground focus-visible:outline-2"
      >
        <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m7 15 5 5 5-5M7 9l5-5 5 5" />
        </svg>
        <span className="pl-1">Show {hidden} unchanged lines</span>
      </button>
      {show(count - bottom, count)}
    </>
  );
});

function focusOnce(element: HTMLElement | null) {
  element?.focus({ preventScroll: true });
}

function SameLines({ part, colors, from, to }: { part: Extract<DiffPart, { kind: "same" }>; colors: Colors; from: number; to: number }) {
  if (from === to) return null;
  return (
    <div className={cn("diff-lines grid text-muted-foreground", to - from > 40 && lazy)}>
      {part.lines.slice(from, to).map((line, index) => (
        <Fragment key={from + index}>
          {/* The old side is a second copy of the same words, so it is only there for the eyes. */}
          <div aria-hidden="true" style={place(index)} className="diff-line diff-copy select-none">
            <CodeLine text={line} number={part.before + from + index}>
              <DiffText text={line} colors={colors.before[part.before + from + index]} />
            </CodeLine>
          </div>
          <div style={place(index)} className="diff-line diff-new">
            <CodeLine text={line} number={part.after + from + index}>
              <DiffText text={line} colors={colors.after[part.after + from + index]} />
            </CodeLine>
          </div>
        </Fragment>
      ))}
    </div>
  );
}

/** A change with more lines than this starts folded, so a rewritten file cannot slow down the page. */
const longChange = 200;

interface ChangeBlockProps {
  part: Change;
  colors: Colors;
  name: string;
  answer?: DiffAnswer;
  controls: ReactNode;
}

function ChangeBlock({ part, colors, name, answer, controls }: ChangeBlockProps) {
  const [all, setAll] = useState(false);
  const long = Math.max(part.removed.length, part.added.length);
  return (
    <div data-change={part.id} data-answer={answer} role="group" aria-label={`${name}: ${part.removed.length} lines removed, ${part.added.length} added`}>
      {controls}
      <ChangeLines part={part} colors={colors} limit={all ? long : longChange} />
      {!all && long > longChange && (
        <button
          type="button"
          onClick={() => setAll(true)}
          className="h-8 w-full cursor-pointer pl-[4.5rem] text-left font-sans text-xs text-muted-foreground -outline-offset-2 outline-ring hover:text-foreground focus-visible:outline-2"
        >
          Show the whole change, {long} lines
        </button>
      )}
    </div>
  );
}

const ChangeLines = memo(function ChangeLines({ part, colors, limit }: { part: Change; colors: Colors; limit: number }) {
  const { removed, added } = part;
  // The first removed line belongs to the first added line, and so on.
  const words = removed.map((line, index) => (index < limit && added[index] !== undefined ? diffWords(line, added[index]) : undefined));
  return (
    <div className={cn("diff-lines grid", limit > longChange && lazy)}>
      {removed.slice(0, limit).map((line, index) => (
        <div key={`-${index}`} style={place(index)} className="diff-line diff-old bg-[color-mix(in_oklab,var(--red-soft)_45%,var(--card))]">
          <CodeLine as="del" text={line} sign="−" number={part.before + index}>
            <DiffText text={line} colors={colors.before[part.before + index]} pieces={words[index]?.before} className="bg-red-soft text-red-ink line-through" />
          </CodeLine>
        </div>
      ))}
      {added.slice(0, limit).map((line, index) => (
        <div key={`+${index}`} style={place(index)} className="diff-line diff-new bg-[color-mix(in_oklab,var(--green-soft)_45%,var(--card))]">
          <CodeLine as="ins" text={line} sign="+" number={part.after + index}>
            <DiffText text={line} colors={colors.after[part.after + index]} pieces={words[index]?.after} className="bg-green-soft text-green-ink" />
          </CodeLine>
        </div>
      ))}
    </div>
  );
});
