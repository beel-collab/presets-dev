"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TextRange {
  start: number;
  end: number;
}

export interface WriterFieldProps extends Omit<ComponentProps<"textarea">, "value" | "onChange"> {
  value: string;
  onValueChange: (value: string) => void;
  /** Words to mark. */
  mark?: TextRange;
  /** How the mark looks: chosen words, words the AI works on, or words that just came in. */
  markState?: "chosen" | "working" | "new";
  "data-part"?: string;
}

/** A text field that is as high as its text. The same text lies behind it, so marks can show and be measured. */
export function WriterField({ value, onValueChange, mark, markState = "chosen", className, hidden, ...props }: WriterFieldProps) {
  let text: ReactNode = value;
  if (mark) {
    text = (
      <>
        {value.slice(0, mark.start)}
        <mark
          key={`${markState} ${markState === "new" ? mark.start : ""}`}
          data-state={markState}
          className={cn(
            "rounded-[3px] bg-chosen box-decoration-clone text-transparent",
            // The field shows its own selection while people are in it.
            markState === "chosen" && "group-has-[textarea:focus]/field:bg-transparent",
            markState === "working" && "motion-safe:animate-pulse",
            markState === "new" && "bg-transparent motion-safe:[animation:writer-new_1200ms_ease-out]",
          )}
        >
          {value.slice(mark.start, mark.end)}
        </mark>
        {value.slice(mark.end)}
      </>
    );
  }
  return (
    <div hidden={hidden} className={cn("group/field grid *:col-start-1 *:row-start-1 *:wrap-break-word *:whitespace-pre-wrap", hidden && "hidden", className)}>
      <style href="ai-writer" precedence="default">
        {"@keyframes writer-new { from, 30% { background-color: var(--green-soft) } }"}
      </style>
      <div aria-hidden="true" className="pointer-events-none min-w-0 text-transparent select-none">
        {text}
        {/* Gives an empty last line its height. */}
        {"\u200b"}
      </div>
      <textarea
        rows={1}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        className="relative w-full min-w-0 resize-none overflow-hidden bg-transparent outline-none placeholder:text-muted-foreground"
        {...props}
      />
    </div>
  );
}

/** Where a range is after the text around it changed. Undefined when the words in it changed. */
export function followRange({ start, end }: TextRange, before: string, after: string): TextRange | undefined {
  if (after.startsWith(before.slice(0, end))) return { start, end };
  const moved = after.length - before.length;
  if (start + moved >= 0 && after.endsWith(before.slice(start))) return { start: start + moved, end: end + moved };
}
