"use client";

import { type Ref, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Alert } from "@/components/presets/alert";
import { Button } from "@/components/presets/button";
import { Input } from "@/components/presets/input";
import { Textarea } from "@/components/presets/textarea";
import { useFold } from "@/components/presets/use-fold";
import { cn } from "@/lib/utils";

export interface AskProps {
  words: string;
  onWordsChange: (words: string) => void;
  /** How many ideas are close to what people typed. Undefined when there is nothing to search for yet. */
  close?: number;
  placeholder: string;
  /** Rejects when posting did not work. */
  onPost: (title: string, text: string) => Promise<void>;
  ref: Ref<HTMLInputElement>;
}

/** One field to search and to post, so people always look first. */
export function Ask({ words, onWordsChange, close, placeholder, onPost, ref }: AskProps) {
  const [isWriting, setIsWriting] = useState(false);
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "failed">("idle");
  const form = useRef<HTMLFormElement>(null);
  const details = useRef<HTMLTextAreaElement>(null);
  const isTouch = useRef(false);
  const isOpen = isWriting || close !== undefined;
  const { ref: fold, present } = useFold(isOpen);

  function write() {
    flushSync(() => setIsWriting(true));
    // On a phone the keyboard would hide the ideas that are close.
    if (!isTouch.current) details.current?.focus();
  }

  async function post() {
    setStatus("sending");
    try {
      await onPost(words.trim(), text.trim());
      setIsWriting(false);
      setText("");
      setStatus("idle");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <form
      ref={form}
      onSubmit={(event) => {
        event.preventDefault();
        if (!isOpen || words.trim().length < 3 || status === "sending") return;
        if (isWriting) post();
        else write();
      }}
      onPointerDownCapture={(event) => {
        isTouch.current = event.pointerType === "touch";
      }}
      onKeyDown={(event) => {
        isTouch.current = false;
        if (event.key !== "Escape" || status === "sending") return;
        if (isWriting) setIsWriting(false);
        else onWordsChange("");
        form.current?.querySelector("input")?.focus();
      }}
      className="rounded-2xl border border-input bg-card outline-ring transition-shadow has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-1"
    >
      <div className="relative flex items-center">
        <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-4.5 size-5 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 18h6M10 21h4M8.5 14.5A6 6 0 1 1 15.5 14.5c-.6.5-1 1.2-1 2v.5h-5v-.5c0-.8-.4-1.5-1-2" />
        </svg>
        <Input
          ref={ref}
          aria-label="Your idea"
          placeholder={placeholder}
          value={words}
          maxLength={90}
          autoComplete="off"
          enterKeyHint={isWriting ? "send" : "next"}
          readOnly={status === "sending"}
          onChange={(event) => onWordsChange(event.target.value)}
          className={cn("h-14 border-0 bg-transparent pr-3 pl-12 focus-visible:outline-0 sm:text-base", words && "pr-14")}
        />
        {words && status !== "sending" && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Clear"
            className="absolute right-2.5 text-muted-foreground"
            onClick={() => {
              setIsWriting(false);
              onWordsChange("");
              if (!isTouch.current) form.current?.querySelector("input")?.focus();
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </Button>
        )}
      </div>
      {present && (
        <div ref={fold}>
          <div className="flex flex-col gap-3 px-3 pb-3">
            {isWriting && (
              <Textarea
                ref={details}
                aria-label="Why it would help"
                placeholder="Why would it help? You can leave this empty."
                value={text}
                maxLength={1000}
                readOnly={status === "sending"}
                onChange={(event) => setText(event.target.value)}
                className="rounded-lg"
              />
            )}
            {status === "failed" && <Alert type="error" title="That was not posted. Your text is still here." />}
            <div className="flex flex-col gap-3 @lg:flex-row @lg:items-center">
              <p role="status" className="mr-auto pl-1.5 text-sm text-pretty text-muted-foreground">
                {close ? (
                  <>
                    <span className="font-medium text-foreground">
                      {close === 1 ? "One idea is" : `${close} ideas are`} close to yours.
                    </span>{" "}
                    A vote helps more than a second post.
                  </>
                ) : (
                  "Nobody asked for this yet."
                )}
              </p>
              <div className="flex shrink-0 justify-end gap-2">
                {isWriting && (
                  <Button variant="ghost" className="h-9 pointer-coarse:h-10" disabled={status === "sending"} onClick={() => setIsWriting(false)}>
                    Back
                  </Button>
                )}
                <Button type="submit" variant={isWriting || !close ? "default" : "secondary"} className="h-9 pointer-coarse:h-10" disabled={words.trim().length < 3} loading={status === "sending"}>
                  {isWriting ? (status === "failed" ? "Try again" : "Post idea") : close ? "Mine is different" : "Write it down"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
