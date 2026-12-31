"use client";

import { type FormEvent, useId, useState } from "react";
import { Alert } from "@/components/presets/alert";
import { Button } from "@/components/presets/button";
import type { Review } from "@/components/presets/code-review-state";
import { count, fileName, placeName, type ReviewPerson, type Verdict } from "@/components/presets/code-review-types";
import { Drawer, DrawerBody, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/presets/drawer";
import { RadioCard, RadioCards } from "@/components/presets/radio-cards";
import { Textarea } from "@/components/presets/textarea";

export interface FinishProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  review: Review;
  author: ReviewPerson;
  /** Closes this and goes to a thread or to a box that is still open. */
  onShow: (selector: string) => void;
}

/** The last step: read what goes out, choose an answer and send all of it together. */
export function Finish({ open, onOpenChange, review, author, onShow }: FinishProps) {
  const id = useId();
  const [verdict, setVerdict] = useState<Verdict>("comment");
  const [problem, setProblem] = useState<"empty" | "failed">();
  const { drafts, threads, summary, sending } = review;
  const isOwn = author.id === review.viewer.id;
  const [name] = author.name.split(" ");
  const unfinished = Object.entries(review.writing).filter(([, writing]) => review.isWritten(writing));
  const comments = drafts.length > 1 ? `your ${drafts.length} comments` : drafts.length ? "your comment" : "";
  const parts = [comments, summary.trim() && "your summary"].filter(Boolean).join(" and ");
  const needsWords = verdict !== "approve" && !parts;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setProblem(needsWords ? "empty" : undefined);
    if (needsWords) return document.getElementById(`${id}summary`)?.focus();
    if (await review.send(verdict)) {
      setVerdict("comment");
      onOpenChange(false);
    } else setProblem("failed");
  }

  return (
    // While it is on its way it stays open, so the answer is seen.
    <Drawer open={open} onOpenChange={(next) => !sending && onOpenChange(next)} snapPoints={[1]}>
      <DrawerContent render={<form onSubmit={submit} aria-label="Finish your review" />}>
        <DrawerHeader>
          <DrawerTitle>Finish your review</DrawerTitle>
        </DrawerHeader>
        <DrawerBody className="flex flex-col gap-6 pt-1">
          {drafts.length > 0 && (
            <section aria-label="Comments to send">
              <h3 className="mb-2 text-sm font-medium">{count(drafts.length, "comment")} to send</h3>
              <ul className="divide-y overflow-hidden rounded-lg border">
                {drafts.map((draft) => {
                  const thread = threads.find((one) => one.id === draft.threadId);
                  if (!thread) return null;
                  return (
                    <li key={draft.id}>
                      <button type="button" onClick={() => onShow(`[data-thread="${thread.id}"]`)} className="block w-full cursor-pointer px-3 py-2 text-left text-sm -outline-offset-2 outline-ring transition-colors hover:bg-accent focus-visible:outline-2">
                        <span className="block truncate text-xs text-muted-foreground">
                          {fileName(thread.path)}, {placeName(thread).toLowerCase()}
                          {!draft.place && `, answer to ${thread.comments[0].author.name}`}
                        </span>
                        <span className="mt-0.5 block truncate">{draft.text || "A suggested change"}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          {unfinished.length > 0 && (
            <p className="text-sm text-pretty text-muted-foreground">
              You are still writing {count(unfinished.length, "comment")}. {unfinished.length === 1 ? "It stays" : "They stay"} here and {unfinished.length === 1 ? "is" : "are"} not sent.{" "}
              <button type="button" onClick={() => onShow(boxSelector(unfinished[0][0]))} className="cursor-pointer rounded-sm font-medium text-foreground underline underline-offset-4 outline-ring focus-visible:outline-2 focus-visible:outline-offset-2">
                Show {unfinished.length === 1 ? "it" : "the first"}
              </button>
            </p>
          )}
          <RadioCards aria-label="Your answer" value={verdict} onValueChange={(value) => setVerdict(value)} disabled={sending} className="gap-2">
            <RadioCard value="comment" title="Comment" description="Say something, without a yes or a no." className="py-3" />
            <RadioCard value="approve" title="Approve" description={isOwn ? "Someone else has to approve your change." : "The change can go in."} disabled={isOwn} className="py-3" />
            <RadioCard value="changes" title="Ask for changes" description={isOwn ? "Only for changes of other people." : "The change waits until you approve it."} disabled={isOwn} className="py-3" />
          </RadioCards>
          <div>
            <label htmlFor={`${id}summary`} className="mb-2 block text-sm font-medium">
              Summary
            </label>
            <Textarea
              id={`${id}summary`}
              placeholder="A few words about all of it"
              value={summary}
              disabled={sending}
              aria-invalid={(problem === "empty" && needsWords) || undefined}
              aria-describedby={`${id}what`}
              onChange={(event) => review.setSummary(event.target.value)}
            />
          </div>
          {problem === "failed" && (
            <Alert type="error" title="Your review could not be sent">
              Nothing is lost. Check your connection and send it again.
            </Alert>
          )}
        </DrawerBody>
        <DrawerFooter className="flex-col gap-3">
          <p id={`${id}what`} role="status" className="text-sm text-pretty text-muted-foreground">
            {needsWords
              ? "Write a summary, or comment on a line first."
              : `${isOwn ? "Everyone on this change" : name} gets ${parts || "your answer"}${drafts.length > 1 ? " in one message" : ""}. You cannot take it back.`}
          </p>
          <Button type="submit" loading={sending} className="w-full pointer-coarse:h-11">
            {verdict === "approve" ? "Approve" : verdict === "changes" ? "Ask for changes" : drafts.length ? `Send ${count(drafts.length, "comment")}` : "Send"}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

/** Where a box is: a new comment has its own, answers and edits are in their thread. */
export function boxSelector(key: string) {
  return key.startsWith("new ") ? `[data-box="${key}"] textarea` : `[data-writing="${key}"] textarea`;
}
