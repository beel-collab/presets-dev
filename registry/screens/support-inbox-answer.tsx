"use client";

import { type ReactNode, type Ref, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { Kbd } from "@/components/presets/kbd";
import type { Question } from "@/components/presets/support-inbox-state";
import { channelNames, channelTints, SupportIcon } from "@/components/presets/support-actions";
import { firstName, writeWhen } from "@/components/presets/support-talk";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { cn } from "@/lib/utils";

/** An answer people give often. {name} becomes the first name of the customer. */
export interface SavedAnswer {
  name: string;
  text: string;
}

export interface InboxAnswerProps {
  now: string;
  question: Question;
  draft: string;
  /** They go into the box, where they can still be changed. */
  savedAnswers: SavedAnswer[];
  /** Another person answered it just now. */
  isHeld: boolean;
  onDraft: (text: string) => void;
  onSend: (isLast: boolean) => void;
  /** Esc in the box. The text stays. */
  onLeave: () => void;
  boxRef?: Ref<HTMLTextAreaElement>;
  /** More buttons, for the sheet on small screens. */
  actions?: ReactNode;
  className?: string;
}

/** The talk so far and the box for the answer. It is under the row, or in a sheet on small screens. */
export function InboxAnswer({ now, question, draft, savedAnswers, isHeld, onDraft, onSend, onLeave, boxRef, actions, className }: InboxAnswerProps) {
  const { customer, channel, messages, writer, state } = question;
  const [showAll, setShowAll] = useState(false);
  const hidden = showAll ? 0 : Math.max(messages.length - 2, 0);
  const hasText = draft.trim() !== "";
  const other = writer ?? (isHeld ? messages.at(-1)?.from : undefined);

  return (
    <div className={cn("text-sm", className)}>
      <ol className="space-y-4">
        {hidden > 0 && (
          <li>
            <button
              type="button"
              // The button goes away, so the focus goes to the box.
              onClick={(event) => {
                event.currentTarget.closest("[data-answer]")?.querySelector("textarea")?.focus();
                setShowAll(true);
              }}
              className="-my-1 h-8 cursor-pointer rounded-(--radius-button) text-muted-foreground underline-offset-4 outline-ring hover:text-foreground hover:underline focus-visible:outline-2"
            >
              Show {hidden} earlier {hidden === 1 ? "message" : "messages"}
            </button>
          </li>
        )}
        {messages.slice(hidden).map((message) => (
          <li key={message.id} className="flex gap-3">
            <Avatar name={message.from} size="sm" aria-hidden="true" className="mt-0.5" />
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-xs leading-5 text-muted-foreground">
                <span className="text-sm font-medium text-foreground">{message.from}</span>
                <span className={cn("grid size-5 place-items-center rounded-sm", channelTints[message.channel])}>
                  <SupportIcon name={message.channel} className="size-3.5" />
                </span>
                <span className="sr-only">{channelNames[message.channel]}, </span>
                <time dateTime={message.at}>{writeWhen(message.at, now)}</time>
              </p>
              <p className={cn("mt-0.5 max-w-prose leading-6 wrap-anywhere whitespace-pre-line", message.isTeam && "text-muted-foreground")}>{message.text}</p>
            </div>
          </li>
        ))}
      </ol>

      {/* Two answers to one customer look bad, so this is right where people write. */}
      <p role="status" className="mt-4 empty:hidden">
        {writer ? (
          <TextShimmer className="font-medium">{`${firstName(writer)} is writing an answer. Better wait, or ask first.`}</TextShimmer>
        ) : isHeld ? (
          <span className="font-medium">{firstName(other ?? "")} has just answered. Read it before you write more.</span>
        ) : null}
      </p>

      <form
        className="mt-4 rounded-lg border bg-background outline-ring transition-colors has-[textarea:focus-visible]:border-ring has-[textarea:focus-visible]:outline-1 has-[textarea:focus-visible]:-outline-offset-1"
        onSubmit={(event) => {
          event.preventDefault();
          if (hasText) onSend(false);
        }}
      >
        <textarea
          ref={boxRef}
          aria-label={`Answer to ${customer}`}
          placeholder={channel === "phone" ? "Write a text message" : `Answer ${firstName(customer)} by ${channel}`}
          value={draft}
          onChange={(event) => onDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Escape") {
              event.preventDefault();
              event.stopPropagation();
              onLeave();
            }
            if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey) || !hasText) return;
            event.preventDefault();
            onSend(event.shiftKey);
          }}
          className="block field-sizing-content max-h-72 min-h-18 w-full resize-none bg-transparent px-3 pt-2.5 pb-1 text-base leading-6 outline-none placeholder:text-muted-foreground sm:text-sm sm:leading-6"
        />
        <div className="flex flex-wrap items-center justify-end gap-2 p-2">
          {savedAnswers.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="sm" className="mr-auto px-2 text-muted-foreground" />}>Saved answers</DropdownMenuTrigger>
              <DropdownMenuContent side="top" finalFocus={() => document.querySelector<HTMLElement>("[data-answer] textarea")}>
                {savedAnswers.map(({ name, text }) => (
                  <DropdownMenuItem key={name} onClick={() => onDraft([draft.trimEnd(), text.replaceAll("{name}", firstName(customer))].filter(Boolean).join("\n\n"))}>
                    {name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {state !== "closed" && (
            <Button type="button" variant="secondary" size="sm" disabled={!hasText} focusableWhenDisabled onClick={() => onSend(true)}>
              Send and close
            </Button>
          )}
          <Button type="submit" size="sm" disabled={!hasText} focusableWhenDisabled>
            {other && hasText ? "Send anyway" : "Send"}
            <Kbd keys="mod+enter" className="opacity-70 pointer-coarse:hidden" />
          </Button>
        </div>
      </form>
      {actions}
    </div>
  );
}
