"use client";

import { type KeyboardEvent, type MouseEvent, useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";

export interface InlineEditProps {
  /** What the text is, such as "Project name". */
  label: string;
  value?: string;
  defaultValue?: string;
  /** Saves the new text. It shows at once. When the promise fails, people can try again or undo. */
  onSave?: (value: string) => unknown;
  /** Returns what is wrong with the text, or nothing when it is fine. */
  validate?: (value: string) => string | undefined;
  /** Shown while there is no text. With it, people can also save an empty text. */
  placeholder?: string;
  /** Enter starts a new line, and Command or Control with Enter saves. */
  multiline?: boolean;
  disabled?: boolean;
  className?: string;
}

/** The place in the text that was pressed. */
function pressedPlace({ clientX, clientY }: MouseEvent, text: HTMLElement) {
  const position = document.caretPositionFromPoint?.(clientX, clientY);
  const range = position ? undefined : document.caretRangeFromPoint?.(clientX, clientY);
  const node = position?.offsetNode ?? range?.startContainer;
  return node && text.contains(node) ? (position?.offset ?? range?.startOffset) : undefined;
}

const look = "col-start-1 row-start-1 min-w-0 rounded-md py-0.5 pr-7 pl-1.5 text-left wrap-anywhere whitespace-pre-wrap";

export function InlineEdit({ label, value: controlled, defaultValue = "", onSave, validate, placeholder, multiline = false, disabled = false, className }: InlineEditProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultValue);
  const saved = controlled ?? inner;
  // The new text while it is on its way, or after it could not be saved.
  const [waiting, setWaiting] = useState<string>();
  const [state, setState] = useState<"" | "saving" | "failed" | "saved">("");
  const [draft, setDraft] = useState<string>();
  const [problem, setProblem] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const latest = useRef(0);
  const shown = waiting ?? saved;
  const isEditing = draft !== undefined;

  useEffect(() => {
    if (state !== "saved") return;
    const timer = setTimeout(() => setState(""), 1500);
    return () => clearTimeout(timer);
  }, [state]);

  function start(event: MouseEvent) {
    // A press with the keyboard has no place, so it selects everything.
    const place = event.detail && shown && text.current ? pressedPlace(event, text.current) : undefined;
    flushSync(() => {
      setDraft(shown);
      setProblem("");
    });
    field.current?.focus();
    field.current?.setSelectionRange(place ?? 0, place ?? shown.length);
  }

  function close(refocus: boolean) {
    flushSync(() => {
      setDraft(undefined);
      setProblem("");
    });
    if (refocus) button.current?.focus();
  }

  async function save(next: string) {
    const turn = ++latest.current;
    setWaiting(next);
    setState("saving");
    try {
      await onSave?.(next);
    } catch {
      if (turn === latest.current) setState("failed");
      return;
    }
    if (turn !== latest.current) return;
    setInner(next);
    setWaiting(undefined);
    setState("saved");
  }

  /** Returns false when the text is not right yet. */
  function finish(refocus: boolean) {
    if (draft === undefined) return;
    const next = draft.trim();
    if (next === shown && state !== "failed") return close(refocus);
    const wrong = !next && placeholder === undefined ? `${label} cannot be empty.` : validate?.(next);
    if (wrong) return setProblem(wrong);
    close(refocus);
    save(next);
  }

  function press(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      // A dialog around it stays open.
      event.stopPropagation();
      close(true);
    }
    if (event.key === "Enter" && (!multiline || event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      finish(true);
    }
  }

  return (
    <span data-slot="inline-edit" className={cn("block max-w-full", className)}>
      <span className="-ml-1.5 inline-grid max-w-[calc(100%+0.375rem)] align-top">
        {isEditing ? (
          <>
            {/* The same text under the field gives it its size, so nothing moves while people type. */}
            <span aria-hidden="true" className={cn(look, "invisible min-w-24")}>
              {draft || placeholder}
              {"\u200b"}
            </span>
            <textarea
              ref={field}
              rows={1}
              aria-label={label}
              aria-invalid={problem ? true : undefined}
              aria-describedby={problem ? `${id}problem` : undefined}
              placeholder={placeholder}
              enterKeyHint={multiline ? undefined : "done"}
              value={draft}
              onChange={(event) => {
                const next = multiline ? event.target.value : event.target.value.replace(/\s*\n\s*/g, " ");
                setDraft(next);
                if (problem && (next.trim() || placeholder !== undefined) && !validate?.(next.trim())) setProblem("");
              }}
              onKeyDown={press}
              onBlur={() => finish(false)}
              className={cn(look, "block size-full resize-none overflow-hidden bg-background outline-2 outline-ring placeholder:text-muted-foreground aria-invalid:outline-destructive")}
            />
          </>
        ) : (
          <button
            ref={button}
            type="button"
            disabled={disabled}
            aria-describedby={disabled ? undefined : `${id}hint`}
            onClick={start}
            className={cn(
              look,
              "group/edit relative cursor-text outline-ring transition-colors enabled:hover:bg-accent focus-visible:outline-2 disabled:cursor-default motion-reduce:transition-none",
              state === "saving" && "text-muted-foreground",
            )}
          >
            <span ref={text}>{shown || <span className="text-muted-foreground">{placeholder}</span>}</span>
            {!disabled && (
              <span aria-hidden="true" className="relative inline-block h-[1em] w-0 align-baseline">
                <svg
                  viewBox="0 0 24 24"
                  className={cn(
                    "absolute top-[calc(0.62em-0.4375rem)] left-1.5 size-3.5 text-muted-foreground transition-[color,opacity] motion-reduce:transition-none",
                    state !== "saved" && "opacity-60 group-hover/edit:text-foreground group-hover/edit:opacity-100 group-focus-visible/edit:opacity-100",
                  )}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={state === "saved" ? 2.5 : 2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={state === "saved" ? "M20 6 9 17l-5-5" : "M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1Z"} />
                </svg>
              </span>
            )}
          </button>
        )}
      </span>
      <span hidden id={`${id}hint`}>
        Edit {label.toLowerCase()}
      </span>
      {problem && (
        <span id={`${id}problem`} role="alert" className="mt-1.5 block text-sm font-normal tracking-normal text-destructive">
          {problem}
        </span>
      )}
      {state === "failed" && !isEditing && (
        <span role="alert" className="mt-1 flex flex-wrap items-center gap-x-3 text-sm font-normal tracking-normal text-muted-foreground">
          Not saved.
          <span className="flex gap-3 text-foreground *:min-h-6 *:cursor-pointer *:underline *:underline-offset-4 *:outline-ring *:focus-visible:outline-2">
            <button type="button" onClick={() => save(shown)}>
              Try again
            </button>
            <button
              type="button"
              onClick={() => {
                setWaiting(undefined);
                setState("");
                button.current?.focus();
              }}
            >
              Undo
            </button>
          </span>
        </span>
      )}
      <span role="status" className="sr-only">
        {state === "saved" ? `${label} saved` : ""}
      </span>
    </span>
  );
}
