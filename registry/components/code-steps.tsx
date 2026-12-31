"use client";

import { type ComponentProps, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { createHighlighter, type TokenKind } from "@/components/presets/code-block-highlight";
import { type CodePiece, newLines, toPieces } from "@/components/presets/code-steps-match";
import { CopyButton } from "@/components/presets/copy-button";
import { ScrollFade } from "@/components/presets/scroll-fade";
import { cn } from "@/lib/utils";

export interface CodeStep {
  /** What this step does, in a few words. */
  title: string;
  /** One or two sentences more. */
  text?: ReactNode;
  /** All of the code at this step, not only the new lines. */
  code: string;
}

export interface CodeStepsProps extends Omit<ComponentProps<"section">, "title" | "children"> {
  steps: CodeStep[];
  /** Such as "tsx", "json", "css", "html", "bash" or "python". */
  lang?: string;
  /** The file name, above the code. */
  title?: string;
  /** The step to show, starting at 0. Use it with onStepChange. */
  step?: number;
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  /** Longer code scrolls, and each step scrolls to its new lines. */
  maxLines?: number;
}

const tones: Record<TokenKind, string> = {
  plain: "",
  name: "text-blue-ink",
  number: "text-orange-ink",
  keyword: "text-purple-ink",
  string: "text-green-ink",
  punctuation: "text-muted-foreground",
  comment: "text-muted-foreground italic",
};

const lineHeight = 24;
const ease = "cubic-bezier(0.3, 0, 0.1, 1)";
const trim = (code: string) => code.replace(/^(?:[ \t]*\r?\n)+|\s+$/g, "");

/** Code that is built up step by step. What stays moves to its new place, so people see what changed. */
export function CodeSteps({ steps, lang, title, step, defaultStep = 0, onStepChange, maxLines = 18, className, ...props }: CodeStepsProps) {
  const [own, setOwn] = useState(defaultStep);
  const at = Math.min(Math.max(step ?? own, 0), Math.max(steps.length - 1, 0));
  const [moved, setMoved] = useState(false);
  function go(to: number) {
    if (to === at || to < 0 || to >= steps.length) return;
    setMoved(true);
    setOwn(to);
    onStepChange?.(to);
  }

  // With many steps the list scrolls, and the current one stays in the middle.
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const item = list.current?.children[at];
    if (moved && list.current && item instanceof HTMLElement)
      list.current.scrollTo({ top: item.offsetTop - list.current.clientHeight / 2 + 40, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [at, moved]);

  const codes = steps.map(({ code }) => trim(code));
  const code = codes[at] ?? "";
  const tallest = Math.max(1, ...codes.map((text) => text.split("\n").length));
  const fresh = at > 0 ? newLines(codes[at - 1], code) : [];

  return (
    <section
      data-slot="code-steps"
      aria-label={title ? `${title}, step by step` : "Code, step by step"}
      className={cn("@container/code-steps w-full min-w-0 overflow-clip rounded-2xl border border-transparent bg-card shadow-(--shadow-box) text-sm text-card-foreground", className)}
      {...props}
    >
      <div className="relative flex flex-col-reverse @2xl/code-steps:min-h-80 @2xl/code-steps:flex-row @2xl/code-steps:ps-72">
        {/* Beside the code this column takes the height of the code, so a longer text never moves the page. */}
        <div className="flex flex-col border-t @2xl/code-steps:absolute @2xl/code-steps:inset-y-0 @2xl/code-steps:start-0 @2xl/code-steps:w-72 @2xl/code-steps:border-t-0 @2xl/code-steps:border-e">
          <ol ref={list} className="relative hidden min-h-0 flex-col gap-0.5 overflow-y-auto p-2 [scrollbar-width:thin] @2xl/code-steps:flex">
            {steps.map(({ title: name, text }, index) => (
              <li key={index}>
                <button
                  type="button"
                  aria-current={index === at ? "step" : undefined}
                  onClick={() => go(index)}
                  className="group/step flex w-full cursor-pointer gap-3 rounded-lg p-2.5 text-start text-muted-foreground -outline-offset-2 outline-ring transition-colors hover:text-foreground focus-visible:outline-2 aria-[current]:bg-muted aria-[current]:text-foreground motion-reduce:transition-none"
                >
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-secondary text-xs font-medium text-secondary-foreground tabular-nums transition-colors group-aria-[current]/step:bg-primary group-aria-[current]/step:text-primary-foreground motion-reduce:transition-none">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium wrap-anywhere">{name}</span>
                    {text && (
                      <span className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-300 ease-out group-aria-[current]/step:grid-rows-[1fr] group-aria-[current]/step:opacity-100 motion-reduce:transition-none">
                        <span className="overflow-hidden text-muted-foreground group-not-aria-[current]/step:invisible">
                          <span className="block pt-1">{text}</span>
                        </span>
                      </span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          {/* All texts are in the same place, so the buttons below never move. */}
          <div className="grid p-4 pb-0 @2xl/code-steps:hidden">
            {steps.map(({ title: name, text }, index) => (
              <div key={index} className={cn("transition-opacity duration-200 [grid-area:1/1] motion-reduce:transition-none", index !== at && "invisible opacity-0")}>
                <p className="font-medium wrap-anywhere">{name}</p>
                {text && <div className="mt-1 text-muted-foreground">{text}</div>}
              </div>
            ))}
          </div>
          <div className="mt-auto flex items-center gap-1 p-2 ps-4">
            <span className="me-auto text-xs text-muted-foreground tabular-nums">
              Step {at + 1} of {steps.length}
            </span>
            <Arrow label="Step back" path="m15 18-6-6 6-6" disabled={at === 0} onClick={() => go(at - 1)} />
            <Arrow label="Next step" path="m9 18 6-6-6-6" disabled={at >= steps.length - 1} onClick={() => go(at + 1)} />
          </div>
          <span role="status" className="sr-only">
            {moved && steps[at] ? `Step ${at + 1}: ${steps[at].title}` : ""}
          </span>
        </div>
        <div dir="ltr" className="flex min-w-0 flex-1 flex-col text-left">
          <div className="flex h-10 shrink-0 items-center justify-between gap-3 border-b pr-1.5 pl-4">
            <span className="truncate font-mono text-xs text-muted-foreground" title={title}>
              {title}
            </span>
            <CopyButton value={code} aria-label="Copy the code of this step" className="size-8" />
          </div>
          <Code key={lang} code={code} lang={lang} fresh={fresh} label={title ?? "Code"} rows={Math.min(tallest, maxLines)} digits={String(tallest).length} />
        </div>
      </div>
    </section>
  );
}

interface CodeProps {
  code: string;
  lang?: string;
  /** The new lines, starting at 0. */
  fresh: number[];
  label: string;
  rows: number;
  digits: number;
}

function Code({ code, lang, fresh, label, rows, digits }: CodeProps) {
  const [highlight] = useState(createHighlighter);
  const [shown, setShown] = useState<{ code: string; lines: CodePiece[][]; before?: CodePiece[][] }>(() => ({ code, lines: toPieces(highlight(code, lang)) }));
  if (shown.code !== code) setShown({ code, lines: toPieces(highlight(code, lang), shown.lines), before: shown.lines });

  const scroller = useRef<HTMLPreElement>(null);
  const now = useRef<HTMLElement>(null);
  const then = useRef<HTMLSpanElement>(null);
  const stays = new Set(shown.lines.flat().map(({ id }) => id));
  // Lines that follow each other share one mark.
  const marks = fresh.filter((line) => !fresh.includes(line - 1)).map((from) => {
    let to = from;
    while (fresh.includes(to + 1)) to++;
    return { from, count: to - from + 1 };
  });

  useLayoutEffect(() => {
    if (!shown.before || !now.current || !then.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const old = new Map([...then.current.querySelectorAll<HTMLElement>("[data-piece]")].map((piece) => [piece.dataset.piece, piece]));
    // Everything is measured before anything moves. The old code still lies below, so its places are exact.
    const moves = [...now.current.querySelectorAll<HTMLElement>("[data-piece]")].map((piece) => {
      const from = old.get(piece.dataset.piece);
      if (!from) return { piece };
      // A piece that is still on its way goes on from where it is.
      const [x = 0, y = 0] = getComputedStyle(piece).translate.split(" ").map((part) => parseFloat(part) || 0);
      return { piece, x: x + from.offsetLeft - piece.offsetLeft, y: y + from.offsetTop - piece.offsetTop };
    });
    for (const { piece, x, y } of moves) {
      if (x === undefined) {
        piece.animate({ opacity: [0, 1] }, { duration: 200, delay: 200, easing: "ease-out", fill: "backwards" });
        continue;
      }
      piece.getAnimations().forEach((animation) => animation.id === "move" && animation.cancel());
      if (x || y) piece.animate({ translate: [`${x}px ${y}px`, "0px 0px"] }, { id: "move", duration: 350, easing: ease });
    }
    for (const [id, piece] of old) if (!stays.has(Number(id))) piece.animate({ opacity: [1, 0] }, { duration: 120, easing: "ease-out" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once for each change of the code
  }, [shown]);

  const first = marks[0]?.from ?? 0;
  const end = marks[0] ? first + marks[0].count : 0;
  useEffect(() => {
    const box = scroller.current;
    if (!shown.before || !box) return;
    const isSeen = first * lineHeight >= box.scrollTop && end * lineHeight <= box.scrollTop + box.clientHeight - lineHeight;
    if (isSeen) return;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ top: (first - 2) * lineHeight, behavior: smooth ? "smooth" : "auto" });
  }, [shown, first, end]);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      {/* The sides of long code fade. These bands lie behind it and do not, so a marked line reaches the edge. */}
      {marks.map(({ from, count }) => (
        <span
          key={`${code.length} ${from}`}
          aria-hidden="true"
          className="absolute inset-x-0 mt-3 translate-y-[var(--moved,0px)] border-l-3 border-primary bg-[color-mix(in_oklab,var(--chosen)_45%,var(--card))] transition-opacity delay-200 duration-200 motion-reduce:transition-none starting:opacity-0"
          style={{ top: from * lineHeight, height: count * lineHeight }}
        />
      ))}
      <pre
        ref={scroller}
        role="group"
        aria-label={label}
        tabIndex={0}
        translate="no"
        data-scroll-fade=""
        onScroll={({ currentTarget }) => currentTarget.parentElement?.style.setProperty("--moved", `${-currentTarget.scrollTop}px`)}
        className="relative flex-1 overflow-auto overscroll-x-contain py-3 font-mono text-xs -outline-offset-2 @2xl/code-steps:text-xs outline-ring [scrollbar-width:thin] [tab-size:2] focus-visible:outline-2"
        style={{ lineHeight: `${lineHeight}px`, height: rows * lineHeight + 24, flexBasis: "auto" }}
      >
        <ScrollFade />
        <span className="relative flex w-max min-w-full">
          <span aria-hidden="true" className="relative w-(--digits) shrink-0 px-2 text-right [--pad:1rem] @2xl/code-steps:px-4 @2xl/code-steps:[--pad:2rem] text-muted-foreground select-none" style={{ ["--digits" as string]: `calc(${digits}ch + var(--pad))` }}>
            {shown.lines.map((_, index) => (
              <span key={index} data-number={index + 1} className="block before:content-[attr(data-number)]" />
            ))}
          </span>
          <span className="relative block flex-1 pr-2 @2xl/code-steps:pr-4">
            <code ref={now}>
              <Lines lines={shown.lines} />
            </code>
            {shown.before && (
              <span ref={then} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none motion-reduce:hidden">
                <Lines lines={shown.before} ghost />
              </span>
            )}
          </span>
        </span>
      </pre>
    </div>
  );
}

function Lines({ lines, ghost }: { lines: CodePiece[][]; ghost?: boolean }) {
  // One flat list, so a piece that goes to another line is still the same element.
  return lines.flatMap((line, index) => [
    ...line.map(({ id, text, kind }) =>
      id === undefined ? (
        text
      ) : (
        <span key={id} data-piece={id} className={cn("inline-block", tones[kind], ghost && "opacity-0")}>
          {text}
        </span>
      ),
    ),
    index < lines.length - 1 ? "\n" : "",
  ]);
}

function Arrow({ label, path, disabled, onClick }: { label: string; path: string; disabled: boolean; onClick: () => void }) {
  return (
    // It can still have focus at the end, so somebody who steps with the keyboard does not lose their place.
    <Button variant="ghost" size="icon" className="size-8" aria-label={label} disabled={disabled} focusableWhenDisabled onClick={onClick}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:-scale-x-100">
        <path d={path} />
      </svg>
    </Button>
  );
}
