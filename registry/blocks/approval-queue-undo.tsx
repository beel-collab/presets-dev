"use client";

import { useState } from "react";
import type { WaitingDecision } from "@/components/presets/approval-queue-time";
import { Button } from "@/components/presets/button";
import { Input } from "@/components/presets/input";
import { cn } from "@/lib/utils";

export interface UndoBarProps {
  /** The answers that can still be taken back. The newest is last. */
  waiting: WaitingDecision[];
  time: number;
  held: boolean;
  /** The time stops while people point at it or are in it. */
  onHold: (held: boolean) => void;
  onUndo: () => void;
  /** Sends the last answer at once, with a reason. */
  onReason: (reason: string) => void;
}

/** Stays at the lower edge while an answer can still be taken back. */
export function UndoBar({ waiting, time, held, onHold, onUndo, onReason }: UndoBarProps) {
  const last = waiting.at(-1);
  const { id, answer, effect, rule } = last?.decision ?? {};
  const [reason, setReason] = useState<{ id: string; text: string }>();
  const words = !last ? "" : answer === "refused" ? "Refused" : rule ? "Approved, with a rule" : effect ? "Approved with your changes" : "Approved";
  const isWriting = last && reason && reason.id === id;

  return (
    <div className="sticky bottom-[max(1rem,env(safe-area-inset-bottom))] z-1 mt-4 h-12">
      <style href="approval-queue" precedence="default">
        {"@keyframes approval-queue-time { to { scale: 0 1 } }"}
      </style>
      <p role="status" className="sr-only">
        {last && `${words}: ${last.title}. Press Z to undo.`}
      </p>
      {last && (
        <div
          role="group"
          aria-label="Last answer"
          onPointerEnter={(event) => event.pointerType === "mouse" && onHold(true)}
          onPointerLeave={(event) => event.pointerType === "mouse" && !event.currentTarget.contains(document.activeElement) && onHold(false)}
          onFocus={() => !held && onHold(true)}
          onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && !event.currentTarget.matches(":hover") && onHold(false)}
          className="relative flex h-12 items-center gap-1 overflow-hidden rounded-xl border border-transparent bg-popover shadow-(--shadow-popup) pr-2 pl-4 text-sm text-popover-foreground transition-[opacity,translate] duration-200 motion-reduce:transition-none starting:translate-y-2 starting:opacity-0"
        >
          {isWriting ? (
            <form
              className="flex min-w-0 flex-1 gap-1"
              onSubmit={(event) => {
                event.preventDefault();
                onReason(reason.text.trim());
                setReason(undefined);
              }}
              onKeyDown={(event) => {
                if (event.key !== "Escape") return;
                event.stopPropagation();
                setReason(undefined);
                (event.currentTarget.closest("section") as HTMLElement).focus({ preventScroll: true });
              }}
            >
              <Input autoFocus aria-label="Why did you refuse?" placeholder="Why? The agent learns from it" value={reason.text} onValueChange={(text) => setReason({ ...reason, text })} className="-ml-2 h-8" />
              <Button type="submit" size="sm" disabled={!reason.text.trim()}>
                Send
              </Button>
            </form>
          ) : (
            <>
              <p key={id} aria-hidden="true" className="min-w-0 flex-1 truncate transition-[opacity,translate] duration-200 motion-reduce:transition-none starting:translate-y-1.5 starting:opacity-0">
                <span className={cn("mr-1.5 rounded-full px-2 py-0.5 text-xs font-medium", answer === "refused" ? "bg-red-soft text-red-ink" : "bg-green-soft text-green-ink")}>{words}</span>
                <span className="text-muted-foreground">{last.title}</span>
              </p>
              {id && answer === "refused" && (
                <Button size="sm" variant="ghost" className="font-normal text-muted-foreground hover:text-foreground" onClick={() => setReason({ id, text: "" })}>
                  Say why
                </Button>
              )}
              <Button size="sm" variant="ghost" aria-keyshortcuts="Z" onClick={onUndo}>
                Undo
                <kbd aria-hidden="true" className="rounded-[4px] border border-current/35 px-1 font-sans text-[0.6875rem] leading-4 [@media(hover:none)]:hidden">
                  Z
                </kbd>
              </Button>
            </>
          )}
          {/* How much time is left. */}
          <span
            key={`${id} ${last.at}`}
            aria-hidden="true"
            style={{ animationDuration: `${time}ms`, animationPlayState: held ? "paused" : "running" }}
            className={cn("absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary [animation:approval-queue-time_linear_forwards] motion-reduce:hidden rtl:origin-right", isWriting && "opacity-0")}
          />
        </div>
      )}
    </div>
  );
}
