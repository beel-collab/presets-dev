"use client";

import { useRef } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { arrow, Icon, pencil } from "@/components/presets/comments-composer";
import type { Comment, CommentPerson, CommentsState, Work } from "@/components/presets/comments-state";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { ExpandableText } from "@/components/presets/expandable-text";
import { MentionText } from "@/components/presets/mention-input-text";
import { Reactions } from "@/components/presets/reactions";
import { cn } from "@/lib/utils";

export interface CommentTools {
  state: CommentsState;
  me: CommentPerson;
  isNew: (comment: Comment) => boolean;
  when: (at: string) => string;
  fullDate: (at: string) => string;
  onAnswer: (thread: string, to: Comment) => void;
  onEdit: (comment: Comment) => void;
  onDelete: (comment: Comment) => void;
  onRestore: (comment: Comment) => void;
  onGiveUp: (failed: Work) => void;
  onCopyLink: (comment: Comment) => void;
  onDone: (first: Comment, isDone: boolean) => void;
}

export const addressOf = (id: string) => `comment-${id}`;

const problems: Record<Work["change"]["type"], string> = {
  add: "Not sent.",
  edit: "Your change is not saved.",
  delete: "This is not deleted yet.",
  restore: "This is not back yet.",
  react: "Your reaction is not saved.",
  done: "This is not saved.",
};

export function CommentItem({ comment, first, tools }: { comment: Comment; first: Comment; tools: CommentTools }) {
  const { state, me, when, fullDate } = tools;
  const { id, author, at, body, reactions = [] } = comment;
  const isFirst = comment === first;
  const work = state.workOf(id);
  const failed = work.filter(({ isFailed }) => isFailed);
  const adding = work.find(({ change }) => change.type === "add");
  const isSaving = work.some(({ change, isFailed }) => change.type === "edit" && !isFailed);
  const isOnServer = !adding && !state.workOf(first.id).some(({ change }) => change.type === "add");
  const { writing } = state;
  const isInUse = writing.kind === "answer" ? writing.to.id === id : writing.kind === "edit" && writing.comment.id === id;
  const failedToAdd = Boolean(adding?.isFailed);
  const isMine = author.id === me.id;
  /** The menu gives the focus back to its button, unless a choice takes it somewhere else. */
  const movesFocus = useRef(false);
  function leave(choice: () => void) {
    movesFocus.current = true;
    choice();
  }

  const problemLines = failed.map((one) => (
    <div key={one.change.type === "react" ? one.change.emoji : one.change.type} role="alert" className="mt-1.5 flex flex-wrap items-center gap-x-1 gap-y-1 rounded-lg bg-red-soft py-1 pr-1 pl-3 text-sm text-red-ink">
      <span className="mr-auto py-1">{problems[one.change.type]}</span>
      <Button size="sm" variant="ghost" className="text-red-ink hover:not-data-disabled:bg-red-ink/10 hover:not-data-disabled:text-red-ink pointer-coarse:h-11" onClick={() => state.retry(one)}>
        Try again
      </Button>
      <Button size="sm" variant="ghost" className="text-red-ink hover:not-data-disabled:bg-red-ink/10 hover:not-data-disabled:text-red-ink pointer-coarse:h-11" onClick={() => tools.onGiveUp(one)}>
        {one.change.type === "add" ? "Edit" : "Undo"}
      </Button>
    </div>
  ));

  if (comment.isDeleted) {
    return (
      <div id={addressOf(id)} tabIndex={-1} role="article" aria-label="Deleted comment" className="scroll-mt-24 scroll-mb-48 rounded-lg py-1 text-muted-foreground outline-ring focus-visible:outline-2">
        <div className="flex min-h-8 items-center gap-2">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-muted">
            <Icon path={bin} className="size-3.5" />
          </span>
          <p>{isMine ? "You deleted this comment." : "This comment was deleted."}</p>
          {isMine && (
            <Button size="sm" variant="ghost" data-undo className="text-foreground pointer-coarse:h-11" onClick={() => tools.onRestore(comment)}>
              Undo
            </Button>
          )}
        </div>
        {problemLines}
      </div>
    );
  }

  return (
    <article
      id={addressOf(id)}
      tabIndex={-1}
      data-comment={id}
      data-new={tools.isNew(comment) || undefined}
      aria-label={`${author.name}, ${fullDate(at)}`}
      aria-busy={(adding && !failedToAdd) || undefined}
      className={cn(
        "-mx-2 scroll-mt-24 scroll-mb-48 rounded-lg px-2 py-1.5 outline-ring transition-[background-color,opacity,translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 motion-reduce:transition-none",
        isInUse && "bg-blue-soft/40",
        // Your own new comment comes up out of the box.
        state.isOwnNew(id) && "starting:translate-y-3 starting:opacity-0",
      )}
    >
      <div className="flex min-h-8 items-center gap-2">
        <Avatar name={author.name} src={author.src} size="sm" aria-hidden="true" />
        {/* In a narrow place the date goes under the name, and the name stays whole. */}
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 @max-lg:gap-x-1.5">
          <p className="max-w-full min-w-0 truncate font-semibold">{author.name}</p>
          {adding ? (
            <span className="shrink-0 text-xs text-muted-foreground">{failedToAdd ? "" : "Sending…"}</span>
          ) : (
            <a
              href={`#${addressOf(id)}`}
              title={fullDate(at)}
              className="inline-flex h-6 shrink-0 items-center rounded-sm text-xs text-muted-foreground underline-offset-2 outline-ring hover:underline focus-visible:outline-2"
            >
              <time dateTime={at}>{when(at)}</time>
            </a>
          )}
          {(comment.isEdited || isSaving) && <span className="shrink-0 text-xs text-muted-foreground">{isSaving ? "Saving…" : "Edited"}</span>}
          {tools.isNew(comment) && (
            // In a narrow place it is only a dot, so it stays next to the name.
            <Badge variant="blue" className="shrink-0 @max-lg:size-2 @max-lg:bg-info @max-lg:p-0 @max-lg:text-[0] @max-lg:text-transparent">
              New
            </Badge>
          )}
        </div>
        <span className="-mr-1 flex shrink-0 self-start">
          {isFirst && isOnServer && !comment.isDone && (
            <Button variant="ghost" size="icon" aria-label="Mark as done" title="Mark as done" data-done className={quiet} onClick={() => tools.onDone(comment, true)}>
              <Icon path="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 12.2l2.4 2.4 4.6-5" />
            </Button>
          )}
          <DropdownMenu onOpenChange={(open) => open && (movesFocus.current = false)}>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={`More for the comment by ${author.name}`} data-more className={quiet} />}>
              <Icon path="M5 12h.01M12 12h.01M19 12h.01" className="stroke-3" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" finalFocus={() => !movesFocus.current}>
              {isOnServer && (
                <DropdownMenuItem onClick={() => tools.onCopyLink(comment)}>
                  <Icon path="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
                  Copy link
                </DropdownMenuItem>
              )}
              {isMine && (
                <>
                  {!adding && (
                    <DropdownMenuItem onClick={() => leave(() => tools.onEdit(comment))}>
                      <Icon path={pencil} />
                      Edit
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator className="first:hidden" />
                  <DropdownMenuItem variant="destructive" onClick={() => leave(() => tools.onDelete(comment))}>
                    <Icon path={bin} />
                    Delete
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </span>
      </div>

      <div className="pl-9">
        <ExpandableText lines={8} about={`comment by ${author.name}`} className={cn("transition-opacity", adding && "opacity-60")}>
          <MentionText value={body} me={me.id} />
        </ExpandableText>
        {/* The row keeps its place while the comment is sent, so nothing moves then. */}
        {!failedToAdd && (
          <div inert={!isOnServer} className={cn("mt-1.5 flex flex-wrap items-center gap-x-1 gap-y-1.5", !reactions.length && "-ml-2", !isOnServer && "invisible")}>
            <Reactions
              value={reactions}
              onValueChange={(next, pressed) => state.react(comment, next, pressed)}
              // The button for a new one stays quiet next to the text.
              className="[&>button:last-child]:bg-transparent [&>button:last-child]:hover:bg-accent pointer-coarse:[&>button]:h-9"
            />
            <Button size="sm" variant="ghost" data-answer className="px-2.5 font-normal text-muted-foreground pointer-coarse:h-11" onClick={() => tools.onAnswer(first.id, comment)}>
              <Icon path={arrow} />
              Answer
            </Button>
          </div>
        )}
        {problemLines}
      </div>
    </article>
  );
}

const quiet = "size-8 text-muted-foreground hover:text-foreground pointer-coarse:size-11";
const bin = "M4 7h16M10 11v5M14 11v5M6 7l1 13h10l1-13M9 7V4h6v3";
