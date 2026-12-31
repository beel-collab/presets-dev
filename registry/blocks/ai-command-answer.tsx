"use client";

import type { RefObject } from "react";
import type { Talk, Turn } from "@/components/presets/ai-command-talk";
import { ApprovalChanges } from "@/components/presets/approval";
import { Button } from "@/components/presets/button";
import { Kbd } from "@/components/presets/kbd";
import { Markdown } from "@/components/presets/markdown";
import { renderSource, SourceList, Sources } from "@/components/presets/sources";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { useStayAtEnd } from "@/components/presets/use-stay-at-end";
import { cn } from "@/lib/utils";

const fadeIn = "motion-safe:transition-[opacity,translate] motion-safe:duration-200 motion-safe:starting:translate-y-1 motion-safe:starting:opacity-0";

/** All questions of this talk with their answers. New words keep the end in view. */
export function AiCommandAnswers({ talk, box }: { talk: Talk; box: RefObject<HTMLInputElement | null> }) {
  const { scroller, content } = useStayAtEnd();
  return (
    <div ref={scroller} tabIndex={0} role="region" aria-label="Answers" className="max-h-[min(34rem,68dvh)] overflow-y-auto overscroll-contain outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2">
      <div ref={content} className="divide-y">
        {talk.turns.map((turn) => (
          <Answer key={turn.id} turn={turn} talk={talk} box={box} />
        ))}
      </div>
    </div>
  );
}

function Answer({ turn, talk, box }: { turn: Turn; talk: Talk; box: RefObject<HTMLInputElement | null> }) {
  const { question, answer, sources, state, step, action } = turn;
  const working = state === "working";
  return (
    <section aria-label={question} aria-busy={working || undefined} className="grid grid-cols-[minmax(0,1fr)] gap-3 px-4 py-4.5">
      <h3 className="text-base font-semibold text-pretty wrap-anywhere">{question}</h3>
      {answer ? (
        <Sources sources={sources}>
          <Markdown text={answer} streaming={working} renderSource={renderSource} />
          {!working && sources.length > 0 && <SourceList className={cn("mt-1 [&_li]:flex [&_li]:grow [&_li>*]:h-auto [&_li>*]:w-full [&_li>*]:gap-1.5 [&_li>*]:py-3", fadeIn)} />}
        </Sources>
      ) : (
        working && (
          <p key={step} className={cn("text-sm", fadeIn)}>
            <TextShimmer>{step ?? "Thinking"}</TextShimmer>
          </p>
        )
      )}
      {action && !working && talk.canConfirm && <Action turn={turn} talk={talk} box={box} />}
      {(state === "stopped" || state === "failed") && (
        <div role={state === "failed" ? "alert" : undefined} className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
          <p className="text-muted-foreground">{state === "stopped" ? "You stopped this answer." : answer ? "The rest of the answer did not arrive." : "The answer did not arrive. Check your connection."}</p>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              talk.again(turn);
              box.current?.focus();
            }}
          >
            Try again
          </Button>
        </div>
      )}
    </section>
  );
}

/** Says exactly what will happen, and waits. */
function Action({ turn, talk, box }: { turn: Turn; talk: Talk; box: RefObject<HTMLInputElement | null> }) {
  const { outcome } = turn;
  const { title, description, changes, confirmLabel, doneText, destructive } = turn.action!;

  if (outcome === "done" || outcome === "cancelled")
    return (
      <p className={cn("flex items-start gap-2.5 rounded-xl bg-muted px-4 py-3 text-sm", fadeIn, outcome === "cancelled" && "text-muted-foreground")}>
        {outcome === "done" && (
          <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-green-soft text-green-ink">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-2.5">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </span>
        )}
        <span className="min-w-0 wrap-anywhere">{outcome === "done" ? doneText : `Cancelled: ${title}`}</span>
      </p>
    );
  return (
    <div role="group" aria-label={title} className={cn("overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm", fadeIn)}>
      <div className="grid gap-3 p-4">
        <div>
          <p className="font-semibold text-pretty wrap-anywhere">{title}</p>
          {description && <p className="mt-0.5 text-pretty text-muted-foreground">{description}</p>}
        </div>
        {changes && changes.length > 0 && <ApprovalChanges changes={changes} />}
        {outcome === "failed" && (
          <p role="alert" className="text-destructive">
            It did not work. You can try again.
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 border-t p-3">
        <Button
          variant="ghost"
          disabled={outcome === "running"}
          onClick={() => {
            talk.cancel(turn);
            box.current?.focus();
          }}
        >
          Cancel
        </Button>
        <Button
          variant={destructive ? "destructive" : "default"}
          loading={outcome === "running"}
          onClick={async () => {
            await talk.confirm(turn);
            // The button is gone when it worked, so the focus goes back to the box.
            requestAnimationFrame(() => document.activeElement?.contains(box.current) && box.current?.focus());
          }}
        >
          {confirmLabel}
          {!destructive && <Kbd keys="mod+enter" className="opacity-80 max-sm:hidden" />}
        </Button>
      </div>
    </div>
  );
}
