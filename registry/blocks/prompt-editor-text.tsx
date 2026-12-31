"use client";

import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { fillPrompt, type PromptValue, splitPrompt, tintOf } from "@/components/presets/prompt-editor-names";
import { cn } from "@/lib/utils";

export interface GrowingTextProps extends Omit<ComponentProps<"textarea">, "value" | "onChange"> {
  value: string;
  onValueChange: (value: string) => void;
  /** The same text again, with marks. It lies behind the field. */
  marks?: ReactNode;
  boxClassName?: string;
}

/** A text field that is as high as its text, in every browser. */
export function GrowingText({ value, onValueChange, marks = value, boxClassName, className, ...props }: GrowingTextProps) {
  return (
    <div className={cn("grid *:col-start-1 *:row-start-1 *:wrap-break-word *:whitespace-pre-wrap", boxClassName)}>
      <div aria-hidden="true" className={cn("pointer-events-none min-w-0 text-transparent select-none", className)}>
        {marks}
        {/* Gives an empty last line its height. */}
        {"\u200b"}
      </div>
      <textarea
        rows={1}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        className={cn("relative w-full min-w-0 resize-none overflow-hidden bg-transparent outline-none placeholder:text-muted-foreground", className)}
        {...props}
      />
    </div>
  );
}

const mark = "rounded-[5px] box-decoration-clone py-0.5 transition-shadow motion-reduce:transition-none";
const lit = "shadow-[0_0_0_2px_var(--ring)]";
const prose = "text-base leading-7 @2xl:text-sm";

export interface PromptTextProps extends Omit<GrowingTextProps, "marks"> {
  fields: PromptValue[];
  /** The variable people work on at its field. Its places in the text light up. */
  active?: string;
}

/** The prompt itself, where every variable has the color of its field. */
export function PromptText({ value, onValueChange, fields, active, onKeyDown, ...props }: PromptTextProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    onKeyDown?.(event);
    const { value, selectionStart: at, selectionEnd } = event.currentTarget;
    if (event.defaultPrevented || event.nativeEvent.isComposing || at !== selectionEnd) return;
    // The second { brings its two }} along.
    if (event.key === "{" && value[at - 1] === "{" && value[at - 2] !== "{" && value.slice(at, at + 2) !== "}}") {
      event.preventDefault();
      typeInto(event.currentTarget, "{}}", onValueChange);
      event.currentTarget.setSelectionRange(at + 1, at + 1);
    }
    // People who close them by hand only step over them.
    if (event.key === "}" && value[at] === "}" && /\{\{[^{}\n]*\}?$/.test(value.slice(0, at))) {
      event.preventDefault();
      event.currentTarget.setSelectionRange(at + 1, at + 1);
    }
  }

  return (
    <GrowingText
      value={value}
      onValueChange={onValueChange}
      onKeyDown={handleKeyDown}
      className={prose}
      marks={splitPrompt(value).map(({ kind, text, at, name }) =>
        kind === "text" ? (
          text
        ) : (
          <mark
            key={at}
            data-name={name}
            className={cn(mark, name === undefined ? "bg-red-soft" : tintOf(name, fields), "text-transparent", name !== undefined && name === active && lit)}
          >
            {text}
          </mark>
        ),
      )}
      {...props}
    />
  );
}

/** Puts words in the way typing does, so Ctrl + Z takes them back. */
export function typeInto(field: HTMLTextAreaElement, words: string, onValueChange: (value: string) => void) {
  const { value, selectionStart, selectionEnd } = field;
  if (!document.execCommand("insertText", false, words)) onValueChange(value.slice(0, selectionStart) + words + value.slice(selectionEnd));
}

/** What the model gets: the same text, with the values in place of the names. */
export function FilledText({ text, fields, active }: { text: string; fields: PromptValue[]; active?: string }) {
  const values = Object.fromEntries(fields.map(({ name, value }) => [name, value]));
  return (
    <p className={cn(prose, "wrap-break-word whitespace-pre-wrap")}>
      {splitPrompt(text).map(({ at, name, text: words }) =>
        name === undefined ? (
          words
        ) : (
          <span key={at} className={cn(mark, "px-1", tintOf(name, fields), name === active && lit, !values[name] && "italic")}>
            {fillPrompt(words, values) || `no ${name}`}
          </span>
        ),
      )}
    </p>
  );
}
