import { memo } from "react";
import type { TokenKind } from "@/components/presets/code-block-highlight";
import type { Row } from "@/components/presets/code-review-lines";
import { cn } from "@/lib/utils";

const tones: Record<TokenKind, string> = {
  plain: "",
  name: "text-blue-ink",
  number: "text-orange-ink",
  keyword: "text-purple-ink",
  string: "text-green-ink",
  punctuation: "text-muted-foreground",
  comment: "text-muted-foreground italic",
};

export const tint = {
  same: "",
  added: "bg-[color-mix(in_oklab,var(--green-soft)_45%,var(--card))]",
  removed: "bg-[color-mix(in_oklab,var(--red-soft)_45%,var(--card))]",
};
export const signTone = { same: "", added: "text-green-ink", removed: "text-red-ink" };
const tags = { same: "span", added: "ins", removed: "del" } as const;
const signs = { same: "", added: "+", removed: "−" };

/** The code of a line. Words that changed stand out, and removed ones are crossed out. */
export function CodeText({ row }: { row: Row }) {
  const Tag = tags[row.kind];
  // A long line goes on a little further in than where it starts.
  const [space] = /^\s*/.exec(row.pieces.map(({ text }) => text).join("")) ?? [""];
  const indent = Math.min(space.replaceAll("\t", "  ").length + 2, 14);
  return (
    <Tag style={{ paddingLeft: `${indent}ch`, textIndent: `-${indent}ch` }} className="min-w-0 wrap-anywhere whitespace-pre-wrap no-underline">
      {row.pieces.map(({ text, kind, changed }, index) => (
        <span
          key={index}
          className={cn(row.kind !== "removed" && tones[kind], changed && (row.kind === "removed" ? "rounded-[3px] bg-red-soft text-red-ink" : "rounded-[3px] bg-green-soft text-green-ink"))}
        >
          {text}
        </span>
      ))}
      {"\n"}
    </Tag>
  );
}

export interface LineProps {
  row: Row;
  /** Tab stops here. The arrow keys go to the other lines. */
  isStop: boolean;
  /** Lines people picked, and lines that have comments. */
  mark?: "picked" | "commented";
}

/** The number and the sign are drawn with CSS, so they are not part of the text people copy. */
export const Line = memo(function Line({ row, isStop, mark }: LineProps) {
  return (
    <div
      data-line={row.key}
      className={cn(
        "group/line relative grid grid-cols-[2.75rem_1rem_minmax(0,1fr)] pr-3 @2xl:grid-cols-[3.5rem_1.25rem_minmax(0,1fr)]",
        tint[row.kind],
        mark && "before:absolute before:inset-y-0 before:left-0 before:w-0.75 before:bg-primary",
        mark === "commented" && "before:opacity-50",
        mark === "picked" && "bg-[color-mix(in_oklab,var(--chosen)_70%,var(--card))]",
      )}
    >
      <button
        type="button"
        tabIndex={isStop ? 0 : -1}
        aria-label={`Line ${row.line}${row.kind === "same" ? "" : `, ${row.kind}`}`}
        data-text={row.line}
        className="relative flex min-h-6 cursor-pointer justify-end pr-2 text-xs/6 text-muted-foreground tabular-nums -outline-offset-2 outline-ring select-none before:content-[attr(data-text)] focus-visible:text-foreground focus-visible:outline-2"
      >
        <span
          aria-hidden="true"
          className="absolute top-0.75 left-1.5 hidden size-4.5 place-items-center rounded-[5px] bg-primary text-primary-foreground group-hover/line:grid group-focus-within/line:grid [@media(hover:none)]:hidden!"
        >
          <svg className="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
      </button>
      <span aria-hidden="true" data-text={signs[row.kind]} className={cn("font-medium select-none before:content-[attr(data-text)]", signTone[row.kind])} />
      <CodeText row={row} />
    </div>
  );
});
