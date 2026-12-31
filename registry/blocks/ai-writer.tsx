"use client";

import { type KeyboardEvent, type RefObject, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { type ChangeAnswer, SmoothHeight, TextChange } from "@/components/presets/ai-text-change";
import { WriterBar } from "@/components/presets/ai-writer-bar";
import { followRange, type TextRange, WriterField } from "@/components/presets/ai-writer-field";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

/** What people can ask for with one press. */
const wishes = ["Shorter", "Simpler", "Friendlier", "Fix mistakes"];

export type RewriteText = (request: {
  /** The words to change. */
  text: string;
  /** What people want, such as "Shorter" or their own words. */
  wish: string;
  /** The text around it, so the new words fit in. */
  before: string;
  after: string;
  signal: AbortSignal;
}) => Promise<string>;

export interface AiWriterProps {
  /** The title when the page opens. */
  title: string;
  /** The text when the page opens. Plain text. An empty line starts a new paragraph. */
  text: string;
  /** Gives back new words for the chosen ones, as plain text without quotes around them. Throw an error when it did not work. */
  rewrite: RewriteText;
  /** Called while people type, and after a change was accepted or undone. Nothing else keeps the text. */
  onChange: (page: { title: string; text: string }) => void;
  /** A change that waits for an answer when the page opens: the place of the old words, and the new ones. */
  suggestion?: TextRange & { words: string };
  className?: string;
}

interface Change extends TextRange {
  words: string;
  answer?: ChangeAnswer;
}

const prose = "text-base leading-[1.75]";

/** A page people write in. They choose a few words, and the AI suggests other ones in the same place. */
export function AiWriter({ title: firstTitle, text: firstText, rewrite, onChange, suggestion, className }: AiWriterProps) {
  const [title, setTitle] = useState(firstTitle);
  const [text, setText] = useState(firstText);
  const [chosen, setChosen] = useState<TextRange>();
  const [working, setWorking] = useState(false);
  const [wish, setWish] = useState("");
  const [note, setNote] = useState<{ text: string; isError?: boolean }>();
  const [change, setChange] = useState<Change | undefined>(suggestion);
  /** The last accepted change, until people type. */
  const [accepted, setAccepted] = useState<TextRange & { old: string }>();

  const page = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const running = useRef<AbortController>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** The same words stay closed after Escape, until people choose others. */
  const closed = useRef("");
  useEffect(
    () => () => {
      running.current?.abort();
      clearTimeout(timer.current);
    },
    [],
  );

  // Work that ends later reads from here, because people may have typed in the meantime.
  const latest = useRef({ chosen, change });
  useEffect(() => {
    latest.current = { chosen, change };
  }, [chosen, change]);

  function updateText(next: string) {
    setText(next);
    setAccepted(undefined);
    onChange({ title, text: next });
    const at = change ?? (working ? chosen : undefined);
    const moved = at && followRange(at, text, next);
    if (change) setChange(moved && { ...change, ...moved });
    else {
      // People changed the words the AI works on, so its answer would not fit any more.
      if (working && !moved) stop();
      setChosen(moved);
    }
  }

  function choose({ selectionStart, selectionEnd }: HTMLTextAreaElement) {
    if (working || change) return;
    const words = text.slice(selectionStart, selectionEnd);
    const start = selectionStart + words.length - words.trimStart().length;
    const end = selectionEnd - words.length + words.trimEnd().length;
    if (end - start < 2) {
      closed.current = "";
      return setChosen(undefined);
    }
    if (closed.current === `${start} ${end}` || (chosen?.start === start && chosen.end === end)) return;
    closed.current = "";
    setNote(undefined);
    setWish("");
    setChosen({ start, end });
  }

  useSelection(field, choose);

  async function ask(nextWish: string) {
    if (!chosen) return;
    const stopper = new AbortController();
    running.current = stopper;
    setWish(nextWish);
    setNote(undefined);
    setWorking(true);
    focusIn("[data-stop]");
    const asked = text.slice(chosen.start, chosen.end);
    try {
      const words = await rewrite({ text: asked, wish: nextWish, before: text.slice(0, chosen.start), after: text.slice(chosen.end), signal: stopper.signal });
      if (stopper.signal.aborted) return;
      setWorking(false);
      if (words === asked) {
        setNote({ text: "These words are fine. Nothing to change." });
        return focusIn("[data-writer-bar] input");
      }
      // People who typed somewhere else while they waited go on typing there.
      const caret = document.activeElement === field.current ? field.current?.selectionStart : undefined;
      if (latest.current.chosen) setChange({ ...latest.current.chosen, words });
      setChosen(undefined);
      if (caret === undefined) focusIn("[data-accept]");
      else keepCaret(caret);
    } catch {
      if (stopper.signal.aborted) return;
      setWorking(false);
      setNote({ text: "That did not work. Try again.", isError: true });
      focusIn("[data-writer-bar] input");
    }
  }

  function stop() {
    running.current?.abort();
    setWorking(false);
    if (document.activeElement?.closest("[data-writer-bar]")) focusIn("[data-writer-bar] input");
  }

  function close() {
    if (chosen) closed.current = `${chosen.start} ${chosen.end}`;
    setChosen(undefined);
    focusText();
  }

  /** The old words fade in their place. Then the page is one field again. */
  function decide(answer: ChangeAnswer) {
    if (!change || change.answer) return;
    setChange({ ...change, answer });
    page.current?.focus({ preventScroll: true });
    timer.current = setTimeout(() => settle(answer), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300);
  }
  function settle(answer: ChangeAnswer) {
    const last = latest.current.change;
    if (!last) return;
    // The field has to be there before words can go into it.
    flushSync(() => setChange(undefined));
    if (answer === "accepted") replace(last, last.words);
    else focusText(last.end);
  }

  /** Puts words in the way typing does, so Ctrl + Z takes them back. */
  function replace({ start, end }: TextRange, words: string) {
    const element = field.current!;
    const old = element.value.slice(start, end);
    const next = element.value.slice(0, start) + words + element.value.slice(end);
    const isPhone = matchMedia("(pointer: coarse)").matches;
    if (!isPhone) {
      element.focus({ preventScroll: true });
      element.setSelectionRange(start, end);
    }
    if (isPhone || !document.execCommand("insertText", false, words)) {
      setText(next);
      onChange({ title, text: next });
    }
    closed.current = "";
    setAccepted({ start, end: start + words.length, old });
  }

  function undo() {
    if (!accepted) return;
    replace(accepted, accepted.old);
    setAccepted(undefined);
  }

  function askAgain() {
    if (!change) return;
    setChange(undefined);
    setWish("");
    setChosen({ start: change.start, end: change.end });
    focusIn("[data-writer-bar] input");
  }

  function focusText(at?: number) {
    // On phones this would open the keyboard.
    if (matchMedia("(pointer: coarse)").matches) return page.current?.focus({ preventScroll: true });
    field.current?.focus({ preventScroll: true });
    if (at !== undefined) field.current?.setSelectionRange(at, at);
  }
  /** A waiting change splits the text into two fields. The cursor goes to the same place in one of them. */
  function keepCaret(caret: number) {
    requestAnimationFrame(() => {
      const length = field.current?.value.length ?? 0;
      const find = (part: string) => page.current?.querySelector<HTMLTextAreaElement>(`[data-part=${part}]`);
      const [above, below] = [find("above"), find("below")];
      const start = below ? length - below.value.length : length;
      const [part, at] = above && caret <= above.value.length ? [above, caret] : below && caret >= start ? [below, caret - start] : [page.current, 0];
      part?.focus({ preventScroll: true });
      if (part instanceof HTMLTextAreaElement) part.setSelectionRange(at, at);
    });
  }
  /** What people pressed is gone, so the focus moves to what came instead. */
  function focusIn(selector: string) {
    requestAnimationFrame(() => requestAnimationFrame(() => page.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true })));
  }

  // While a change waits, its paragraph is not a field. What is above and below still is.
  const top = change ? text.lastIndexOf("\n", change.start - 1) + 1 : 0;
  const lineEnd = change ? text.indexOf("\n", change.end) : -1;
  const bottom = lineEnd < 0 ? text.length : lineEnd;
  const words = text.match(/\S+/g)?.length ?? 0;

  return (
    <div className={cn("@container w-full text-foreground", className)}>
      <div ref={page} data-slot="ai-writer" tabIndex={-1} className="relative mx-auto max-w-2xl outline-none">
        <WriterField
          aria-label="Title"
          placeholder="Title"
          value={title}
          onValueChange={(next) => {
            const line = next.replace(/\n/g, " ");
            setTitle(line);
            onChange({ title: line, text });
          }}
          onKeyDown={(event: KeyboardEvent) => {
            if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
            event.preventDefault();
            page.current?.querySelector<HTMLElement>("[data-text] textarea:not([hidden] *)")?.focus();
          }}
          className="text-2xl font-semibold tracking-tight @lg:text-3xl"
        />

        <div data-text className="mt-5">
          <WriterField
            ref={field}
            // It stays while a change waits, because the browser keeps its history of undo.
            hidden={Boolean(change)}
            aria-label="Text"
            placeholder="Write something"
            value={text}
            onValueChange={updateText}
            mark={chosen ?? accepted}
            markState={working ? "working" : chosen ? "chosen" : "new"}
            className={cn(prose, "min-h-24 *:min-h-full")}
          />
          {change && (
            <>
              {top > 0 && <WriterField data-part="above" aria-label="Text above the change" value={text.slice(0, top - 1)} onValueChange={(next) => updateText(`${next}\n${text.slice(top)}`)} className={prose} />}
              <div role="group" aria-label="Suggested change" onKeyDown={(event) => event.key === "Escape" && decide("refused")} className="relative">
                <span aria-hidden="true" className="absolute inset-y-1 -left-2.5 w-[3px] rounded-full bg-primary transition-opacity duration-300 motion-reduce:transition-none @3xl:-left-5" hidden={Boolean(change.answer)} />
                <SmoothHeight>
                  <p className={cn(prose, "wrap-break-word whitespace-pre-wrap")}>
                    {/* The whole paragraph is compared, so the spaces around the change are right. */}
                    <TextChange before={text.slice(top, bottom)} after={text.slice(top, change.start) + change.words + text.slice(change.end, bottom)} answer={change.answer} />
                  </p>
                  {!change.answer && (
                    <div className="flex flex-wrap gap-1.5 pt-2.5 pb-1">
                      <Button data-accept size="sm" className="pointer-coarse:h-10" onClick={() => decide("accepted")}>
                        Accept
                      </Button>
                      <Button size="sm" variant="secondary" className="pointer-coarse:h-10" onClick={() => decide("refused")}>
                        Refuse
                      </Button>
                      <Button size="sm" variant="secondary" className="pointer-coarse:h-10" onClick={askAgain}>
                        Ask again
                      </Button>
                    </div>
                  )}
                </SmoothHeight>
              </div>
              {bottom < text.length && <WriterField data-part="below" aria-label="Text below the change" value={text.slice(bottom + 1)} onValueChange={(next) => updateText(`${text.slice(0, bottom)}\n${next}`)} className={prose} />}
            </>
          )}
        </div>

        {chosen && !change && (
          <WriterBar wishes={wishes} wish={wish} onWishChange={setWish} onAsk={ask} onStop={stop} onClose={close} working={working} note={note} page={page} />
        )}

        <div className="mt-6 flex h-8 items-center justify-between gap-4 text-xs text-muted-foreground">
          <span className="tabular-nums">
            {words.toLocaleString("en-US")} {words === 1 ? "word" : "words"}
          </span>
          {accepted ? (
            <Button size="sm" variant="ghost" className="-mr-3" onClick={undo}>
              Undo the change
            </Button>
          ) : (
            <span>{text ? "Select words to change them" : ""}</span>
          )}
        </div>
        <span role="status" className="sr-only">
          {change && !change.answer ? "The new words are here. Accept or refuse them." : accepted ? "Changed" : ""}
        </span>
      </div>
    </div>
  );
}

/** Tells which words are selected, also when people move the handles on a phone. While the mouse is down it waits. */
function useSelection(field: RefObject<HTMLTextAreaElement | null>, onSelect: (field: HTMLTextAreaElement) => void) {
  const latest = useRef(onSelect);
  useEffect(() => {
    latest.current = onSelect;
  });
  useEffect(() => {
    let pressed = false;
    function read() {
      if (!pressed && field.current && document.activeElement === field.current) latest.current(field.current);
    }
    function down(event: PointerEvent) {
      pressed = event.pointerType === "mouse";
    }
    function up() {
      pressed = false;
      setTimeout(read);
    }
    document.addEventListener("selectionchange", read);
    document.addEventListener("pointerdown", down);
    document.addEventListener("pointerup", up);
    return () => {
      document.removeEventListener("selectionchange", read);
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointerup", up);
    };
  }, [field]);
}
