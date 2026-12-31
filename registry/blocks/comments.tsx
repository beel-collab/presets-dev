"use client";

import { type RefObject, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { CommentsComposer, Icon, useAboveKeyboard } from "@/components/presets/comments-composer";
import { addressOf, type CommentTools } from "@/components/presets/comments-item";
import { type Comment, type CommentChange, type CommentPerson, useComments, type Work } from "@/components/presets/comments-state";
import { CommentThread } from "@/components/presets/comments-thread";
import { writeFull, writeWhen } from "@/components/presets/comments-time";
import { EmptyState } from "@/components/presets/empty-state";
import type { MentionLists } from "@/components/presets/mention-input";
import { Skeleton } from "@/components/presets/skeleton";
import { toast } from "@/components/presets/toast";
import { cn } from "@/lib/utils";

export type { Comment, CommentChange, CommentPerson };

export interface CommentsProps {
  /** All comments, in any order. An answer has the id of its thread in answerTo. Pass a new array when something changed on the server. Leave it out while you load. */
  comments?: Comment[];
  /** Who is looking. They can change and delete their own comments. */
  me: CommentPerson;
  /** Who can be named with @. Other signs can have lists, too. */
  lists: MentionLists;
  /** Saves one change. Let it fail when it was not saved. People can then try again. */
  onSave: (change: CommentChange) => Promise<unknown>;
  /** When this person was here last. What others wrote after that is marked as new. */
  lastVisit?: string;
  title?: string;
  /** Shows gray shapes while you load the comments. */
  loading?: boolean;
  /** Pass it when loading did not work. It is called when people press "Try again". */
  onRetry?: () => void;
  locale?: string;
  /** Such as "Europe/Berlin". Without it, the time zone of the person's computer. */
  timeZone?: string;
  /** A fixed time as an ISO string, for examples and tests. Without it, the clock counts. */
  now?: string;
  className?: string;
}

const none: Comment[] = [];

/** How many threads show when the talk is long, and how many more come with each press. */
const lastThreads = 6;
const moreThreads = 20;

function everyMinute(change: () => void) {
  const timer = setInterval(change, 60_000);
  return () => clearInterval(timer);
}
const minuteNow = () => Math.floor(Date.now() / 60_000) * 60_000;
const isFinger = () => matchMedia("(pointer: coarse)").matches;
const elementOf = (id: string) => document.getElementById(addressOf(id));

export function Comments({
  comments,
  me,
  lists,
  onSave,
  lastVisit,
  title = "Comments",
  loading = false,
  onRetry,
  locale = "en-US",
  timeZone,
  now: fixedNow,
  className,
}: CommentsProps) {
  // The server does not know the time of the person's computer.
  const clock = useSyncExternalStore(everyMinute, minuteNow, () => 0);
  const now = fixedNow ? Date.parse(fixedNow) : clock;
  const isLoading = loading || !comments;
  const state = useComments(comments ?? none, me, onSave, () => fixedNow ?? new Date().toISOString());
  const { threads } = state;

  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  useAboveKeyboard(foot);
  const [more, setMore] = useState(0);
  const [open, setOpen] = useState<string[]>([]);
  const [full, setFull] = useState<string[]>([]);
  const [wanted, setWanted] = useState<string>();
  const [isMissing, setIsMissing] = useState(false);
  const [said, setSaid] = useState("");

  const isNew = ({ id, author, at, isDeleted }: Comment) =>
    lastVisit !== undefined && author.id !== me.id && !isDeleted && Date.parse(at) > Date.parse(lastVisit) && !state.isOwnNew(id);
  const newIds = new Set(threads.flatMap(({ first, answers }) => [first, ...answers].filter(isNew).map(({ id }) => id)));
  const mustShow = (id: string) => newIds.has(id) || id === wanted || state.isOwnNew(id) || state.workOf(id).length > 0;

  // Only the last threads show at first, but never without one that people have to see.
  const isWanted = threads.map(({ first, answers }) => [first, ...answers].some(({ id }) => mustShow(id)));
  const settled = threads.filter(({ first }) => !newIds.has(first.id) && !state.isOwnNew(first.id)).length;
  const firstWanted = isWanted.indexOf(true);
  const earliest = Math.min(settled - lastThreads - more, firstWanted < 0 ? threads.length : firstWanted);
  const hidden = earliest < 2 ? 0 : earliest;

  const [unseen, markSeen] = useUnseen(root, [...newIds].join(" "));

  function show(id: string) {
    const element = elementOf(id);
    if (!element) return;
    const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.focus({ preventScroll: true });
    element.scrollIntoView({ block: "center", behavior: isCalm ? "instant" : "smooth" });
    element.animate([{ backgroundColor: "var(--blue-soft)" }, { backgroundColor: "var(--blue-soft)", offset: 0.4 }, { backgroundColor: "transparent" }], { duration: 1800 });
  }

  /** Opens what hides a comment, and goes there. */
  function goTo(id: string) {
    const thread = threads.find(({ first, answers }) => [first, ...answers].some((one) => one.id === id));
    if (!thread) return false;
    flushSync(() => {
      setWanted(id);
      if (thread.first.isDone) setOpen((old) => [...old, thread.first.id]);
    });
    show(id);
    return true;
  }

  // A link to one comment ends in #comment-ID. It can come before the comments are here.
  const go = useRef(goTo);
  useEffect(() => {
    go.current = goTo;
  });
  const isReady = !isLoading && !onRetry;
  useEffect(() => {
    if (!isReady) return;
    function follow() {
      const id = decodeURIComponent(location.hash).match(/^#comment-(.+)$/)?.[1];
      setIsMissing(id !== undefined && !go.current(id));
    }
    // React is still busy with this change.
    const timer = setTimeout(follow);
    window.addEventListener("hashchange", follow);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("hashchange", follow);
    };
  }, [isReady]);

  function send() {
    const { kind } = state.writing;
    let id: string | undefined;
    flushSync(() => {
      id = state.send();
    });
    if (!id) return;
    setSaid(kind === "edit" ? "Comment changed" : kind === "answer" ? "Answer added" : "Comment added");
    const element = elementOf(id);
    element?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    // After a new comment people may go on. In all other cases, and to close the keyboard of a phone, go to what was sent.
    if (kind === "new" && !isFinger()) box.current?.focus({ preventScroll: true });
    else element?.focus({ preventScroll: true });
  }

  /** Opens the box for something. It has to get the focus in the same moment, or phones do not show the keyboard. */
  function write(change: () => void) {
    flushSync(change);
    const field = box.current;
    field?.focus({ preventScroll: true });
    field?.setSelectionRange(field.value.length, field.value.length);
  }

  function cancel() {
    const { writing, draft } = state;
    if (writing.kind === "new") return;
    const target = writing.kind === "answer" ? writing.to : writing.comment;
    flushSync(state.stopWriting);
    if (writing.kind === "edit" && draft.text !== writing.comment.body.text) {
      toast("Your changes are gone", {
        action: {
          label: "Undo",
          onClick: () => write(() => state.write(writing, draft)),
        },
      });
    }
    (elementOf(target.id)?.querySelector<HTMLElement>(writing.kind === "answer" ? "[data-answer]" : "[data-more]") ?? elementOf(target.id))?.focus({ preventScroll: true });
  }

  const tools: CommentTools = {
    state,
    me,
    isNew,
    when: (at) => writeWhen(at, now, locale, timeZone),
    fullDate: (at) => writeFull(at, now, locale, timeZone),
    onAnswer: (thread, to) => write(() => state.write({ kind: "answer", thread, to })),
    onEdit: (comment) => write(() => state.write({ kind: "edit", comment })),
    onDelete(comment) {
      flushSync(() => state.remove(comment));
      setSaid("Comment deleted");
      elementOf(comment.id)?.querySelector<HTMLElement>("[data-undo]")?.focus({ preventScroll: true });
    },
    onRestore(comment) {
      flushSync(() => state.restore(comment));
      setSaid("Comment is back");
      elementOf(comment.id)?.focus({ preventScroll: true });
    },
    onGiveUp(failed: Work) {
      if (failed.change.type === "add") return write(() => state.giveUp(failed));
      flushSync(() => state.giveUp(failed));
      elementOf(failed.id)?.focus({ preventScroll: true });
    },
    async onCopyLink({ id }) {
      try {
        await navigator.clipboard.writeText(`${location.href.split("#")[0]}#${addressOf(id)}`);
        toast("Link copied", { type: "success", timeout: 2500 });
      } catch {
        toast("The browser blocked copying", { type: "error", description: "Press the time of the comment. Its link is then in the address bar." });
      }
    },
    onDone(first, isDone) {
      state.setDone(first, isDone);
      setSaid(isDone ? "Marked as done" : "Open again");
    },
  };

  function showEarlier() {
    const next = threads[Math.max(0, hidden - moreThreads)].first.id;
    const mark = elementOf(threads[hidden].first.id);
    const before = mark?.getBoundingClientRect().top ?? 0;
    flushSync(() => setMore(settled - lastThreads - hidden + moreThreads));
    // What people were reading stays where it is.
    window.scrollBy({ top: (mark?.getBoundingClientRect().top ?? 0) - before, behavior: "instant" });
    elementOf(next)?.focus({ preventScroll: true });
  }

  return (
    <Card ref={root} data-slot="comments" className={cn("@container w-full max-w-2xl gap-0 p-0 text-sm", className)}>
      <h2 className="flex items-baseline gap-2 px-4 pt-4 pb-1 text-base leading-6 font-semibold @lg:px-5 @lg:pt-4">
        {title}
        {isReady && state.count > 0 && <span className="text-sm font-normal text-muted-foreground tabular-nums">{state.count}</span>}
      </h2>
      {onRetry && !loading ? (
        <EmptyState kind="error" title="The comments did not load" description="Check your connection and try again." action={<Button onClick={onRetry}>Try again</Button>} />
      ) : isLoading ? (
        <Waiting />
      ) : (
        <>
          <div className="px-4 pb-3 @lg:px-5">
            {isMissing && (
              <p role="status" className="my-2 rounded-lg bg-yellow-soft px-3 py-2 text-yellow-ink">
                The comment from this link is not here any more.
              </p>
            )}
            {threads.length === 0 && <EmptyState title="No comments yet" description="Ask a question, or say what you think. Type @ to name someone." className="py-6" />}
            {hidden > 0 && (
              <Button variant="secondary" size="sm" className="my-2 w-full pointer-coarse:h-11" onClick={showEarlier}>
                Show {Math.min(hidden, moreThreads)} earlier threads
              </Button>
            )}
            <ol aria-label={title} className="divide-y divide-border/70">
              {threads.slice(hidden).map((thread) => {
                const { id } = thread.first;
                return (
                  <CommentThread
                    key={id}
                    thread={thread}
                    tools={tools}
                    isOpen={open.includes(id)}
                    onOpenChange={(isOpen) => setOpen((old) => (isOpen ? [...old, id] : old.filter((one) => one !== id)))}
                    showsAll={full.includes(id)}
                    onShowAll={() => setFull((old) => [...old, id])}
                    mustShow={mustShow}
                  />
                );
              })}
            </ol>
          </div>

          <div ref={foot} className="sticky bottom-(--keyboard,0px) z-10 mt-auto rounded-b-xl bg-card px-4 pt-1 pb-[max(0.75rem,env(safe-area-inset-bottom))] @lg:px-5 @lg:pb-5">
            {unseen.length > 0 && (
              // It has its own line, so it never covers a comment.
              <div className="flex justify-center pt-1 pb-2.5">
                <Button size="sm" className=" transition-[opacity,translate] duration-200 starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none pointer-coarse:h-11" onClick={() => {
                  markSeen(unseen[0]);
                  goTo(unseen[0]);
                }}>
                  {unseen.length === 1 ? "1 new comment" : `${unseen.length} new comments`}
                  <Icon path="M12 5v14m-6-6 6 6 6-6" />
                </Button>
              </div>
            )}
            <CommentsComposer
              writing={state.writing}
              draftKey={state.draftKey}
              value={state.draft}
              onValueChange={state.setDraft}
              onSend={send}
              onCancel={cancel}
              lists={lists}
              boxRef={box}
            />
          </div>
        </>
      )}
      <p role="status" className="sr-only">
        {said}
      </p>
      <p role="status" className="sr-only">
        {unseen.length > 0 && `${unseen.length} new ${unseen.length === 1 ? "comment" : "comments"}`}
      </p>
    </Card>
  );
}

/** The new comments that nobody has looked at yet, in order. One counts as seen when it was on the screen for a moment. */
function useUnseen(root: RefObject<HTMLElement | null>, ids: string) {
  const [away, setAway] = useState<string[]>([]);
  const seen = useRef(new Set<string>());
  function markSeen(id: string) {
    seen.current.add(id);
    setAway((old) => old.filter((one) => one !== id));
  }
  useEffect(() => {
    const timers = new Map<string, ReturnType<typeof setTimeout>>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const id = (target as HTMLElement).dataset.comment!;
          clearTimeout(timers.get(id));
          if (seen.current.has(id)) continue;
          if (isIntersecting) {
            timers.set(id, setTimeout(markSeen, 600, id));
          } else setAway((old) => (old.includes(id) ? old : [...old, id]));
        }
      },
      { threshold: 0.5 },
    );
    for (const element of root.current?.querySelectorAll("[data-new]") ?? []) observer.observe(element);
    return () => {
      observer.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [root, ids]);
  return [ids.split(" ").filter((id) => away.includes(id)), markSeen] as const;
}

function Waiting() {
  return (
    <div aria-busy="true" className="space-y-7 px-4 pt-4 pb-6 @lg:px-5">
      <span role="status" className="sr-only">
        Loading
      </span>
      {["w-4/5", "w-3/5", "w-2/3"].map((width) => (
        <div key={width} className="flex gap-2">
          <Skeleton className="size-7 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2.5 pt-1.5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className={cn("h-3.5", width)} />
          </div>
        </div>
      ))}
    </div>
  );
}
