"use client";

import { type KeyboardEvent, useRef } from "react";
import type { Cell, GridColumn } from "@/components/presets/data-grid-values";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";

export interface DataGridEditorProps {
  column: GridColumn;
  /** The text to start with. */
  start: string;
  label: string;
  isWrong: boolean;
  onType: (text: string) => void;
  /** Saves and moves on. Returns false when the text does not fit. */
  onFinish: (text: string, move?: Partial<Cell>, focus?: boolean) => boolean;
  onCancel: () => void;
}

const look = "absolute inset-0 size-full rounded-none border-0 bg-background px-3 text-base outline-2 -outline-offset-2 outline-ring sm:text-sm";

/** The field that lies over a cell while people change it. */
export function DataGridEditor({ column, start, label, isWrong, onType, onFinish, onCancel }: DataGridEditorProps) {
  const isDone = useRef(false);

  function finish(text: string, move?: Partial<Cell>, focus?: boolean) {
    // Closing the field also takes the focus from it, which would save a second time.
    if (!isDone.current) isDone.current = onFinish(text, move, focus);
  }

  if (column.type === "select") {
    return (
      <Select
        defaultOpen
        defaultValue={start || null}
        onValueChange={(value) => finish(value ?? "")}
        onOpenChange={(open) => {
          if (!open && !isDone.current) requestAnimationFrame(() => !isDone.current && onCancel());
        }}
      >
        <SelectTrigger aria-label={label} className={look}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {column.options?.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  function press(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    const { value } = event.currentTarget;
    if (event.key === "Enter") finish(value, { row: event.shiftKey ? -1 : 1 });
    else if (event.key === "Tab") finish(value, { column: event.shiftKey ? -1 : 1 });
    else if (event.key === "Escape") {
      isDone.current = true;
      onCancel();
    } else return;
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <input
      autoFocus
      aria-label={label}
      aria-invalid={isWrong || undefined}
      autoComplete="off"
      inputMode={column.type === "number" ? "decimal" : undefined}
      enterKeyHint="done"
      defaultValue={start}
      onFocus={({ target }) => target.setSelectionRange(target.value.length, target.value.length)}
      onChange={(event) => onType(event.target.value)}
      onKeyDown={press}
      onBlur={(event) => finish(event.target.value, undefined, false)}
      className={`${look} aria-invalid:outline-destructive ${column.type === "number" ? "text-right tabular-nums" : ""}`}
    />
  );
}
