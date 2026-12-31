"use client";

import { type KeyboardEvent, type ReactNode, type Ref, useRef } from "react";
import { Button } from "@/components/presets/button";
import type { ConversationState, Fact, Mode } from "@/components/presets/conversation-state";
import { Kbd } from "@/components/presets/kbd";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { cn } from "@/lib/utils";

const modes: { value: Mode; label: string }[] = [
  { value: "email", label: "Email" },
  { value: "chat", label: "Chat" },
  { value: "note", label: "Note" },
];
const sendWords: Record<Mode, string> = { email: "Send email", chat: "Send in chat", note: "Save note" };

export interface ConversationComposerProps {
  state: ConversationState;
  /** What to call the customer. */
  name: string;
  /** The fact that people check now. */
  fact?: Fact;
  onCheck: (fact: Fact) => void;
  /** Shows what the customer wrote meanwhile. */
  onReadNews: () => void;
  onSend: () => void;
  boxRef?: Ref<HTMLFormElement>;
  className?: string;
}

/** The box for answers and notes. A draft by the assistant can only go out after a person looked at each fact in it. */
export function ConversationComposer({ state, name, fact, onCheck, onReadNews, onSend, boxRef, className }: ConversationComposerProps) {
  const { mode, text, openFacts } = state;
  const field = useRef<HTMLTextAreaElement>(null);
  const isNote = mode === "note";
  const canSend = text.trim() !== "" && openFacts.length === 0;

  function submit() {
    if (canSend) onSend();
    // Cmd + Enter must not jump over the check. It goes there.
    else field.current?.form?.querySelector<HTMLElement>("[data-right]")?.focus();
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey) || event.nativeEvent.isComposing) return;
    event.preventDefault();
    submit();
  }

  /** Selects the words, so typing replaces them. */
  function correct({ text: words }: Fact) {
    const at = text.indexOf(words);
    field.current?.focus();
    field.current?.setSelectionRange(at, at + words.length);
  }

  return (
    <form
      ref={boxRef}
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className={cn(
        "rounded-xl border bg-card text-sm text-card-foreground outline-ring transition-colors has-[textarea:focus-visible]:border-ring has-[textarea:focus-visible]:outline-1 has-[textarea:focus-visible]:-outline-offset-1",
        isNote && "border-yellow-ink/30 bg-yellow-soft",
        className,
      )}
    >
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 pt-3">
        <SegmentedControl aria-label="How to answer" options={modes} value={mode} onValueChange={state.setMode} className="h-8 text-xs" />
        {!isNote && <DraftButton state={state} isEmpty={!text.trim()} onDone={() => field.current?.focus()} />}
      </div>

      <div className="grid max-h-60 overflow-y-auto text-base leading-6 [scrollbar-width:thin] *:col-start-1 *:row-start-1 *:min-h-18 *:px-4 *:py-2 *:wrap-break-word *:whitespace-pre-wrap sm:text-sm sm:leading-6">
        {/* The same text behind the field. It gives the box its height and marks what is not checked yet. */}
        <div aria-hidden="true" className="pointer-events-none min-w-0 text-transparent select-none">
          {markFacts(text, openFacts, fact)}{" "}
        </div>
        <textarea
          ref={field}
          aria-label={isNote ? "Note for the team" : `Answer to ${name}`}
          placeholder={isNote ? "Only your team can read this" : `Write to ${name}`}
          value={text}
          onChange={(event) => state.write(event.target.value)}
          onKeyDown={onKeyDown}
          className="w-full min-w-0 resize-none overflow-hidden bg-transparent outline-none placeholder:text-muted-foreground"
        />
      </div>

      {fact && (
        <div role="group" aria-label="Check the draft" className="mx-3 my-2 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg bg-chosen/40 py-3 pr-3 pl-4 text-chosen-ink">
          <p role="status" className="min-w-52 flex-1 leading-5 text-pretty">
            <span className="font-medium">
              {fact.isUnsure ? "Not sure: " : "Is this right? "}“{fact.text}”
            </span>{" "}
            <span className="block text-xs leading-5">{fact.source}</span>
          </p>
          <div className="ml-auto flex gap-1.5">
            <Button type="button" variant="ghost" size="sm" className="hover:bg-foreground/10! pointer-coarse:h-11" onClick={() => correct(fact)}>
              Change it
            </Button>
            <Button type="button" data-right variant="secondary" size="sm" className="bg-card pointer-coarse:h-11" onClick={() => onCheck(fact)}>
              It is right
            </Button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 p-3">
        <p className="mr-auto min-w-0 pl-2 text-xs text-muted-foreground">
          {state.news ? (
            <Button type="button" variant="ghost" size="sm" className="-ml-2 px-2 text-foreground" onClick={onReadNews}>
              {name} wrote again. Read it first
            </Button>
          ) : openFacts.length > 0 ? (
            `${openFacts.length} ${openFacts.length === 1 ? "thing" : "things"} to check before you send`
          ) : isNote ? (
            "The customer does not see it"
          ) : null}
        </p>
        <Button data-send type="submit" size="sm" className="pointer-coarse:h-11" disabled={!canSend} focusableWhenDisabled>
          {sendWords[mode]}
          <Kbd keys="mod+enter" className="opacity-70 pointer-coarse:hidden" />
        </Button>
      </div>
    </form>
  );
}

function DraftButton({ state, isEmpty, onDone }: { state: ConversationState; isEmpty: boolean; onDone: () => void }) {
  const { drafting, askForDraft, stopDraft, useReadyDraft: putInDraft } = state;
  // The buttons change place with each other, so the focus goes to the box.
  const then = (action: () => void) => () => {
    action();
    onDone();
  };
  let words: ReactNode = "";
  if (drafting === "busy") words = <TextShimmer>{`Reading ${state.entries.length} entries and the orders`}</TextShimmer>;
  if (drafting === "ready") words = "A draft is ready.";
  if (drafting === "failed") words = "The draft did not arrive.";
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <span role="status">{words}</span>
      {drafting === "busy" ? (
        <Button type="button" variant="ghost" size="sm" onClick={then(stopDraft)}>
          Stop
        </Button>
      ) : drafting === "ready" ? (
        <Button type="button" variant="secondary" size="sm" onClick={then(putInDraft)}>
          Add it to your text
        </Button>
      ) : isEmpty || drafting === "failed" ? (
        askForDraft && (
          <Button type="button" variant="secondary" size="sm" onClick={then(askForDraft)}>
            {drafting === "failed" ? "Try again" : "Write a draft"}
          </Button>
        )
      ) : (
        <Button type="button" variant="ghost" size="sm" onClick={then(() => state.write(""))}>
          Clear the draft
        </Button>
      )}
    </div>
  );
}

/** Marks each fact that is still open. The one people look at now has a background. */
function markFacts(text: string, facts: Fact[], current?: Fact): ReactNode {
  if (facts.length === 0) return text;
  const pattern = new RegExp(`(${facts.map((fact) => fact.text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`);
  const seen = new Set<string>();
  return text.split(pattern).map((part, index) => {
    // The same word can come back later in the text. Only its first place is the fact.
    if (index % 2 === 0 || seen.has(part)) return part;
    seen.add(part);
    return (
      <mark
        key={index}
        className={cn(
          "rounded-xs bg-transparent text-transparent underline decoration-primary decoration-dashed decoration-1 underline-offset-4 transition-[background-color,box-shadow] motion-reduce:transition-none",
          part === current?.text && "bg-chosen decoration-solid shadow-[0_0_0_2px] shadow-chosen",
        )}
      >
        {part}
      </mark>
    );
  });
}
