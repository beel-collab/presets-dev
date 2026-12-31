"use client";

import { type KeyboardEvent, type Ref, type RefObject, useEffect, useRef } from "react";
import { Button } from "@/components/presets/button";
import type { Writing } from "@/components/presets/comments-state";
import { Kbd } from "@/components/presets/kbd";
import { MentionInput, type MentionLists, type MentionValue } from "@/components/presets/mention-input";
import { cn } from "@/lib/utils";

export interface CommentsComposerProps {
  writing: Writing;
  /** A box for each thing people write, so each has its own undo. */
  draftKey: string;
  value: MentionValue;
  onValueChange: (value: MentionValue) => void;
  onSend: () => void;
  onCancel: () => void;
  lists: MentionLists;
  boxRef: Ref<HTMLTextAreaElement>;
}

const words = {
  new: { label: "New comment", placeholder: "Write a comment", action: "Comment" },
  answer: { label: "Your answer", placeholder: "Write an answer", action: "Answer" },
  edit: { label: "Your comment", placeholder: "Write a comment", action: "Save" },
};

/** The one box for everything people write here. It stays at the bottom edge while they read. */
export function CommentsComposer({ writing, draftKey, value, onValueChange, onSend, onCancel, lists, boxRef }: CommentsComposerProps) {
  const form = useRef<HTMLFormElement>(null);
  const { kind } = writing;
  const { label, placeholder, action } = words[kind];
  const isEmpty = !value.text.trim();
  const isChanged = kind === "edit" ? value.text !== writing.comment.body.text : !isEmpty;

  function handleKeyDown(event: KeyboardEvent) {
    // Escape never throws words away.
    if (event.key === "Escape" && kind !== "new" && !isChanged) onCancel();
  }

  function mention() {
    const field = form.current?.querySelector("textarea");
    if (!field) return;
    field.focus();
    const needsSpace = /\S$/.test(field.value.slice(0, field.selectionStart));
    document.execCommand("insertText", false, needsSpace ? " @" : "@");
  }

  return (
    <form
      ref={form}
      aria-label={label}
      onSubmit={(event) => {
        event.preventDefault();
        if (!isEmpty) onSend();
      }}
      className="overflow-hidden rounded-xl border border-input bg-background outline-ring transition-colors has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:-outline-offset-1"
    >
      {kind !== "new" && (
        <div className="flex h-9 items-center gap-2 bg-blue-soft/60 pr-1 pl-3 text-xs pointer-coarse:h-11">
          <Icon path={kind === "edit" ? pencil : arrow} className="size-3.5 text-blue-ink" />
          <p className="min-w-0 flex-1 truncate">
            {kind === "edit" ? (
              "Editing your comment"
            ) : (
              <>
                Answering <span className="font-medium">{writing.to.author.name}</span>
              </>
            )}
          </p>
          <Button type="button" variant="ghost" size="icon" aria-label={kind === "edit" ? "Stop editing" : "Stop answering"} className="size-7 pointer-coarse:size-11" onClick={onCancel}>
            <Icon path="M18 6 6 18M6 6l12 12" />
          </Button>
        </div>
      )}
      <MentionInput
        key={draftKey}
        ref={boxRef}
        side="top"
        aria-label={label}
        placeholder={placeholder}
        lists={lists}
        value={value}
        onValueChange={onValueChange}
        onKeyDown={handleKeyDown}
        className="max-h-44 min-h-10 rounded-none border-0 bg-transparent outline-none has-[textarea:focus-visible]:outline-none"
      />
      <div className="flex items-center gap-2 p-1.5 pt-0.5">
        <Button type="button" variant="ghost" size="icon" aria-label="Name someone" className="size-8 text-muted-foreground pointer-coarse:size-11" onClick={mention}>
          <Icon path="M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zm0 0v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.6 7.2" />
        </Button>
        <Button type="submit" size="sm" disabled={isEmpty} focusableWhenDisabled className="ml-auto pointer-coarse:h-11 pointer-coarse:px-4">
          {action}
          <Kbd keys="mod+enter" aria-hidden="true" className="opacity-70 [@media(hover:none)]:hidden" />
        </Button>
      </div>
    </form>
  );
}

/** Keeps an element that sticks to the bottom edge above the keyboard of a phone. The keyboard covers the page and the page does not know. */
export function useAboveKeyboard(element: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    function move() {
      const covered = view!.scale > 1.01 ? 0 : document.documentElement.clientHeight - view!.height - view!.offsetTop;
      // The bars of the browser come and go, too. A keyboard is much higher.
      element.current?.style.setProperty("--keyboard", covered > 100 ? `${Math.round(covered)}px` : "0px");
    }
    view.addEventListener("resize", move);
    view.addEventListener("scroll", move);
    return () => {
      view.removeEventListener("resize", move);
      view.removeEventListener("scroll", move);
    };
  }, [element]);
}

export const pencil = "M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17zM14.5 7.5l3 3";
export const arrow = "M9 14 4 9l5-5M4 9h10a6 6 0 0 1 6 6v5";

export function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("size-4 shrink-0", className)}>
      <path d={path} />
    </svg>
  );
}
