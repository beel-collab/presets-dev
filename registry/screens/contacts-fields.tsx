"use client";

import { type KeyboardEvent, type ReactNode, useId, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface InPlaceProps {
  /** What it is, such as "Email". */
  label: string;
  value: string;
  onSave: (value: string) => void;
  /** Returns what is wrong, in words. */
  check?: (value: string) => string | undefined;
  type?: "text" | "email" | "tel";
  placeholder?: string;
  /** Looks for the text, the same while people change it. */
  className?: string;
}

/** Text that turns into an input where it stands. Enter or leaving saves, Escape brings the old text back. */
export function InPlace({ label, value, onSave, check, type = "text", placeholder = "Add", className }: InPlaceProps) {
  const [draft, setDraft] = useState<string>();
  const [problem, setProblem] = useState<string>();
  const button = useRef<HTMLButtonElement>(null);
  const goBack = useRef(false);
  const problemId = useId();
  const isOpen = draft !== undefined;
  const look = cn("-mx-2 h-8 w-[calc(100%+1rem)] min-w-0 rounded-md px-2 text-left text-sm outline-ring", className);

  useLayoutEffect(() => {
    if (!isOpen && goBack.current) button.current?.focus();
    goBack.current = false;
  }, [isOpen]);

  function close() {
    setDraft(undefined);
    setProblem(undefined);
  }

  /** Returns false when the text cannot be used. */
  function save() {
    const next = (draft ?? "").trim();
    const wrong = next !== value ? check?.(next) : undefined;
    setProblem(wrong);
    if (wrong) return false;
    if (next !== value) onSave(next);
    close();
    return true;
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault();
      goBack.current = save();
    } else if (event.key === "Escape") {
      // Only this input closes, not what is around it.
      event.stopPropagation();
      goBack.current = true;
      close();
    }
  }

  if (!isOpen)
    return (
      <button ref={button} type="button" onClick={() => setDraft(value)} className={cn(look, "block cursor-text truncate transition-colors hover:bg-accent focus-visible:outline-2", !value && "text-muted-foreground")}>
        <span className="sr-only">{label}: </span>
        {value || placeholder}
        <span className="sr-only">. Change</span>
      </button>
    );
  return (
    <div className="w-full min-w-0">
      <input
        autoFocus
        onFocus={({ target }) => target.select()}
        type={type === "email" ? "text" : type}
        inputMode={type}
        aria-label={label}
        aria-invalid={Boolean(problem)}
        aria-describedby={problem ? problemId : undefined}
        value={draft}
        onChange={({ target }) => {
          setDraft(target.value);
          setProblem(undefined);
        }}
        onKeyDown={onKeyDown}
        // What cannot be saved stays open, so nothing people typed is lost.
        onBlur={save}
        autoComplete="off"
        className={cn(look, "bg-background text-base outline-2 aria-invalid:outline-destructive sm:text-sm")}
      />
      {problem && (
        <p id={problemId} role="alert" className="mt-1 text-xs text-destructive">
          {problem}
        </p>
      )}
    </div>
  );
}

export function Section({ title, extra, children, className }: { title: string; extra?: ReactNode; children: ReactNode; className?: string }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={className}>
      <div className="mb-2 flex h-8 items-center justify-between gap-3">
        <h3 id={id} className="text-base font-semibold">
          {title}
        </h3>
        {extra}
      </div>
      {children}
    </section>
  );
}

export function ContactIcon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
