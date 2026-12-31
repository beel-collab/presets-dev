"use client";

import { useId, useRef } from "react";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { CopyButton } from "@/components/presets/copy-button";
import { Markdown } from "@/components/presets/markdown";
import { namesIn, type PromptValue, tintOf } from "@/components/presets/prompt-editor-names";
import { GrowingText } from "@/components/presets/prompt-editor-text";
import type { PromptSource } from "@/components/presets/prompt-editor-versions";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { cn } from "@/lib/utils";

export interface PromptAnswer {
  text: string;
  /** The filled prompt it answers, to know when it is out of date. */
  prompt: string;
  state: "writing" | "done" | "stopped" | "failed";
}

export interface PromptTryProps {
  /** The prompt that is on the screen: the draft, or an older version. */
  text: string;
  source: PromptSource;
  fields: PromptValue[];
  onFieldChange: (name: string, value: string) => void;
  /** The variable that is lit up here and in the text. */
  active?: string;
  onActive: (name?: string) => void;
  /** Variables the live version does not have. */
  fresh: string[];
  answer?: PromptAnswer;
  /** Something changed since the answer. */
  isOld: boolean;
  onRun: () => void;
  onStop: () => void;
}

/** Values for the variables, and the answer the prompt gives with them. */
export function PromptTry({ text, source, fields, onFieldChange, active, onActive, fresh, answer, isOld, onRun, onStop }: PromptTryProps) {
  const id = useId();
  const pressed = useRef(0);
  const names = namesIn(text);
  const writing = answer?.state === "writing";
  const words = answer?.text.match(/\S+/g)?.length ?? 0;

  return (
    <>
      <section aria-label="Try it" className="m-2 flex min-w-0 flex-col gap-4 rounded-lg bg-muted p-4">
        {names.length === 0 ? (
          <p className="text-pretty text-muted-foreground">
            Nothing changes in this text yet. Type <span className="font-mono text-xs text-foreground">{"{{name}}"}</span> where each customer gets something else, and you can fill it in here.
          </p>
        ) : (
          <ul className="flex flex-col gap-3.5">
            {names.map((name) => (
              <li
                key={fields.findIndex((field) => field.name === name)}
                className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-3 gap-y-1.5 @md:grid-cols-[6.75rem_minmax(0,1fr)] transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:-translate-y-2 starting:opacity-0"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-x-1 @md:pt-2.5">
                  <label
                    htmlFor={`${id}-${name}`}
                    title={name}
                    className={cn("max-w-full truncate rounded-[5px] px-1.5 py-0.5 text-xs font-medium transition-shadow motion-reduce:transition-none", tintOf(name, fields), name === active && "shadow-[0_0_0_2px_var(--ring)]")}
                  >
                    {name}
                  </label>
                  {fresh.includes(name) && source === "draft" && <span className="px-0.5 text-xs font-medium text-muted-foreground">New</span>}
                </div>
                <GrowingText
                  id={`${id}-${name}`}
                  value={fields.find((field) => field.name === name)?.value ?? ""}
                  onValueChange={(value) => onFieldChange(name, value)}
                  onFocus={() => onActive(name)}
                  onBlur={() => onActive()}
                  placeholder="Empty"
                  className="px-3 py-2.5 text-base leading-5 sm:text-sm"
                  boxClassName="max-h-48 overflow-y-auto rounded-md border border-input bg-background outline-ring transition-colors [scrollbar-width:thin] focus-within:outline-2 focus-within:-outline-offset-1 hover:border-ring/30"
                />
              </li>
            ))}
          </ul>
        )}

        <Button
          className="mt-1 max-sm:h-11"
          variant={writing ? "secondary" : "default"}
          disabled={!text.trim()}
          focusableWhenDisabled
          aria-keyshortcuts="Control+Enter Meta+Enter"
          onClick={() => {
            // The second click of a double click must not stop what the first one started.
            if (!writing) pressed.current = performance.now();
            else if (performance.now() - pressed.current < 400) return;
            if (writing) onStop();
            else onRun();
          }}
        >
          {writing ? "Stop" : source === "draft" ? "Try the draft" : `Try version ${source}`}
        </Button>
        <p role="status" className="sr-only">
          {answer?.state === "done" && !isOld ? "The answer is here." : ""}
        </p>
      </section>
      {answer && (
        <article aria-label={source === "draft" ? "Answer of the draft" : `Answer of version ${source}`} aria-busy={writing || undefined} className="m-2 mt-0 min-w-0 rounded-lg border bg-card shadow-xs @3xl:col-span-full">
          <header className="flex min-h-11 items-center gap-2 pr-1.5 pl-4">
            <h3 className="font-semibold">Answer</h3>
            {isOld && !writing && <Badge variant="yellow">Out of date</Badge>}
            {answer.state === "done" && (
              <>
                <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                  {words} {words === 1 ? "word" : "words"}
                </span>
                <CopyButton value={answer.text} aria-label="Copy the answer" className="-ml-1 size-8" />
              </>
            )}
          </header>
          <div className="px-4 pb-4">
            {answer.text ? <Markdown text={answer.text} streaming={writing} className="max-w-2xl gap-3 text-sm leading-6" /> : writing && <TextShimmer>Thinking</TextShimmer>}
            {answer.state === "done" && !answer.text && <p className="text-muted-foreground">The model said nothing.</p>}
            {answer.state === "stopped" && <p className={cn("text-muted-foreground", answer.text && "mt-3")}>You stopped it here.</p>}
            {answer.state === "failed" && (
              <p role="alert" className={cn("text-destructive", answer.text && "mt-3")}>
                The answer did not arrive. Try again.
              </p>
            )}
          </div>
        </article>
      )}
    </>
  );
}
