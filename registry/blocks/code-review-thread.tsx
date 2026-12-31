"use client";

import { type ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Composer } from "@/components/presets/code-review-composer";
import { CodeText, signTone, tint } from "@/components/presets/code-review-line";
import { codeAt, readRows } from "@/components/presets/code-review-lines";
import type { Review } from "@/components/presets/code-review-state";
import { count, placeName, type ReviewComment, type ReviewFile, type ReviewThread } from "@/components/presets/code-review-types";
import { Markdown } from "@/components/presets/markdown";
import { cn } from "@/lib/utils";

export interface ThreadProps {
  thread: ReviewThread;
  file: ReviewFile;
  review: Review;
  canApply: boolean;
  locale: string;
}

/** Glides from the old height to the new one. */
function fold(box: HTMLElement | null, change: () => void) {
  const from = box?.offsetHeight;
  flushSync(change);
  if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  box.animate([{ height: `${from}px` }, { height: `${box.offsetHeight}px` }], { duration: 240, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
}

export function Thread({ thread, file, review, canApply, locale }: ThreadProps) {
  const root = useRef<HTMLDivElement>(null);
  const [unfolded, setUnfolded] = useState(false);
  const { id, comments, resolved } = thread;
  const [first] = comments;
  const isDraft = comments.every(({ draft }) => draft);
  const isWaiting = comments.some(({ draft }) => draft);
  const reply = review.writing[`reply ${id}`];
  // Words that are not finished stay in view.
  const isFolded = resolved && !unfolded && !reply && !comments.some((comment) => review.writing[`edit ${comment.id}`]);
  const name = placeName(thread).toLowerCase();

  // The pressed button is gone, so the focus goes to the one that does the opposite.
  const focus = (part: string) => root.current?.querySelector<HTMLElement>(`[data-part~=${part}]`)?.focus({ preventScroll: true });

  function resolve() {
    fold(root.current, () => {
      setUnfolded(false);
      review.resolve(thread);
    });
    focus("resolve");
  }

  function closeReply(done: () => void) {
    fold(root.current, done);
    focus("reply");
  }

  return (
    <div
      ref={root}
      role="group"
      tabIndex={-1}
      data-thread={id}
      data-open={(!resolved && !isDraft) || undefined}
      aria-label={`Comments on ${name}`}
      className={cn(
        "my-1.5 scroll-mt-16 overflow-hidden border-y bg-popover font-sans text-sm text-popover-foreground outline-ring transition-colors focus:outline-2 focus:-outline-offset-2",
        "@2xl:mr-4 @2xl:ml-19 @2xl:max-w-2xl @2xl:rounded-xl @2xl:border @2xl:shadow-sm",
      )}
    >
      {isFolded ? (
        <button
          type="button"
          data-part="folded resolve"
          aria-expanded={false}
          onClick={() => {
            fold(root.current, () => setUnfolded(true));
            focus("resolve");
          }}
          className="flex h-8 w-full cursor-pointer items-center gap-2 px-4 text-left text-xs text-muted-foreground -outline-offset-2 outline-ring transition-colors hover:text-foreground focus-visible:outline-2 pointer-coarse:h-11"
        >
          <Badge variant="green">
            <Check />
            Resolved
          </Badge>
          <span className="min-w-0 flex-1 truncate">
            {first.author.name}: {first.text || "Suggested a change"}
          </span>
          <span className="shrink-0">{isWaiting ? "Not sent yet" : count(comments.length, "comment")}</span>
        </button>
      ) : (
        <>
          <ol className="divide-y divide-border/60">
            {comments.map((comment) => (
              <Comment key={comment.id} {...{ comment, thread, file, review, canApply, locale }} />
            ))}
          </ol>
          {!isDraft && (
            <div data-writing={`reply ${id}`} className="border-t px-4 py-2.5">
              {reply ? (
                <Composer
                  label={`Answer to ${first.author.name} on ${name}`}
                  words={reply}
                  action="Add answer"
                  changed={review.isWritten(reply)}
                  onChange={(words) => review.type(`reply ${id}`, words)}
                  onSave={() => closeReply(() => review.add(`reply ${id}`))}
                  onCancel={() => closeReply(() => review.cancel(`reply ${id}`, review.isWritten(reply)))}
                />
              ) : (
                <div className="flex gap-1">
                  <Button size="sm" variant="secondary" data-part="reply" className="pointer-coarse:h-11" onClick={() => fold(root.current, () => review.write(`reply ${id}`))}>
                    Answer
                  </Button>
                  <Button size="sm" variant="ghost" data-part="resolve" className="text-muted-foreground pointer-coarse:h-11" onClick={resolve}>
                    {resolved ? "Open again" : "Resolve"}
                  </Button>
                  {resolved && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="ml-auto text-muted-foreground pointer-coarse:h-11"
                      onClick={() => {
                        fold(root.current, () => setUnfolded(false));
                        focus("folded");
                      }}
                    >
                      Fold
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Comment({ comment, thread, file, review, canApply, locale }: ThreadProps & { comment: ReviewComment }) {
  const item = useRef<HTMLLIElement>(null);
  const { id, author, text, suggestion, at, draft } = comment;
  const isOwn = author.id === review.viewer.id;
  const key = `edit ${id}`;
  const writing = review.writing[key];
  const original = thread.side === "after" ? codeAt(file, thread) : undefined;
  const isPlaced = draft && thread.comments[0] === comment;

  function close(done: () => void) {
    fold(item.current, done);
    item.current?.querySelector<HTMLElement>("[data-part=edit]")?.focus({ preventScroll: true });
  }

  return (
    <li ref={item} className="px-4 py-3">
      <div className="flex min-h-7 items-center gap-2">
        <Avatar name={author.name} src={author.src} size="sm" aria-hidden="true" />
        <span className="min-w-0 truncate font-semibold">{author.name}</span>
        <span className="shrink-0 text-xs text-muted-foreground">
          {draft ? <Badge variant="yellow">Not sent yet</Badge> : at ? <time dateTime={at}>{new Date(at).toLocaleDateString(locale, { month: "short", day: "numeric", timeZone: "UTC" })}</time> : "Now"}
        </span>
        {thread.from !== thread.to && thread.comments[0] === comment && <span className="shrink-0 text-xs text-muted-foreground @max-md:hidden">{placeName(thread)}</span>}
        {isOwn && !writing && (
          <span className="-mr-2 ml-auto flex">
            <Quiet data-part="edit" disabled={review.sending} onClick={() => fold(item.current, () => review.write(key, { text, suggestion }))}>
              Edit
            </Quiet>
            {draft && (
              <Quiet
                disabled={review.sending}
                onClick={() => {
                  const box = item.current?.closest<HTMLElement>(isPlaced ? "[data-file]" : "[data-thread]");
                  review.remove(id);
                  box?.querySelector<HTMLElement>(isPlaced ? "[data-line] button[tabindex='0']" : "[data-part=reply]")?.focus({ preventScroll: true });
                }}
              >
                Delete
              </Quiet>
            )}
          </span>
        )}
      </div>
      {writing ? (
        <div data-writing={key} className="mt-2">
          <Composer
            label="Your comment"
            words={writing}
            original={original}
            action="Save"
            saving={review.saving === key}
            changed={writing.text !== text || writing.suggestion !== suggestion}
            onChange={(words) => review.type(key, words)}
            onSave={async () => {
              // Kept open until it is saved, so nothing is lost when that fails.
              if (await review.add(key)) requestAnimationFrame(() => item.current?.querySelector<HTMLElement>("[data-part=edit]")?.focus({ preventScroll: true }));
            }}
            onCancel={() => close(() => review.cancel(key, writing.text !== text || writing.suggestion !== suggestion))}
          />
        </div>
      ) : (
        <div className="mt-1.5 flex flex-col gap-3 @2xl:pl-9">
          {text && <Markdown text={text} className="gap-2 text-sm leading-6" />}
          {suggestion !== undefined && original !== undefined && <Suggestion {...{ comment, thread, file, review, canApply, original }} suggestion={suggestion} />}
        </div>
      )}
    </li>
  );
}

interface SuggestionProps extends Omit<ThreadProps, "locale"> {
  comment: ReviewComment;
  suggestion: string;
  original: string;
}

function Suggestion({ comment, thread, file, review, canApply, suggestion, original }: SuggestionProps) {
  const rows = readRows({ path: file.path, before: original, after: suggestion });
  const { applied, draft } = comment;
  const isTaken = !applied && review.editsOf(file.path).some(({ from, to }) => from <= thread.to && to >= thread.from);

  return (
    <figure aria-label="Suggested change" className="overflow-hidden rounded-lg border">
      <figcaption className="flex min-h-9 items-center justify-between gap-2 bg-muted py-1 pr-1 pl-3 text-xs font-medium text-muted-foreground">
        <span className="flex items-center gap-1.5">
          {applied && <Check className="size-3.5 text-success" />}
          {applied ? "In the code now" : isTaken ? "Another suggestion changed these lines. Undo that one first." : "Suggested change"}
        </span>
        {canApply && !draft && !isTaken && (
          <Button size="sm" variant={applied ? "ghost" : "secondary"} className="pointer-coarse:h-11" onClick={() => review.apply(thread, comment)}>
            {applied ? "Undo" : "Apply"}
          </Button>
        )}
      </figcaption>
      <div translate="no" className={cn("py-1 font-mono text-xs/6 [tab-size:2] transition-opacity duration-200 motion-reduce:transition-none", applied && "opacity-55")}>
        {rows.map((row) => (
          <div key={row.key} className={cn("grid grid-cols-[1.75rem_minmax(0,1fr)] pr-3", tint[row.kind])}>
            <span aria-hidden="true" data-text={{ same: "", added: "+", removed: "−" }[row.kind]} className={cn("pl-3 font-medium select-none before:content-[attr(data-text)]", signTone[row.kind])} />
            <CodeText row={row} />
          </div>
        ))}
        {rows.length === 0 && <p className="px-3 font-sans">Empty</p>}
      </div>
    </figure>
  );
}

function Quiet({ children, ...props }: { children: ReactNode; "data-part"?: string; disabled?: boolean; onClick: () => void }) {
  return (
    <Button variant="ghost" size="sm" className="h-7 px-2 font-normal text-muted-foreground pointer-coarse:h-11" {...props}>
      {children}
    </Button>
  );
}

export function Check({ className }: { className?: string }) {
  return (
    <svg className={cn("shrink-0", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}
