"use client";

import { type ChangeEvent, type ComponentProps, type KeyboardEvent, type MouseEvent, type SyntheticEvent, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { createHighlighter, type TokenKind } from "@/components/presets/code-block-highlight";
import { afterTyping, asOne, type CodeEdit, type CodeRow, inOrder, moveAlong, splitWord, toPlace, toRows } from "@/components/presets/code-suggestion-edit";
import { Kbd } from "@/components/presets/kbd";
import { ScrollFade } from "@/components/presets/scroll-fade";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { cn } from "@/lib/utils";

export type { CodeEdit } from "@/components/presets/code-suggestion-edit";

/** What people did with a suggestion. */
export type SuggestionAnswer = "taken" | "word" | "refused";

export interface CodeSuggestionProps extends Omit<ComponentProps<"figure">, "children" | "defaultValue" | "onChange"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /**
   * Called when people stop typing. Give back the text that comes next, or a CodeEdit to change something further down, or several of them, or null for nothing.
   * Throw an error when it did not work.
   */
  suggest: (request: { before: string; after: string; signal: AbortSignal }) => Promise<string | CodeEdit | CodeEdit[] | null>;
  /** A suggestion that is there from the start, or several changes that people take one by one or all together. */
  defaultSuggestion?: CodeEdit | CodeEdit[];
  /** How long people have to stop typing, in milliseconds. */
  delay?: number;
  /** The file name, above the code. */
  file: string;
  /** Such as "ts" or "python". Taken from the file name when left out. */
  lang?: string;
  /** To learn which suggestions are good. */
  onAnswer?: (answer: SuggestionAnswer, suggestion: CodeEdit) => void;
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

/** A small code editor. What the AI proposes stands in the code itself, until people take it or keep typing. */
export function CodeSuggestion({ value, defaultValue = "", onValueChange, suggest, defaultSuggestion, delay = 400, file, lang = file.split(".").pop(), onAnswer, className, ...props }: CodeSuggestionProps) {
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const view = useRef<HTMLPreElement>(null);
  const [inner, setInner] = useState(defaultValue);
  const code = (value ?? inner).replace(/\r\n/g, "\n");
  const [edits, setEdits] = useState(() => inOrder([defaultSuggestion ?? []].flat()));
  const [chosen, setChosen] = useState(0);
  const now = Math.min(chosen, edits.length - 1);
  const edit: CodeEdit | undefined = edits[now];
  // Once there are several changes they stay a list to the end, also when only one is left.
  const [count, setCount] = useState({ all: edits.length, taken: 0 });
  const isList = count.all > 1;
  const [state, setState] = useState<"idle" | "waiting" | "failed">("idle");
  const [taken, setTaken] = useState<{ places: { from: number; to: number }[]; key: number }>();
  const [highlight] = useState(createHighlighter);
  const caret = useRef(edits[0]?.from ?? 0);
  // What stays of the suggestion, while the code itself writes.
  const writing = useRef<{ next: CodeEdit[] }>(undefined);
  const arriving = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const running = useRef<AbortController>(undefined);

  function cancel() {
    clearTimeout(timer.current);
    running.current?.abort();
  }
  useEffect(() => cancel, []);

  // A suggestion below the edge comes into view. Only the code scrolls, never the page.
  useEffect(() => {
    const all = edit && view.current?.querySelectorAll<HTMLElement>("[data-current]");
    const box = view.current?.parentElement?.parentElement;
    if (!all?.length || !box) return;
    const edges = box.getBoundingClientRect();
    const below = all[all.length - 1].getBoundingClientRect().bottom + 12 - edges.bottom;
    const room = all[0].getBoundingClientRect().top - 36 - edges.top;
    if (room >= 0 ? below <= 0 || room === 0 : edits.length === 1) return;
    // It stops at the start of a line, so no line is cut at the top.
    const goal = Math.max(box.scrollTop + (room < 0 ? room : Math.min(below, room)), 0);
    const starts = Array.from(view.current!.children, (row) => row.getBoundingClientRect().top - edges.top + box.scrollTop);
    box.scrollTop = starts.find((start) => start >= goal) ?? goal;
  }, [edit, edits.length]);

  // A new text from outside has nothing to do with the old suggestion.
  const [known, setKnown] = useState(code);
  if (known !== code) {
    setKnown(code);
    show([]);
  }

  function show(next: CodeEdit[]) {
    setEdits(next);
    setChosen(0);
    setCount({ all: next.length, taken: 0 });
  }

  function ask(now: string, wait = delay) {
    cancel();
    const stopper = new AbortController();
    running.current = stopper;
    setState("idle");
    timer.current = setTimeout(async () => {
      const at = caret.current;
      setState("waiting");
      try {
        const found = await suggest({ before: now.slice(0, at), after: now.slice(at), signal: stopper.signal });
        if (stopper.signal.aborted) return;
        const next = typeof found === "string" ? { from: at, to: at, text: found.replace(/\r\n/g, "\n") } : (found ?? []);
        // Before the cursor nothing may move, or people would type in another place than they see.
        const fitting = inOrder([next].flat().filter(({ from, to, text }) => from >= at && to >= from && to <= now.length && text !== now.slice(from, to)));
        if (fitting.length) show(fitting);
        else setEdits([]);
        setState("idle");
      } catch {
        if (!stopper.signal.aborted) setState("failed");
      }
    }, wait);
  }

  function change(now: string, next: CodeEdit[]) {
    setKnown(now);
    setInner(now);
    setEdits(next);
    onValueChange?.(now);
  }

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    const now = event.target.value;
    if (writing.current) return change(now, writing.current.next);
    caret.current = event.target.selectionStart;
    const next = typed(now);
    change(now, next);
    setTaken(undefined);
    if (next.length) cancel();
    else if (!(event.nativeEvent as InputEvent).isComposing) ask(now);
  }

  /** What is left of the suggestions after people typed. Typing what is suggested keeps the rest of it. */
  function typed(now: string) {
    const rest = edits[0] && afterTyping(edits[0], code, now);
    const others = isList ? moveAlong(rest ? edits.slice(1) : edits, code, now) : [];
    setChosen(0);
    if (!rest && !others.length) setCount({ all: 0, taken: 0 });
    return rest ? [rest, ...others] : others;
  }

  /** Writes with the command of the browser, so ⌘Z works. */
  function write({ from, to, text }: CodeEdit, next: CodeEdit[] = []) {
    const element = field.current;
    if (!element) return code;
    const now = code.slice(0, from) + text + code.slice(to);
    element.focus();
    element.setSelectionRange(from, to);
    // Never behind an open change, because the lines below it are not where the text field has them.
    caret.current = Math.min(from + text.length, next[0]?.from ?? Infinity);
    writing.current = { next };
    if (!document.execCommand(text ? "insertText" : "delete", false, text)) {
      element.value = now;
      change(now, next);
    }
    writing.current = undefined;
    element.setSelectionRange(caret.current, caret.current);
    return now;
  }

  function take(onlyWord: boolean) {
    if (!edit) return;
    const { word, rest } = onlyWord && edit.text ? splitWord(edit) : { word: edit, rest: undefined };
    const others = moveAlong([...edits.slice(0, now), ...edits.slice(now + 1)], code, code.slice(0, word.from) + word.text + code.slice(word.to));
    const next = inOrder(rest ? [rest, ...others] : others);
    const written = write(word, next);
    setTaken((old) => ({ places: [{ from: word.from, to: word.from + word.text.length }], key: (old?.key ?? 0) + 1 }));
    if (!rest) {
      setCount({ ...count, taken: count.taken + 1 });
      if (now >= next.length) setChosen(0);
    }
    onAnswer?.(rest ? "word" : "taken", edit);
    if (!next.length) ask(written);
  }

  function takeAll() {
    const { edit: all, places } = asOne(edits, code);
    const written = write(all);
    setTaken((old) => ({ places, key: (old?.key ?? 0) + 1 }));
    setCount({ ...count, taken: count.taken + edits.length });
    edits.forEach((one) => onAnswer?.("taken", one));
    ask(written);
  }

  const step = (by: number) => setChosen((now + by + edits.length) % edits.length);

  function refuse() {
    cancel();
    setState("idle");
    if (edit) onAnswer?.("refused", edit);
    const next = edits.filter((one) => one !== edit);
    setEdits(next);
    if (now >= next.length) setChosen(0);
    // The cursor goes to the next open change.
    caret.current = next[0]?.from ?? caret.current;
    field.current?.focus();
    field.current?.setSelectionRange(caret.current, caret.current);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.nativeEvent.isComposing) return;
    const mod = event.metaKey || event.ctrlKey;
    if (edit && event.key === "Tab" && !event.shiftKey && !mod && !event.altKey) take(false);
    else if (edit && event.key === "ArrowRight" && mod && !event.shiftKey) take(true);
    else if (edit && isList && event.key === "Enter" && mod) takeAll();
    else if (edits.length > 1 && (event.key === "ArrowDown" || event.key === "ArrowUp") && !mod && !event.shiftKey) step(event.key === "ArrowDown" ? 1 : -1);
    else if (event.key === "Escape" && (edit || state === "waiting")) refuse();
    else if (event.key === "Enter" && !mod && !event.shiftKey) {
      // A new line starts below the start of the last one.
      const { selectionStart, selectionEnd } = event.currentTarget;
      const indent = code.slice(code.lastIndexOf("\n", selectionStart - 1) + 1, selectionStart).match(/^[ \t]*/)![0];
      const line = { from: selectionStart, to: selectionEnd, text: `\n${indent}` };
      const next = typed(code.slice(0, line.from) + line.text + code.slice(line.to));
      const written = write(line, next);
      if (!next.length) ask(written);
    } else return;
    event.preventDefault();
    event.stopPropagation();
  }

  function handleFocus() {
    if (!edit) return;
    // Safari puts its own cursor after the event, so this one goes there again a moment later.
    const go = () => field.current?.setSelectionRange(caret.current, caret.current);
    arriving.current = true;
    go();
    setTimeout(() => {
      go();
      arriving.current = false;
    });
  }

  function handleSelect(event: SyntheticEvent<HTMLTextAreaElement>) {
    const { selectionStart, selectionEnd } = event.currentTarget;
    if (writing.current || arriving.current || document.activeElement !== event.currentTarget || (selectionStart === caret.current && selectionEnd === caret.current)) return;
    if (edit && isList) {
      // Several changes stay until people decide. The cursor can go anywhere before the first one.
      if (selectionEnd <= edits[0].from) caret.current = selectionStart;
      else event.currentTarget.setSelectionRange(caret.current, caret.current);
      return;
    }
    caret.current = selectionStart;
    cancel();
    setState("idle");
    show([]);
  }

  /** While a suggestion makes room for itself, the lines below it are not where the text field has them. */
  function handleMouseDown(event: MouseEvent<HTMLTextAreaElement>) {
    if (!edit || event.button !== 0) return;
    event.preventDefault();
    const element = event.currentTarget;
    if (isList) {
      const place = toPlace(rows, placeAt(view.current!, event.clientX, event.clientY));
      const away = edits.map(({ from, to }) => Math.max(from - place, place - to, 0));
      setChosen(away.indexOf(Math.min(...away)));
      if (place < edits[0].from) caret.current = place;
      element.focus();
      element.setSelectionRange(caret.current, caret.current);
      return;
    }
    if (document.activeElement !== element) {
      element.focus();
      return;
    }
    const next = toPlace(rows, placeAt(view.current!, event.clientX, event.clientY));
    caret.current = next;
    show([]);
    element.setSelectionRange(next, next);
  }

  const rows = toRows(code, highlight(code, lang), edits);
  const digits = String(code.split("\n").length).length;
  const tally = count.taken === count.all ? `All ${count.all} changes taken` : count.taken ? `${count.taken} of ${count.all} changes taken` : "No changes taken";
  const lineOf = (place: number) => code.slice(0, place).split("\n").length;
  const fresh = taken?.places.map(({ from, to }) => [lineOf(from), lineOf(to)]) ?? [];

  return (
    <figure
      data-slot="code-suggestion"
      dir="ltr"
      className={cn(
        "@container flex w-full min-w-0 flex-col overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-left text-card-foreground outline-ring has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:-outline-offset-1",
        className,
      )}
      {...props}
    >
      <style href="code-suggestion" precedence="default">
        {"@keyframes code-suggestion-in { from { opacity: 0 } } @keyframes code-suggestion-taken { from { background-color: var(--green-soft) } }"}
      </style>
      <figcaption className="flex h-9 shrink-0 items-center border-b bg-muted px-4">
        <span className="truncate font-mono text-xs text-muted-foreground" title={file}>
          {file}
        </span>
      </figcaption>
      <div
        style={{ ["--digits" as string]: `${digits}ch` }}
        data-scroll-fade=""
        // The first pixels under the file name do not scroll, so no line ever touches it.
        className="mt-2 min-h-0 flex-1 overflow-auto overscroll-x-contain pt-1 pb-9 @max-md:pb-16 font-mono text-xs leading-6 [scrollbar-width:thin] [tab-size:2] pointer-coarse:text-base"
      >
        <ScrollFade />
        {/* In a narrow place every line goes on below, so nothing is cut at the side. The text field breaks at the same places. */}
        <div className="relative w-max min-w-full @max-md:w-full">
          <pre ref={view} aria-hidden="true" className="font-[inherit]">
            {rows.map((row, index) => (
              <Row key={index} row={row} current={isList ? now : undefined} flash={fresh.some(([from, to]) => row.number && row.number >= from && row.number <= to) ? taken!.key : 0} />
            ))}
          </pre>
          <textarea
            ref={field}
            aria-label={`Code in ${file}`}
            aria-describedby={`${id}-status`}
            value={code}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onSelect={handleSelect}
            onMouseDown={handleMouseDown}
            onCompositionEnd={(event) => ask(event.currentTarget.value)}
            // The cursor starts at the suggestion, so Tab works at once.
            onFocus={handleFocus}
            wrap="off"
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            className="absolute inset-0 size-full resize-none overflow-hidden bg-transparent ps-[calc(var(--digits)+2.25rem)] pe-4 whitespace-pre text-transparent @max-md:wrap-anywhere @max-md:whitespace-pre-wrap caret-foreground outline-none selection:bg-chosen/60 selection:text-transparent"
          />
        </div>
      </div>
      {edit?.note && <p className="shrink-0 border-t px-4 pt-2.5 pb-1 text-sm leading-5 text-pretty">{edit.note}</p>}
      <div className={cn("flex h-11 shrink-0 items-center justify-between gap-2 pe-2 text-xs", edit && isList ? "ps-2" : "ps-4", !edit?.note && "border-t")}>
        <span className="min-w-0 truncate text-muted-foreground">
          {edit && isList ? (
            <span className="flex items-center gap-0.5 tabular-nums">
              <Button size="icon" variant="ghost" className="size-8" aria-label="Change before" disabled={edits.length === 1} focusableWhenDisabled onClick={() => step(-1)}>
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m6 15 6-6 6 6" />
                </svg>
              </Button>
              <Button size="icon" variant="ghost" className="size-8" aria-label="Next change" disabled={edits.length === 1} focusableWhenDisabled onClick={() => step(1)}>
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </Button>
              <span className="ms-1.5">
                <span className="@max-md:hidden">Change </span>
                {now + 1} of {edits.length}
              </span>
            </span>
          ) : edit ? (
            <span className="@max-md:hidden">{edit.from < edit.to ? "Suggested change" : "Suggestion"}</span>
          ) : state === "waiting" ? (
            <TextShimmer>Thinking</TextShimmer>
          ) : state === "failed" ? (
            "The suggestion did not arrive."
          ) : isList ? (
            tally
          ) : (
            "Stop typing to get a suggestion"
          )}
        </span>
        <div className="flex shrink-0 items-center gap-1 @max-md:[&_kbd]:hidden" onMouseDown={(event) => event.preventDefault()}>
          {edit ? (
            <>
              <Button size="sm" variant="ghost" onClick={refuse}>
                Refuse <Kbd keys="esc" className="text-muted-foreground" />
              </Button>
              {isList
                ? edits.length > 1 && (
                    <Button size="sm" variant="ghost" onClick={takeAll}>
                      Take all <Kbd keys="mod+enter" className="text-muted-foreground" />
                    </Button>
                  )
                : edit.text && (
                    <Button size="sm" variant="ghost" onClick={() => take(true)}>
                      One word <Kbd keys="mod+right" className="text-muted-foreground" />
                    </Button>
                  )}
              <Button size="sm" className="ms-1" onClick={() => take(false)}>
                Take <Kbd keys="tab" className="opacity-80" />
              </Button>
            </>
          ) : (
            state !== "waiting" && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  field.current?.focus();
                  ask(code, 0);
                }}
              >
                {state === "failed" ? "Try again" : "Suggest now"}
              </Button>
            )
          )}
        </div>
      </div>
      <p id={`${id}-status`} role="status" className="sr-only">
        {edit
          ? `${isList ? `${now + 1} of ${edits.length}, line ${lineOf(edit.from)}. ` : ""}${edit.from < edit.to ? `Suggested change of ${code.slice(edit.from, edit.to)} to` : "Suggestion:"} ${edit.text || "nothing"}. ${edit.note ? `${edit.note} ` : ""}Tab takes it, Escape refuses it.`
          : state === "failed"
            ? "The suggestion did not arrive."
            : isList
              ? tally
              : ""}
      </p>
    </figure>
  );
}

function Row({ row: { number, runs }, current, flash }: { row: CodeRow; current?: number; flash: number }) {
  const isCurrent = current !== undefined && runs.some(({ change }) => change === current);
  const mark = runs.length > 0 && runs.every((run) => run.mark === runs[0].mark || !run.text.trim()) ? runs.find((run) => run.text.trim())?.mark : undefined;
  // New text at the end of a line is not in the text field yet, so it can go on in the next line. Nobody has to take code they cannot read.
  const wraps = runs.at(-1)?.mark === "new" && runs.every((run) => run.mark !== "old");
  return (
    <span
      key={flash}
      className={cn(
        "flex min-h-6 pe-4",
        number === undefined || mark === "new" ? "bg-[color-mix(in_oklab,var(--green-soft)_45%,var(--card))]" : mark === "old" && "bg-[color-mix(in_oklab,var(--red-soft)_45%,var(--card))]",
        flash > 0 && "motion-safe:animate-[code-suggestion-taken_700ms_ease-out]",
      )}
    >
      {/* Drawn with CSS, so it does not count when a click looks for its place in the code. */}
      <span
        data-sign={mark === "old" ? "−" : number === undefined ? "+" : number}
        className={cn(
          "sticky start-0 w-[calc(var(--digits)+2.25rem)] shrink-0 bg-card ps-4 pe-5 text-end text-muted-foreground after:content-[attr(data-sign)]",
          isCurrent && "before:absolute before:inset-y-0 before:start-0 before:w-[3px] before:bg-foreground",
          number === undefined && "text-green-ink",
          mark === "old" && "text-red-ink",
        )}
      />
      <span className={cn("@max-md:min-w-0 @max-md:flex-1 @max-md:wrap-anywhere @max-md:whitespace-pre-wrap", wraps && "max-w-[calc(100cqw-var(--digits)-3.25rem)] whitespace-pre-wrap wrap-anywhere")}>
        {runs.map(({ text, kind, mark, change }, index) => (
          <span
            key={index}
            data-current={(mark && change === (current ?? 0)) || undefined}
            className={cn(
              mark ? "text-muted-foreground" : tones[kind],
              mark === "new" && "rounded-[3px] bg-[color-mix(in_oklab,var(--green-soft)_45%,var(--card))] motion-safe:animate-[code-suggestion-in_150ms_ease-out]",
              mark === "old" && "rounded-[3px] bg-[color-mix(in_oklab,var(--red-soft)_45%,var(--card))]",
              mark === "old" && (index === 0 ? "*:line-through" : "line-through"),
            )}
          >
            {mark === "old" && index === 0 ? [text.match(/^\s*/)![0], <span key="old">{text.trimStart()}</span>] : text}
          </span>
        ))}
        {"\n"}
      </span>
    </span>
  );
}

/** How many characters of the shown code are before a point on the screen. */
function placeAt(view: HTMLElement, x: number, y: number) {
  const field = view.nextElementSibling as HTMLElement;
  field.style.pointerEvents = "none";
  const found = document.caretPositionFromPoint?.(x, y);
  const old = found ? undefined : document.caretRangeFromPoint?.(x, y);
  field.style.pointerEvents = "";
  const [node, offset] = found ? [found.offsetNode, found.offset] : old ? [old.startContainer, old.startOffset] : [];
  if (!node || !view.contains(node)) return 0;
  const range = document.createRange();
  range.setStart(view, 0);
  range.setEnd(node, offset!);
  return range.toString().length;
}
