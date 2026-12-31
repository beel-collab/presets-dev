"use client";

import { useRef } from "react";
import { StateIcon } from "@/components/presets/agent-state";
import { Icon, type PageBlock, type PageChange, type Passage } from "@/components/presets/ai-side-panel-page";
import type { ChangeAnswer } from "@/components/presets/ai-text-change";
import { Button } from "@/components/presets/button";
import { ChatStart, ChatThread, type ChatThreadMessage } from "@/components/presets/chat-thread";
import { Message } from "@/components/presets/message";
import { PromptInput } from "@/components/presets/prompt-input";
import { cn } from "@/lib/utils";

export interface PanelMessage extends ChatThreadMessage {
  /** The words in the page the question is about. */
  passage?: Passage;
  /** The ids of the changes this answer suggests. */
  changes?: string[];
  /** The ids of the blocks this answer comes from. */
  places?: string[];
}

export type PanelPart =
  /** The next few letters. */
  | { type: "text"; text: string }
  /** New words for one block. Nothing changes before a person accepts it. */
  | { type: "change"; block: string; text: string }
  /** A block the answer comes from. */
  | { type: "place"; block: string };

export type AskAboutPage = (question: {
  question: string;
  passage?: Passage;
  /** The page as it is now, with every change people accepted. */
  blocks: PageBlock[];
  /** The conversation before this question. */
  messages: PanelMessage[];
  signal: AbortSignal;
}) => AsyncIterable<PanelPart>;

export interface PanelChatProps {
  blocks: PageBlock[];
  messages: PanelMessage[];
  changes: PageChange[];
  passage?: Passage;
  busy: boolean;
  pageQuestions: string[];
  passageQuestions: string[];
  onAsk: (question: string) => void;
  onStop: () => void;
  onRetry: () => void;
  onDropPassage: () => void;
  /** Shows a block in the page. */
  onShow: (block: string) => void;
  onAnswer: (changes: PageChange[], answer: ChangeAnswer | undefined) => void;
}

export function PanelChat({ blocks, messages, changes, passage, busy, pageQuestions, passageQuestions, onAsk, onStop, onRetry, onDropPassage, onShow, onAnswer }: PanelChatProps) {
  const textOf = (id: string) => blocks.find((block) => block.id === id)?.text ?? "";
  /** The heading above a block, because people know the page by its headings. */
  function nameOf(id: string) {
    const at = blocks.findIndex((block) => block.id === id);
    return blocks.slice(0, at + 1).findLast(({ kind }) => kind !== "text")?.text ?? textOf(id);
  }

  return (
    <>
      <ChatThread messages={messages} label="Assistant" empty={<ChatStart title="Ask about this page" questions={pageQuestions} onAsk={onAsk} />}>
        {(message) => (
          <div className="flex flex-col gap-3">
            {message.passage && (
              <button
                type="button"
                onClick={() => onShow(message.passage!.block)}
                className="ml-auto max-w-[85%] cursor-pointer rounded-lg bg-chosen/60 px-3 py-1.5 text-start text-xs/5 text-chosen-ink outline-ring transition-colors hover:bg-chosen focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <span className="line-clamp-2">{message.passage.text}</span>
              </button>
            )}
            <Message from={message.from} text={message.text} status={message.status} onRetry={message.from === "ai" && message === messages.at(-1) ? onRetry : undefined} />
            {message.places && message.places.length > 0 && (
              <div className="-mt-2 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                From
                {message.places.map((place) => (
                  <Button key={place} variant="secondary" size="sm" className="h-7 max-w-full rounded-full px-3 font-normal text-foreground pointer-coarse:h-9" onClick={() => onShow(place)}>
                    <span className="truncate">{nameOf(place)}</span>
                  </Button>
                ))}
              </div>
            )}
            {message.changes && (
              <ChangeList
                changes={message.changes.flatMap((id) => changes.find((change) => change.id === id) ?? [])}
                nameOf={nameOf}
                canUndo={(change) => textOf(change.block) === (change.answer === "accepted" ? change.after : change.before) && !changes.some((one) => one.block === change.block && !one.answer)}
                onShow={onShow}
                onAnswer={onAnswer}
              />
            )}
          </div>
        )}
      </ChatThread>

      <div className="px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {passage && (
          <div className="px-1 pb-2 transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:translate-y-2 starting:opacity-0">
            <div className="flex items-start gap-2 rounded-lg bg-chosen/60 py-1.5 pr-1.5 pl-3 text-chosen-ink">
              <p className="line-clamp-2 min-w-0 flex-1 py-1 text-xs/5">{passage.text}</p>
              <Button variant="ghost" size="icon" aria-label="Ask about the whole page" className="size-7 hover:text-chosen-ink pointer-coarse:size-9" onClick={onDropPassage}>
                <Icon path="M17 7 7 17M7 7l10 10" />
              </Button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {passageQuestions.map((question) => (
                <Button key={question} variant="secondary" size="sm" className="h-7 rounded-full px-3 font-normal pointer-coarse:h-9" disabled={busy} onClick={() => onAsk(question)}>
                  {question}
                </Button>
              ))}
            </div>
          </div>
        )}
        <PromptInput placeholder={passage ? "Ask about these words" : "Ask about this page"} busy={busy} onStop={onStop} onSend={({ text }) => onAsk(text)} />
      </div>
    </>
  );
}

interface ChangeListProps {
  changes: PageChange[];
  nameOf: (block: string) => string;
  canUndo: (change: PageChange) => boolean;
  onShow: (block: string) => void;
  onAnswer: PanelChatProps["onAnswer"];
}

/** The changes of one answer. People can go to each one, answer all of them, and undo. */
function ChangeList({ changes, nameOf, canUndo, onShow, onAnswer }: ChangeListProps) {
  const list = useRef<HTMLUListElement>(null);
  const open = changes.filter(({ answer }) => !answer);
  /** The button people press goes away, so the focus moves to the change it was about. */
  function decide(chosen: PageChange[], answer: ChangeAnswer | undefined) {
    list.current?.children[changes.indexOf(chosen[0])]?.querySelector("button")?.focus();
    onAnswer(chosen, answer);
  }
  if (changes.length === 0) return null;
  return (
    <section aria-label="Changes to the page" className="overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm">
      <ul ref={list} className="p-1.5">
        {changes.map((change) => (
          <li key={change.id} className="flex items-center">
            <button
              type="button"
              onClick={() => onShow(change.block)}
              className="flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-(--radius-button) px-2 text-start outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none pointer-coarse:h-11"
            >
              <span className={cn("min-w-0 flex-1 truncate", change.answer && "text-muted-foreground")}>
                {nameOf(change.block)}
                <span className="sr-only">, </span>
              </span>
              <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                {change.answer === "accepted" && <StateIcon state="done" />}
                {change.answer === "accepted" ? "Accepted" : change.answer === "refused" ? "Refused" : "Waiting"}
              </span>
            </button>
            {change.answer && canUndo(change) && (
              <Button variant="ghost" size="sm" className="h-7 px-2 font-normal text-muted-foreground hover:text-foreground pointer-coarse:h-9" onClick={() => decide([change], undefined)}>
                Undo<span className="sr-only"> the change in {nameOf(change.block)}</span>
              </Button>
            )}
          </li>
        ))}
      </ul>
      {open.length > 1 && (
        <div className="flex gap-1.5 px-3.5 pt-1 pb-3.5">
          <Button size="sm" onClick={() => decide(open, "accepted")}>
            Accept {open.length === changes.length ? "all" : `other ${open.length}`}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => decide(open, "refused")}>
            Refuse {open.length === changes.length ? "all" : `other ${open.length}`}
          </Button>
        </div>
      )}
    </section>
  );
}

