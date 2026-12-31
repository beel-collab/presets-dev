"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/presets/button";
import type { Picked } from "@/components/presets/code-review-pick";
import type { Review } from "@/components/presets/code-review-state";
import { count, placeName } from "@/components/presets/code-review-types";
import { Kbd } from "@/components/presets/kbd";
import { cn } from "@/lib/utils";

export interface CodeReviewBarProps {
  review: Review;
  picked?: Picked;
  onWrite: (picked: Picked) => void;
  onClear: () => void;
  /** Such as "2 of 5". Phones show it on the button that opens the files. */
  position: string;
  open: number;
  onFiles: () => void;
  /** Leave it out when there is only one file. */
  onNextFile?: () => void;
  onNextComment: () => void;
  onFinish: () => void;
}

const line = "flex min-h-11 items-center gap-2 border-b px-4 py-1 text-sm transition-[opacity,translate] duration-200 motion-reduce:transition-none starting:translate-y-1.5 starting:opacity-0";
const touch = "pointer-coarse:h-11";

/** Stays at the lower edge: where to go next, what just happened, and the way to finish. */
export function CodeReviewBar({ review, picked, onWrite, onClear, position, open, onFiles, onNextFile, onNextComment, onFinish }: CodeReviewBarProps) {
  const { notice, drafts } = review;
  return (
    <div className="sticky bottom-0 z-2 rounded-b-xl border-t bg-card">
      {/* Always there, so screen readers hear what comes in. */}
      <div role={notice?.error ? "alert" : "status"}>
        {notice && (
          <div key={notice.text} className={line}>
            <p className={cn("min-w-0 flex-1 text-pretty", notice.error && "text-destructive")}>{notice.text}</p>
            {notice.undo && (
              <Button size="sm" variant="ghost" className={touch} onClick={review.undo}>
                Undo
              </Button>
            )}
            <Button size="sm" variant="ghost" aria-label="Close" className={cn("w-8 px-0 text-muted-foreground pointer-coarse:w-11", touch)} onClick={review.clearNotice}>
              <Icon path="M18 6 6 18M6 6l12 12" />
            </Button>
          </div>
        )}
      </div>
      {picked && !picked.isDragging && (
        <div className={line}>
          <p role="status" className="min-w-0 flex-1 leading-5">
            {placeName(picked)}
            <span className="hidden text-xs text-muted-foreground [@media(hover:none)]:block">Tap another line for more</span>
          </p>
          <Button size="sm" variant="ghost" className={touch} onClick={onClear}>
            Clear
          </Button>
          <Button size="sm" className={touch} onClick={() => onWrite(picked)}>
            Comment
          </Button>
        </div>
      )}
      <div className="flex min-h-11 items-center gap-1 px-2 py-1">
        <Button size="sm" variant="ghost" aria-label={`Files. This is ${position}`} className={cn("px-2.5 tabular-nums @2xl:hidden", touch)} onClick={onFiles}>
          <Icon path="M4 6h16M4 12h16M4 18h10" />
          {position}
        </Button>
        {onNextFile && (
          <Button size="sm" variant="ghost" aria-keyshortcuts="F" className={cn("px-2.5", touch)} onClick={onNextFile}>
            <Icon path="m9 6 6 6-6 6" className="@2xl:hidden" />
            <Hint keys="F">Next file</Hint>
          </Button>
        )}
        <Button size="sm" variant="ghost" aria-keyshortcuts="N" disabled={open === 0} focusableWhenDisabled className={cn("px-2.5 tabular-nums", touch)} onClick={onNextComment}>
          <Icon path="M20 11.5a7.5 7.5 0 0 1-11 6.6L4 19.5l1.4-4.6A7.5 7.5 0 1 1 20 11.5Z" className="@2xl:hidden" />
          <span className="@2xl:hidden">
            {open}
            <span className="sr-only"> open.</span>
          </span>
          <Hint keys="N">Next comment</Hint>
        </Button>
        <Button size="sm" aria-label={`Finish review${drafts.length ? `, ${count(drafts.length, "comment")} not sent` : ""}`} className={cn("ml-auto", touch)} onClick={onFinish}>
          <span>
            Finish<span className="@max-2xl:hidden"> review</span>
          </span>
          {drafts.length > 0 && <span className="-mr-1 min-w-5 rounded-full bg-primary-foreground/18 px-1.5 leading-5 tabular-nums">{drafts.length}</span>}
        </Button>
      </div>
    </div>
  );
}

function Hint({ keys, children }: { keys: string; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 @max-2xl:sr-only">
      {children}
      <Kbd keys={keys} aria-hidden="true" className="text-muted-foreground [@media(hover:none)]:hidden" />
    </span>
  );
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
