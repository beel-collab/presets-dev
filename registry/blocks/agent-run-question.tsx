"use client";

import { type FormEvent, type KeyboardEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { Approval } from "@/components/presets/approval";
import { Button } from "@/components/presets/button";
import { Input } from "@/components/presets/input";
import { cn } from "@/lib/utils";

/** What an agent needs from a person before it can go on. */
export type AgentAsk =
  | {
      id: string;
      kind: "question";
      question: string;
      /** Answers people can press. Two to five, the best one first. */
      options?: { label: string; detail?: string }[];
      /** Shown in the text field for an answer in their own words. */
      placeholder?: string;
    }
  | {
      id: string;
      kind: "approval";
      /** What will happen, such as "Send an email to Harbour Kitchen". */
      title: string;
      description?: string;
      /** Exactly what goes out: the whole message, the command, the amount. */
      content?: ReactNode;
      allowLabel?: string;
      /** It cannot be undone. */
      destructive?: boolean;
    };

export type AgentAnswer = { text: string } | { allowed: boolean; /** What it should do instead. */ reason?: string };

export interface AgentQuestionProps {
  ask: AgentAsk;
  /** Sends the answer. Throw an error when it did not work, and people can answer again. */
  onAnswer: (answer: AgentAnswer) => Promise<unknown>;
}

export function AgentQuestion({ ask, onAnswer }: AgentQuestionProps) {
  if (ask.kind === "question") return <Question {...ask} onAnswer={onAnswer} />;
  return (
    <Approval
      title={ask.title}
      description={ask.description}
      allowLabel={ask.allowLabel ?? "Allow"}
      alwaysLabel={null}
      destructive={ask.destructive}
      onDecide={async ({ answer, reason }) => {
        await onAnswer({ allowed: answer !== "no", reason });
      }}
    >
      {ask.content && <div className="max-h-72 overflow-y-auto rounded-lg bg-secondary/60 px-4 py-3 leading-6 wrap-anywhere whitespace-pre-line [scrollbar-width:thin]">{ask.content}</div>}
    </Approval>
  );
}

function Question({ question, options = [], placeholder, onAnswer }: Extract<AgentAsk, { kind: "question" }> & Pick<AgentQuestionProps, "onAnswer">) {
  const id = useId();
  const ready = useRef(false);
  const [text, setText] = useState("");
  const [sent, setSent] = useState<string>();
  const [failed, setFailed] = useState(false);
  // A press right after it shows up was meant for something else.
  useEffect(() => {
    const timer = setTimeout(() => (ready.current = true), 400);
    return () => clearTimeout(timer);
  }, []);

  async function send(answer: string) {
    if (!answer.trim() || sent !== undefined || !ready.current) return;
    setSent(answer);
    setFailed(false);
    try {
      await onAnswer({ text: answer.trim() });
    } catch {
      setFailed(true);
      setSent(undefined);
    }
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey || (event.target as Element).matches("input")) return;
    const option = options[Number(event.key) - 1];
    if (!option) return;
    event.preventDefault();
    send(option.label);
  }

  return (
    <section
      tabIndex={-1}
      aria-labelledby={id}
      onKeyDown={handleKeyDown}
      className="group/question overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm text-card-foreground outline-ring focus-visible:outline-2"
    >
      <p id={id} role="status" className="px-4 pt-4 pb-3 text-sm font-semibold text-pretty wrap-anywhere">
        {question}
      </p>
      {options.length > 0 && (
        <ul className="flex flex-col gap-2 px-4">
          {options.map(({ label, detail }, index) => (
            <li key={label}>
              <button
                type="button"
                aria-keyshortcuts={index < 9 ? `${index + 1}` : undefined}
                aria-disabled={sent !== undefined || undefined}
                onClick={() => send(label)}
                className={cn(
                  "group/option flex w-full cursor-pointer items-start gap-2.5 rounded-lg border px-2.5 py-2.5 @lg:pr-3.5 text-start outline-ring transition-[background-color,border-color,opacity] hover:border-input hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none",
                  sent !== undefined && "cursor-default hover:bg-transparent",
                  sent !== undefined && (sent === label ? "bg-chosen hover:bg-chosen" : "opacity-40"),
                )}
              >
                <kbd aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full bg-chosen font-sans text-xs font-medium text-chosen-ink">
                  {index + 1}
                </kbd>
                <span className="flex min-w-0 flex-1 flex-wrap justify-between gap-x-6 leading-6">
                  <span className="wrap-anywhere">{label}</span>
                  {detail && <span className="text-pretty text-muted-foreground wrap-anywhere">{detail}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {failed && (
        <p role="alert" className="px-4 pt-2 text-destructive">
          Your answer was not sent. Try again.
        </p>
      )}
      <form
        className="flex gap-2 px-4 pt-3 pb-4"
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          send(text);
        }}
      >
        <Input value={text} onValueChange={setText} aria-label="Your own answer" placeholder={placeholder ?? (options.length ? "Something else" : "Your answer")} readOnly={sent !== undefined} />
        <Button type="submit" variant="secondary" disabled={!text.trim()} loading={sent !== undefined && !options.some(({ label }) => label === sent)}>
          Answer
        </Button>
      </form>
    </section>
  );
}
