"use client";

import { type ComponentProps, Fragment, type ReactNode, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { createHighlighter, type TokenKind } from "@/components/presets/code-block-highlight";
import { CopyButton } from "@/components/presets/copy-button";
import { IconMorph } from "@/components/presets/icon-morph";
import { cn } from "@/lib/utils";

export interface TerminalCommand {
  command: string;
  /** One entry for each line. Use <TerminalLine> for a line with a tone. */
  output?: ReactNode[];
  /** How long the command works before its output comes, in milliseconds. */
  wait?: number;
}

export interface TerminalProps extends Omit<ComponentProps<"figure">, "title" | "children"> {
  commands: TerminalCommand[];
  /** The folder or a short name, above the commands. */
  title?: string;
  /** The sign in front of each command. */
  prompt?: string;
  /** Plays once when people see it. With false everything is there from the start, and people can still play it. */
  autoPlay?: boolean;
}

const tones: Record<TokenKind, string> = {
  plain: "",
  name: "text-blue-ink",
  number: "text-orange-ink",
  keyword: "text-purple-ink",
  string: "text-green-ink",
  punctuation: "text-muted-foreground",
  comment: "text-muted-foreground",
};

// What is not there yet is already laid out, so nothing moves and screen readers get all of it.
const later = "opacity-0 motion-reduce:opacity-100 print:opacity-100";

/** Commands and what they answer. The typing plays once. */
export function Terminal({ commands, title = "Terminal", prompt = "$", autoPlay = true, className, ref, ...props }: TerminalProps) {
  // Each letter and each line of output is one tick. This is the wait before each of them.
  const starts: number[] = [];
  const waits: number[] = [];
  for (const { command, output = [], wait = 500 } of commands) {
    starts.push(waits.length);
    const pace = Math.min(45, 1600 / command.length);
    waits.push(...Array.from(command, (letter, index) => (index ? (letter === " " ? pace * 2 : pace) : 700)));
    waits.push(...output.map((_, index) => (index ? 80 : 250 + wait)));
  }
  const total = waits.length;

  const [tick, setTick] = useState(autoPlay ? 0 : total);
  const [paused, setPaused] = useState(false);
  const [seen, setSeen] = useState(false);
  const isDone = tick >= total;
  const wait = waits[tick];

  const root = useRef<HTMLElement>(null);
  const isFollowing = useRef(autoPlay);
  useImperativeHandle(ref, () => root.current!, []);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setSeen(entry.isIntersecting);
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        isFollowing.current = false;
        setTick(Infinity);
      },
      { threshold: 0.3 },
    );
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isDone || paused || !seen) return;
    const timer = setTimeout(() => setTick(tick + 1), wait);
    return () => clearTimeout(timer);
  }, [tick, wait, isDone, paused, seen]);

  // Long output scrolls along, until people scroll themselves.
  const box = useRef<HTMLPreElement>(null);
  useEffect(() => {
    if (!isFollowing.current || !box.current) return;
    const lines = box.current.querySelectorAll<HTMLElement>("[data-shown=true]");
    const last = lines[lines.length - 1];
    if (last) box.current.scrollTop = Math.max(box.current.scrollTop, last.offsetTop + last.offsetHeight + 16 - box.current.clientHeight);
  }, [tick]);

  function press() {
    setSeen(true);
    setPaused(!isDone && !paused);
    if (!isDone) return;
    isFollowing.current = true;
    if (box.current) box.current.scrollTop = 0;
    setTick(0);
  }

  return (
    <figure
      ref={root}
      data-slot="terminal"
      dir="ltr"
      className={cn("w-full min-w-0 overflow-clip rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-left text-card-foreground", className)}
      {...props}
    >
      <figcaption className="flex h-10 items-center gap-0.5 border-b bg-muted pr-1.5 pl-4">
        <span className="me-auto truncate font-mono text-xs text-muted-foreground" title={title}>
          {title}
        </span>
        <span className="contents motion-reduce:hidden print:hidden">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Skip to the end"
            disabled={isDone}
            focusableWhenDisabled
            onClick={() => setTick(total)}
            className="size-8 text-muted-foreground transition-opacity data-disabled:not-aria-busy:opacity-0 focus-visible:data-disabled:opacity-50"
          >
            <Icon path="m6 6 7 6-7 6M17.5 6v12" />
          </Button>
          <Button variant="ghost" size="icon" aria-label={isDone ? "Play again" : paused ? "Play" : "Pause"} onClick={press} className="size-8 text-muted-foreground">
            {isDone ? <Icon path="M4 4.5v5h5M4.6 9.5A8 8 0 1 1 4 13" /> : <IconMorph icon="play" active={!paused} />}
          </Button>
        </span>
        <CopyButton value={commands.map(({ command }) => command).join("\n")} aria-label={commands.length === 1 ? "Copy the command" : "Copy the commands"} className="size-8 print:hidden" />
      </figcaption>
      <pre
        ref={box}
        role="group"
        aria-label={title}
        tabIndex={0}
        translate="no"
        onWheel={() => (isFollowing.current = false)}
        onTouchMove={() => (isFollowing.current = false)}
        onKeyDown={() => (isFollowing.current = false)}
        className="relative max-h-96 overflow-y-auto overscroll-y-contain p-4 font-mono text-xs leading-6 wrap-anywhere whitespace-pre-wrap -outline-offset-2 outline-ring [scrollbar-width:thin] focus-visible:outline-2 print:max-h-none"
      >
        {commands.map(({ command, output = [] }, index) => {
          const passed = tick - starts[index];
          const typed = Math.min(Math.max(passed, 0), command.length);
          const lines = passed - command.length;
          // The first prompt waits for its command. The next ones come when the output before them is complete.
          const isHere = passed >= 0;
          return (
            <Fragment key={index}>
              <span data-shown={isHere} className={cn("block", index > 0 && "mt-3", !isHere && later)}>
                <Prompt sign={prompt} />
                <Command text={command} typed={typed} cursor={isHere && lines <= 0 && !isDone} isWorking={typed === command.length && !paused} />
              </span>
              {output.map((line, at) => (
                <span key={at} data-shown={at < lines} className={cn("block min-h-6 text-muted-foreground", at >= lines && later)}>
                  {line}
                </span>
              ))}
            </Fragment>
          );
        })}
      </pre>
    </figure>
  );
}

/** One line of output with a sign in front, so its tone is not told by color alone. */
export function TerminalLine({ tone, className, children, ...props }: ComponentProps<"span"> & { tone: "success" | "error" | "warning" }) {
  const [sign, word, color] = { success: ["✓", "Done", "text-green-ink"], error: ["✗", "Failed", "text-red-ink"], warning: ["!", "Warning", "text-yellow-ink"] }[tone];
  return (
    <span data-slot="terminal-line" className={cn("flex gap-[1ch] text-foreground", className)} {...props}>
      <span aria-hidden="true" className={cn("shrink-0 font-semibold", color)}>
        {sign}
      </span>
      <span className="sr-only">{word}: </span>
      <span className="min-w-0">{children}</span>
    </span>
  );
}

function Prompt({ sign }: { sign: string }) {
  // Drawn with CSS, so it is not part of the text people select.
  return <span aria-hidden="true" data-sign={sign} className="mr-[1ch] text-muted-foreground select-none before:content-[attr(data-sign)]" />;
}

function Command({ text, typed, cursor, isWorking }: { text: string; typed: number; cursor: boolean; isWorking: boolean }) {
  const [highlight] = useState(createHighlighter);
  const lines = highlight(text, "bash").map(({ tokens }) => tokens);
  const tokens = lines.flatMap((line, index) => (index ? [{ kind: "plain" as const, text: "\n" }, ...line] : line));
  const starts = tokens.map((_, index) => tokens.slice(0, index).reduce((sum, token) => sum + token.text.length, 0));
  return (
    <span className="relative font-medium">
      {tokens.map(({ kind, text }, index) => {
        const from = starts[index];
        const cut = Math.min(Math.max(typed - from, 0), text.length);
        const isAt = cursor && typed >= from && (typed < from + text.length || index === tokens.length - 1);
        return (
          <span key={from} className={tones[kind]}>
            {text.slice(0, cut)}
            {isAt && (
              <span aria-hidden="true" className="relative motion-reduce:hidden print:hidden">
                <span className={cn("absolute top-0 left-0 ml-px h-[1.2em] w-[1ch] rounded-[2px] bg-foreground/80", isWorking && "animate-pulse")} />
              </span>
            )}
            {cut < text.length && <span className={later}>{text.slice(cut)}</span>}
          </span>
        );
      })}
    </span>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
