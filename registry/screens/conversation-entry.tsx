"use client";

import { useState } from "react";
import { CopyButton } from "@/components/presets/copy-button";
import type { Entry } from "@/components/presets/conversation-state";
import { channelNames, channelTints, SupportIcon } from "@/components/presets/support-actions";
import { writeClock } from "@/components/presets/support-talk";
import { cn } from "@/lib/utils";

export interface ConversationEntryProps {
  entry: Entry;
  /** The name of the person who is signed in. */
  me: string;
  /** A fact in the draft comes from here. */
  isSource: boolean;
}

/** One moment in the talk. The icon on the line says how it reached the team. */
export function ConversationEntry({ entry, me, isSource }: ConversationEntryProps) {
  const { kind, from, isTeam, channel, at, text, minutes, lines, isSending } = entry;
  const [showsLines, setShowsLines] = useState(false);
  const isNote = kind === "note";
  const name = from === me ? "You" : from;

  return (
    <article data-source={entry.id} className="group/entry relative grid scroll-my-6 grid-cols-[2rem_minmax(0,1fr)] gap-x-3 text-sm @xl:gap-x-4">
      <span aria-hidden="true" className="absolute top-9 -bottom-5 left-4 w-px bg-border in-[[data-message]:last-child]:hidden" />
      <span className={cn("grid size-8 place-items-center rounded-full", isNote ? "bg-yellow-soft text-yellow-ink" : channelTints[channel])}>
        <SupportIcon name={isNote ? "note" : channel} />
      </span>
      <div
        className={cn(
          "min-w-0 rounded-xl bg-card px-4 pt-1.5 pb-3 transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none",
          isTeam && "bg-chosen/40",
          kind === "call" && "bg-purple-soft/50",
          isNote && "bg-yellow-soft/70",
          isSource && (isNote ? "ring-1 ring-yellow-ink/50" : "ring-1 ring-primary/50"),
        )}
      >
        <div className="flex min-h-8 items-center gap-2">
          <h2 className="min-w-0 truncate font-medium">
            {name}
            <span className="font-normal text-muted-foreground">
              {isNote ? ", note" : kind === "call" ? `, call of ${minutes} min` : ""}
              {kind === "message" && <span className="sr-only">, {channelNames[channel]}</span>}
            </span>
          </h2>
          <time dateTime={at} className="shrink-0 text-xs text-muted-foreground">
            {isSending ? "Sending" : writeClock(at)}
          </time>
          <CopyButton value={text} aria-label="Copy this text" className="-my-1 -mr-1 ml-auto size-8 text-muted-foreground opacity-0 group-hover/entry:opacity-100 focus-visible:opacity-100 pointer-coarse:hidden" />
        </div>
        <p className={cn("leading-6 wrap-anywhere whitespace-pre-line", isSending && "opacity-60")}>{text}</p>
        {lines && (
          <>
            <button
              type="button"
              aria-expanded={showsLines}
              onClick={() => setShowsLines(!showsLines)}
              className="mt-1 h-8 cursor-pointer rounded-(--radius-button) font-medium underline-offset-4 outline-ring hover:underline focus-visible:outline-2"
            >
              {showsLines ? "Hide what was said" : "Show what was said"}
            </button>
            {showsLines && (
              <dl className="mt-1 mb-1 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 rounded-lg bg-card p-4 leading-6 transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0">
                {lines.map((line, index) => (
                  <div key={index} className="contents">
                    <dt className="text-muted-foreground">{line.from}</dt>
                    <dd>{line.text}</dd>
                  </div>
                ))}
              </dl>
            )}
          </>
        )}
      </div>
    </article>
  );
}
