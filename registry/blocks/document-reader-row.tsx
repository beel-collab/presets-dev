"use client";

import { type FormEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { DatePicker } from "@/components/presets/date-picker";
import { type DocumentValue, isDay, needsCheck, type RawValue } from "@/components/presets/document-reader-values";
import { Input } from "@/components/presets/input";
import { MoneyInput } from "@/components/presets/money-input";
import { cn } from "@/lib/utils";

export interface ValueRowProps {
  value: DocumentValue;
  isOpen: boolean;
  write: (value: RawValue) => string;
  /** Whether the sum comes out right with this value. Undefined when it is in no sum. */
  fits: (value: RawValue) => boolean | undefined;
  onOpen: () => void;
  /** A person says that this is the right value. */
  onCheck: (value: RawValue) => void;
  currency: string;
  locale: string;
}

/** One value. Open, it says why the AI is not sure, and takes the answer with one press. */
export function ValueRow({ value, isOpen, write, fits, onOpen, onCheck, currency, locale }: ValueRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const row = useRef<HTMLLIElement>(null);
  const { id, label, note, options, isChecked, before } = value;
  const isUnsure = needsCheck(value);
  const isEmpty = value.value === null || value.value === "";
  const editLabel = isUnsure && options?.length ? "Other" : "Change";
  if (isEditing && !isOpen) setIsEditing(false);

  function edit() {
    flushSync(() => setIsEditing(true));
    if (!matchMedia("(pointer: coarse)").matches) row.current?.querySelector<HTMLInputElement>("form input")?.focus();
  }

  return (
    <li ref={row} className={cn("scroll-mt-76 scroll-mb-24 rounded-lg transition-colors duration-200 motion-reduce:transition-none @3xl:scroll-m-6", isOpen && "bg-muted")}>
      <button
        type="button"
        data-value={id}
        aria-expanded={isOpen}
        onClick={onOpen}
        className="flex w-full cursor-pointer items-start gap-3 rounded-lg px-3 py-2 text-left leading-5 pointer-coarse:py-3 outline-ring transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none"
      >
        <span className="w-24 shrink-0 text-muted-foreground wrap-anywhere">{label}</span>
        <span className={cn("min-w-0 flex-1 font-medium wrap-anywhere tabular-nums", isEmpty && "font-normal text-muted-foreground")}>
          {write(value.value)}
          {before !== undefined && (
            <span className="block font-normal text-muted-foreground">
              was <s>{write(before)}</s>
            </span>
          )}
        </span>
        {isUnsure ? (
          <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-yellow-ink" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="Not sure">
            <path d="M12 4.5 3.5 19h17zM12 10.5v3.5M12 16.5v.01" />
          </svg>
        ) : (
          isChecked && (
            <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-success" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="Checked">
              <path d="m6 12.5 4 4 8-9" pathLength={1} strokeDasharray="1 2" className="transition-[stroke-dashoffset] duration-300 ease-out [stroke-dashoffset:0] motion-reduce:transition-none starting:[stroke-dashoffset:1]" />
            </svg>
          )
        )}
      </button>
      {isOpen && (
        <div className="px-3 pt-1 pb-3 motion-safe:transition-opacity motion-safe:duration-200 motion-safe:starting:opacity-0">
          {note && <p className="mb-3 text-pretty text-muted-foreground">{note}</p>}
          {isEditing ? (
            <EditForm
              value={value}
              currency={currency}
              locale={locale}
              onSave={onCheck}
              onCancel={() => {
                flushSync(() => setIsEditing(false));
                row.current?.querySelector("button")?.focus();
              }}
            />
          ) : (
            <div className="flex flex-wrap gap-2">
              {isUnsure &&
                (options?.length ? (
                  options.map((option) => (
                    <Button key={option} variant="secondary" className="pointer-coarse:h-11" onClick={() => onCheck(option)}>
                      {write(option)}
                      {fits(option) && <span className="rounded-full bg-green-soft px-1.5 py-0.5 text-xs text-green-ink">adds up</span>}
                    </Button>
                  ))
                ) : (
                  <Button className="pointer-coarse:h-11" onClick={() => onCheck(value.value)}>
                    {isEmpty ? "There is none" : "That is right"}
                  </Button>
                ))}
              <Button variant="ghost" className={cn("pointer-coarse:h-11", !isUnsure && "bg-secondary")} aria-label={`${editLabel}, ${label}`} onClick={edit}>
                {editLabel}
              </Button>
            </div>
          )}
        </div>
      )}
    </li>
  );
}

function EditForm({ value: { label, kind, value: first }, currency, locale, onSave, onCancel }: { value: DocumentValue; currency: string; locale: string; onSave: (value: RawValue) => void; onCancel: () => void }) {
  const [value, setValue] = useState(first);
  function save(event: FormEvent) {
    event.preventDefault();
    onSave(typeof value === "string" ? value.trim() || null : value);
  }
  return (
    <form
      onSubmit={save}
      onKeyDown={(event) => {
        // The calendar is not inside this box, and closes itself.
        if (event.key === "Escape" && !event.defaultPrevented && event.currentTarget.contains(event.target as Node)) onCancel();
      }}
      className="grid gap-2"
    >
      {kind === "amount" ? (
        <MoneyInput aria-label={label} currency={currency} locale={locale} value={typeof value === "number" ? value : null} onValueChange={setValue} />
      ) : kind === "date" ? (
        <DatePicker aria-label={label} locale={locale} value={isDay(value) ? value : null} onValueChange={setValue} />
      ) : (
        <Input aria-label={label} value={String(value ?? "")} onValueChange={setValue} />
      )}
      <div className="flex gap-2">
        <Button type="submit" className="pointer-coarse:h-11">
          Save
        </Button>
        <Button variant="ghost" className="pointer-coarse:h-11" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
