"use client";

import { type ComponentProps, memo, type ReactNode, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { type CodeLine, createHighlighter, type TokenKind } from "@/components/presets/code-block-highlight";
import { ScrollFade } from "@/components/presets/scroll-fade";
import { cn } from "@/lib/utils";

/** Line numbers, starting at 1: [3, 4, 5] or "3-5, 9". */
export type LineNumbers = number[] | string;

export interface CodeBlockProps extends Omit<ComponentProps<"figure">, "title" | "children"> {
  code: string;
  /** Such as "tsx", "json", "css", "html", "bash", "python" or "diff". Other languages show without colors. */
  lang?: string;
  /** The file name or a short name, above the code. */
  title?: string;
  /** Shows line numbers. */
  lines?: boolean;
  /** Lines to point out. */
  highlight?: LineNumbers;
  /** Lines that are new. */
  added?: LineNumbers;
  /** Lines that are gone. The copy button leaves them out. */
  removed?: LineNumbers;
  /** Breaks long lines instead of scrolling sideways. */
  wrap?: boolean;
  /** Folds code that is longer than this. Use Infinity to always show all of it. */
  maxLines?: number;
  /** More buttons, next to the copy button. */
  actions?: ReactNode;
}

type Mark = "added" | "removed" | "highlight";

const bands: Record<Mark, string> = {
  highlight: "bg-[color-mix(in_oklab,var(--chosen)_55%,var(--card))]",
  added: "bg-[color-mix(in_oklab,var(--green-soft)_55%,var(--card))]",
  removed: "bg-[color-mix(in_oklab,var(--red-soft)_55%,var(--card))]",
};

const tones: Record<TokenKind, string> = {
  plain: "",
  name: "text-blue-ink",
  number: "text-orange-ink",
  keyword: "text-purple-ink",
  string: "text-green-ink",
  punctuation: "text-muted-foreground",
  comment: "text-muted-foreground italic",
};

function toSet(lines: LineNumbers = []) {
  if (typeof lines !== "string") return new Set(lines);
  const found = new Set<number>();
  for (const [, from, to = from] of lines.matchAll(/(\d+)(?:\s*-\s*(\d+))?/g)) {
    for (let line = Number(from); line <= Number(to); line++) found.add(line);
  }
  return found;
}

interface LineProps {
  line: CodeLine;
  number?: number;
  /** The + or - in front of a line. */
  sign?: string;
  mark?: Mark;
  wrap: boolean;
}

// Lines that did not change keep their identity, so new code only draws new lines.
const Line = memo(function Line({ line, number, sign, mark, wrap }: LineProps) {
  const Tag = mark === "added" ? "ins" : mark === "removed" ? "del" : mark === "highlight" ? "mark" : "span";
  return (
    <Tag
      className={cn(
        "relative flex bg-card pr-4 text-inherit no-underline",
        mark && "before:absolute before:inset-y-0 before:left-0 before:z-1 before:w-0.75",
        mark && bands[mark],
        mark === "highlight" && "before:bg-primary",
        mark === "added" && "before:bg-success",
        mark === "removed" && "before:bg-destructive",
      )}
    >
      {/* The numbers and signs are drawn with CSS, so they are not part of the text people select. */}
      <span
        aria-hidden="true"
        data-number={number}
        data-sign={sign}
        className={cn(
          "sticky left-0 flex shrink-0 bg-inherit text-muted-foreground select-none",
          number === undefined ? "w-4" : "pl-4 before:w-(--digits) before:text-right before:content-[attr(data-number)] after:w-4",
          sign !== undefined && "after:w-6 after:text-center after:font-medium after:content-[attr(data-sign)]",
          mark === "added" && "after:text-green-ink",
          mark === "removed" && "after:text-red-ink",
          sign !== undefined && number === undefined && "w-7 pl-1",
        )}
      />
      <span className={cn("min-w-0 flex-1", wrap && "wrap-anywhere whitespace-pre-wrap")}>
        {line.tokens.map(({ kind, text }, index) =>
          tones[kind] ? (
            <span key={index} className={tones[kind]}>
              {text}
            </span>
          ) : (
            text
          ),
        )}
        {"\n"}
      </span>
    </Tag>
  );
});

export function CodeBlock({
  code,
  lang,
  title,
  lines: showNumbers = false,
  highlight,
  added,
  removed,
  wrap = false,
  maxLines = 24,
  actions,
  className,
  ref,
  ...props
}: CodeBlockProps) {
  const id = useId();
  const root = useRef<HTMLElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  const [open, setOpen] = useState(false);
  const [highlightCode] = useState(createHighlighter);
  const lines = highlightCode(code, lang);

  const marks: [Mark, Set<number>][] = [
    ["added", toSet(added)],
    ["removed", toSet(removed)],
    ["highlight", toSet(highlight)],
  ];
  const isDiff = lang === "diff";
  const hasSigns = marks[0][1].size + marks[1][1].size > 0;
  function markOf(line: CodeLine, number: number) {
    if (isDiff && /^\+(?!\+\+)/.test(line.text)) return "added";
    if (isDiff && /^-(?!--)/.test(line.text)) return "removed";
    return marks.find(([, numbers]) => numbers.has(number))?.[0];
  }

  const isLong = lines.length > maxLines;
  const copy = (
    <div className="flex shrink-0 items-center gap-1">
      {actions}
      <CopyCode
        text={() =>
          marks[1][1].size ? lines.flatMap(({ text }, index) => (marks[1][1].has(index + 1) ? [] : [text])).join("\n") : code
        }
        // When the browser blocks copying, the code is selected so people can copy it themselves.
        onBlocked={() => {
          const element = document.getElementById(id);
          if (element) getSelection()?.selectAllChildren(element);
        }}
      />
    </div>
  );

  return (
    <figure
      ref={root}
      data-slot="code-block"
      dir="ltr"
      // Clip, not hidden: the file name and the fold button stay in view while long code scrolls past.
      className={cn("@container relative w-full min-w-0 overflow-clip rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-left text-card-foreground", className)}
      {...props}
    >
      {title ? (
        <figcaption className="sticky top-0 z-3 flex h-10 items-center justify-between gap-3 border-b bg-muted pr-1.5 pl-4">
          <span className="truncate font-mono text-xs text-muted-foreground" title={title}>
            {title}
          </span>
          {copy}
        </figcaption>
      ) : (
        // In a narrow box the button gets a line of its own, so it never covers the code.
        <div className="absolute top-1.5 right-1.5 z-3 rounded-md bg-card @max-md:static @max-md:flex @max-md:items-center @max-md:justify-between @max-md:pt-1 @max-md:pr-1.5 @max-md:pl-4">
          <span className="font-mono text-xs text-muted-foreground @md:hidden">{lang}</span>
          {copy}
        </div>
      )}
      <ScrollFade />
      <div className="relative overflow-hidden">
        {/* The sides of long code fade. These bands lie behind it and do not, so a marked line reaches the edge. */}
        {!wrap &&
          lines.map((line, index) => {
            const mark = markOf(line, index + 1);
            return mark && <span key={index} aria-hidden="true" className={cn("absolute inset-x-0 mt-3 h-6", bands[mark], !title && "@max-md:mt-0")} style={{ top: `${index * 1.5}rem` }} />;
          })}
        <pre
          data-scroll-fade=""
          role="group"
          aria-label={title ?? "Code"}
          tabIndex={0}
          translate="no"
          className={cn(
            "relative overflow-x-auto overflow-y-hidden py-3 font-mono text-xs leading-6 [scrollbar-width:thin] [tab-size:2]",
            !title && "@max-md:pt-0",
            "-outline-offset-2 outline-ring focus-visible:outline-2",
            "transition-[height] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] [interpolate-size:allow-keywords] motion-reduce:transition-none",
          )}
          style={{
            ["--digits" as string]: `${String(lines.length).length}ch`,
            height: isLong && !open ? `calc(${maxLines} * 1.5rem + 0.75rem)` : isLong ? "auto" : undefined,
          }}
        >
          <code id={id} className={cn("block", !wrap && "w-max min-w-full")}>
            {lines.map((line, index) => {
              const mark = markOf(line, index + 1);
              return (
                <Line
                  key={index}
                  line={line}
                  number={showNumbers ? index + 1 : undefined}
                  sign={hasSigns ? (mark === "added" ? "+" : mark === "removed" ? "−" : "") : undefined}
                  mark={mark}
                  wrap={wrap}
                />
              );
            })}
          </code>
        </pre>
      </div>
      {isLong && (
        <div className={cn("z-2 bg-card", open ? "sticky bottom-0 border-t" : "relative")}>
          {!open && <div className="pointer-events-none absolute inset-x-0 bottom-full h-16 bg-linear-to-t from-card" />}
          <button
            type="button"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => {
              // Closing from far down would leave people somewhere below the code.
              if (open && root.current && root.current.getBoundingClientRect().top < 0) root.current.scrollIntoView({ block: "start" });
              setOpen(!open);
            }}
            className="flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 text-xs text-muted-foreground tabular-nums -outline-offset-2 outline-ring transition-colors hover:text-foreground focus-visible:outline-2"
          >
            {open ? "Show less" : `Show all ${lines.length} lines`}
            <Icon className={cn("size-3.5 transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")}>
              <path d="m6 9 6 6 6-6" />
            </Icon>
          </button>
        </div>
      )}
    </figure>
  );
}

function CopyCode({ text, onBlocked }: { text: () => string; onBlocked: () => void }) {
  const [message, setMessage] = useState("");
  const copied = message === "Copied";

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 2000);
    return () => clearTimeout(timer);
  }, [message]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text());
      setMessage("Copied");
    } catch {
      onBlocked();
      setMessage("The browser blocked copying. The code is selected, so you can copy it with the keyboard.");
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label="Copy code"
        onClick={copy}
        className="grid size-8 cursor-pointer place-items-center rounded-(--radius-button) text-muted-foreground outline-ring transition-[color,background-color,scale] *:col-start-1 *:row-start-1 hover:bg-secondary hover:text-foreground focus-visible:outline-2 active:scale-90 motion-reduce:transition-none"
      >
        <Icon className={cn("size-4 transition-[opacity,scale] duration-200 motion-reduce:transition-none", copied && "scale-50 opacity-0")}>
          <rect x="9" y="9" width="12" height="12" rx="2.5" />
          <path d="M5.5 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v.5" />
        </Icon>
        <Icon className={cn("size-4 text-success transition-opacity duration-150 motion-reduce:transition-none", !copied && "opacity-0")}>
          {/* The check is drawn, not swapped in. */}
          <path
            d="M20 6 9 17l-5-5"
            pathLength={1}
            strokeDasharray="1 2"
            className={cn("motion-reduce:transition-none", copied && "transition-[stroke-dashoffset] duration-300 ease-out")}
            strokeDashoffset={copied ? 0 : 1}
          />
        </Icon>
      </button>
      <span role="status" className="sr-only">
        {message}
      </span>
    </>
  );
}

function Icon({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}
