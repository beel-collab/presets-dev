"use client";

import { type KeyboardEvent, useId, useRef } from "react";
import { Button } from "@/components/presets/button";
import type { Words } from "@/components/presets/code-review-types";
import { Kbd } from "@/components/presets/kbd";
import { Textarea } from "@/components/presets/textarea";

export interface ComposerProps {
  /** What it is for, such as "Comment on lines 12 to 14". Screen readers say it. */
  label: string;
  words: Words;
  /** The code a suggestion starts with. Without it there are no suggestions. */
  original?: string;
  /** What the main button says. */
  action: string;
  saving?: boolean;
  /** Something would be lost on cancel. */
  changed: boolean;
  onChange: (words: Words) => void;
  onSave: () => void;
  onCancel: () => void;
}

/** Where people write a comment, an answer or a suggestion. What they type is kept by the block, so it can close and open again. */
export function Composer({ label, words, original, action, saving, changed, onChange, onSave, onCancel }: ComposerProps) {
  const id = useId();
  const isPlaced = useRef(false);
  const { text, suggestion } = words;
  const isEmpty = !text.trim() && (suggestion === undefined || suggestion === original);

  function handleKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      if (!isEmpty && !saving) onSave();
    }
    // Escape never throws words away. Cancel does, and it can be undone.
    if (event.key === "Escape" && !changed) onCancel();
  }

  return (
    <form
      aria-label={label}
      onKeyDown={handleKeyDown}
      onSubmit={(event) => {
        event.preventDefault();
        if (!isEmpty) onSave();
      }}
      className="flex min-w-0 flex-col gap-3"
    >
      <Textarea
        autoFocus
        aria-label={label}
        placeholder={original === undefined ? "Write an answer" : "Write a comment"}
        value={text}
        onFocus={({ target }) => {
          // The first time, people go on where the words end.
          if (!isPlaced.current) target.setSelectionRange(text.length, text.length);
          isPlaced.current = true;
        }}
        onChange={(event) => onChange({ ...words, text: event.target.value })}
        className="min-h-18"
      />
      {suggestion !== undefined && (
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <label htmlFor={`${id}code`}>New code for these lines</label>
            <button
              type="button"
              onClick={(event) => {
                event.currentTarget.closest("form")?.querySelector("textarea")?.focus();
                onChange({ ...words, suggestion: undefined });
              }}
              className="h-6 cursor-pointer rounded-(--radius-button) px-1.5 outline-ring hover:text-foreground focus-visible:outline-2"
            >
              Remove
            </button>
          </div>
          <Textarea
            id={`${id}code`}
            autoFocus={suggestion === original}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            translate="no"
            value={suggestion}
            onChange={(event) => onChange({ ...words, suggestion: event.target.value })}
            className="min-h-10 bg-background font-mono leading-6 [tab-size:2] sm:text-xs"
          />
        </div>
      )}
      <div className="flex flex-wrap items-center justify-end gap-2">
        {original !== undefined && suggestion === undefined && (
          <Button type="button" variant="ghost" size="sm" className="mr-auto -ml-3 text-muted-foreground pointer-coarse:h-11" onClick={() => onChange({ ...words, suggestion: original })}>
            Suggest a change
          </Button>
        )}
        <Button type="button" variant="ghost" size="sm" className="pointer-coarse:h-11" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm" loading={saving} disabled={isEmpty} className="pointer-coarse:h-11">
          {action}
          <Kbd keys="mod+enter" aria-hidden="true" className="opacity-60 [@media(hover:none)]:hidden" />
        </Button>
      </div>
    </form>
  );
}
