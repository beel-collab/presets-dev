"use client";

import { useRef } from "react";
import { flushSync } from "react-dom";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Icon } from "@/components/presets/comments-composer";
import { CommentItem, type CommentTools } from "@/components/presets/comments-item";
import type { Thread } from "@/components/presets/comments-state";

export interface CommentThreadProps {
  thread: Thread;
  tools: CommentTools;
  /** A done thread that people opened to read. */
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** People asked for all answers. */
  showsAll: boolean;
  onShowAll: () => void;
  /** This comment may not be folded away. */
  mustShow: (id: string) => boolean;
}

/** How many of the last answers show when a thread is long. */
const lastAnswers = 2;

/** Glides from the old height to the new one. */
export function glide(box: HTMLElement | null, change: () => void) {
  const from = box?.offsetHeight;
  flushSync(change);
  if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  box.style.overflow = "clip";
  const animation = box.animate([{ height: `${from}px` }, { height: `${box.offsetHeight}px` }], { duration: 240, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
  animation.onfinish = animation.oncancel = () => box.style.removeProperty("overflow");
}

export function CommentThread({ thread, tools, isOpen, onOpenChange, showsAll, onShowAll, mustShow }: CommentThreadProps) {
  const root = useRef<HTMLLIElement>(null);
  const { first, answers } = thread;
  const all = [first, ...answers];
  const count = all.filter(({ isDeleted }) => !isDeleted).length;
  // Something that was not saved must stay in view.
  const isFolded = Boolean(first.isDone) && !isOpen && !all.some(({ id }) => tools.state.workOf(id).some(({ isFailed }) => isFailed));
  const focus = (part: string) => root.current?.querySelector<HTMLElement>(part)?.focus({ preventScroll: true });

  // The first answers fold away, but never one that people have to see.
  const wanted = answers.findIndex(({ id }) => mustShow(id));
  const from = Math.min(answers.length - lastAnswers, wanted < 0 ? answers.length : wanted);
  const hidden = showsAll || from < 2 ? 0 : from;

  if (isFolded) {
    const newOnes = all.filter(tools.isNew).length;
    return (
      <li ref={root} className="py-1.5">
        <button
          type="button"
          data-folded
          aria-expanded={false}
          onClick={() => {
            glide(root.current, () => onOpenChange(true));
            focus("[data-fold]");
          }}
          className="-mx-2 flex min-h-10 w-[calc(100%+1rem)] cursor-pointer items-center gap-2 rounded-lg px-2 text-left @max-lg:flex-wrap @max-lg:gap-y-1 @max-lg:py-2 text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 pointer-coarse:min-h-11"
        >
          <DoneBadge />
          {/* On a phone the text has its own lines below, so it says something. */}
          <span className="line-clamp-2 min-w-0 flex-1 wrap-anywhere @max-lg:order-last @max-lg:basis-full @lg:line-clamp-1">
            <span className="font-medium">{first.author.name}:</span> {first.isDeleted ? "Deleted comment" : first.body.text}
          </span>
          {newOnes > 0 && <Badge variant="blue">{newOnes} new</Badge>}
          <span className="shrink-0 text-xs @max-lg:ml-auto">
            {count} {count === 1 ? "comment" : "comments"}
          </span>
        </button>
      </li>
    );
  }

  return (
    <li ref={root} className="py-2">
      {first.isDone && (
        <div className="flex items-center gap-1 pb-1">
          <DoneBadge />
          <Button
            size="sm"
            variant="ghost"
            className="ml-auto text-muted-foreground pointer-coarse:h-11"
            onClick={() => {
              flushSync(() => tools.onDone(first, false));
              focus("[data-done]");
            }}
          >
            Open again
          </Button>
          <Button
            size="sm"
            variant="ghost"
            data-fold
            className="-mr-2 text-muted-foreground pointer-coarse:h-11"
            onClick={() => {
              glide(root.current, () => onOpenChange(false));
              focus("[data-folded]");
            }}
          >
            Fold
          </Button>
        </div>
      )}
      <CommentItem
        comment={first}
        first={first}
        tools={{
          ...tools,
          onDone: (comment, isDone) => {
            glide(root.current, () => {
              onOpenChange(false);
              tools.onDone(comment, isDone);
            });
            focus("[data-folded]");
          },
        }}
      />
      {answers.length > 0 && (
        <ol aria-label={`Answers to ${first.author.name}`} className="mt-1 ml-3.5 space-y-1 border-l pl-4 @lg:pl-5.5">
          {hidden > 0 && (
            <li>
              <Button
                size="sm"
                variant="ghost"
                className="-ml-2 text-muted-foreground pointer-coarse:h-11"
                onClick={() => {
                  const next = answers[0].id;
                  glide(root.current, onShowAll);
                  focus(`[id="comment-${next}"]`);
                }}
              >
                Show {hidden} earlier answers
              </Button>
            </li>
          )}
          {answers.slice(hidden).map((answer) => (
            <li key={answer.id}>
              <CommentItem comment={answer} first={first} tools={tools} />
            </li>
          ))}
        </ol>
      )}
    </li>
  );
}

function DoneBadge() {
  return (
    <Badge variant="green">
      <Icon path="M20 6 9 17l-5-5" className="stroke-[2.5]" />
      Done
    </Badge>
  );
}
