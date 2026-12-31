"use client";

import { type ComponentProps, Fragment, type ReactNode, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/presets/button";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { useStayAtEnd } from "@/components/presets/use-stay-at-end";
import { cn } from "@/lib/utils";

export interface ChatThreadMessage {
  id: string;
  from: "person" | "ai";
  text: string;
  status?: "done" | "thinking" | "streaming" | "stopped" | "failed";
  /** When it was sent. Adds a mark where a new day starts. */
  date?: Date | string | number;
}

export interface ChatThreadProps<Item extends ChatThreadMessage> extends Omit<ComponentProps<"div">, "children"> {
  /** Oldest first. */
  messages: Item[];
  /** Draws one message. */
  children: (message: Item) => ReactNode;
  /** Shown while there are no messages, such as ChatStart. */
  empty?: ReactNode;
  /** There are older messages to load. */
  hasOlder?: boolean;
  /** Called when people get close to the first message. Put the older ones in front. */
  onLoadOlder?: () => Promise<unknown>;
  /** Names the conversation for screen readers. */
  label?: string;
  locale?: string;
}

export function ChatThread<Item extends ChatThreadMessage>({
  messages,
  children,
  empty,
  hasOlder = false,
  onLoadOlder,
  label = "Conversation",
  locale = "en-US",
  className,
  ...props
}: ChatThreadProps<Item>) {
  const { scroller, content, away, toEnd, keepPlace } = useStayAtEnd();
  const today = useToday();
  const last = messages.at(-1);
  const busy = last?.status === "thinking" || last?.status === "streaming";

  // A turn is a question and everything after it.
  const turns: Item[][] = [];
  for (const message of messages) {
    if (message.from === "person" || !turns.length) turns.push([message]);
    else turns[turns.length - 1].push(message);
  }
  const lastTurn = turns.at(-1)?.[0].id;

  // A new question gets the whole height, so it moves to the top and its answer has room to grow.
  // Messages that were there from the start, or came in many at once, do not.
  const [turn, setTurn] = useState({ last: lastTurn, isNew: false });
  if (turn.last !== lastTurn) setTurn({ last: lastTurn, isNew: turn.last !== undefined || turns.length === 1 });

  const firstId = messages[0]?.id;
  useLayoutEffect(() => keepPlace(firstId), [keepPlace, firstId, hasOlder, today]);

  const isEmpty = messages.length === 0;
  useLayoutEffect(() => {
    if (!turn.isNew) return;
    toEnd();
    // The starter question that people pressed is gone.
    if (document.activeElement === document.body) scroller.current?.focus({ preventScroll: true });
  }, [toEnd, scroller, turn]);

  // Read once when it is finished. Every word would be read over the next one.
  const [answering, setAnswering] = useState(false);
  if (busy && !answering) setAnswering(true);
  let spoken = "";
  if (answering && busy) spoken = "Writing an answer";
  else if (answering && last?.from === "ai") {
    // The message itself reads out what went wrong.
    if (last.status === "stopped") spoken = "Stopped";
    else if (last.status !== "failed") spoken = readable(last.text);
  }

  const [missed, setMissed] = useState(false);
  if (missed !== away && (!away || busy)) setMissed(away);
  const hint = !away ? "" : busy ? "Still writing" : missed ? "New answer" : "";

  return (
    <div data-slot="chat-thread" className={cn("relative flex min-h-0 w-full flex-1 flex-col", className)} {...props}>
      <div
        ref={scroller}
        role="region"
        aria-label={label}
        tabIndex={0}
        // Older messages are held in place here, so the browser must not do it too.
        className="@container-size min-h-0 flex-1 overflow-y-auto overscroll-contain -outline-offset-2 outline-ring [overflow-anchor:none] [scrollbar-width:thin] focus-visible:outline-2"
      >
        {isEmpty ? (
          <div className="mx-auto flex min-h-full max-w-3xl flex-col justify-center p-4">{empty}</div>
        ) : (
          <div ref={content} className="mx-auto flex max-w-3xl flex-col gap-8 px-4 pt-5 pb-10">
            {hasOlder && onLoadOlder && <Older key={firstId} onLoad={onLoadOlder} />}
            {turns.map((turnMessages, turnIndex) => (
              <div
                key={turnMessages[0].id}
                className={cn("flex flex-col gap-6", turn.isNew && turnIndex === turns.length - 1 && "min-h-[calc(100cqh-4rem)]")}
              >
                {turnMessages.map((message, index) => {
                  const before = index ? turnMessages[index - 1] : turns[turnIndex - 1]?.at(-1);
                  const day = message.date !== undefined && today !== undefined ? dayOf(message.date) : undefined;
                  const isNewDay = day !== undefined && (before?.date === undefined || dayOf(before.date) !== day);
                  return (
                    <Fragment key={message.id}>
                      {isNewDay && <DayMark day={day} today={today!} locale={locale} />}
                      <div data-message={message.id}>{children(message)}</div>
                    </Fragment>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>

      <div
        inert={!away}
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-3 flex justify-center transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
          !away && "translate-y-2 opacity-0",
        )}
      >
        <Button
          variant="secondary"
          aria-label={hint ? `${hint}. Jump to latest` : "Jump to latest"}
          className="pointer-events-auto gap-0 rounded-full bg-popover px-2.5 text-popover-foreground shadow-lg"
          onClick={() => {
            // This button goes away when the end is in view.
            scroller.current?.focus({ preventScroll: true });
            toEnd();
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 5v14m-6-6 6 6 6-6" />
          </svg>
          <span
            className={cn(
              "grid transition-[grid-template-columns] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
              hint ? "grid-cols-[1fr]" : "grid-cols-[0fr]",
            )}
          >
            <span className="overflow-hidden">
              <TextShimmer active={busy} className={cn("px-2", !busy && "text-foreground")}>
                {hint}
              </TextShimmer>
            </span>
          </span>
        </Button>
      </div>
      <p role="status" className="sr-only">
        {spoken}
      </p>
    </div>
  );
}

/** Loads by itself when people come close, and says so when it did not work. */
function Older({ onLoad }: { onLoad: () => Promise<unknown> }) {
  const row = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "loading" | "failed">("idle");

  useEffect(() => {
    if (state !== "idle" || !row.current) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setState("loading"), {
      root: row.current.closest("[role=region]"),
      rootMargin: "300px 0px 0px",
    });
    observer.observe(row.current);
    return () => observer.disconnect();
  }, [state]);

  const load = useRef(onLoad);
  useEffect(() => {
    load.current = onLoad;
  });
  useEffect(() => {
    if (state !== "loading") return;
    let ignore = false;
    load.current().then(
      () => !ignore && setState("idle"),
      () => !ignore && setState("failed"),
    );
    return () => {
      ignore = true;
    };
  }, [state]);

  return (
    <div ref={row} className="flex h-8 items-center justify-center gap-3 text-sm text-muted-foreground">
      {state === "loading" && <TextShimmer>Loading older messages</TextShimmer>}
      {state === "failed" && (
        <>
          <span role="alert">Older messages did not load.</span>
          <Button variant="secondary" size="sm" onClick={() => setState("loading")}>
            Try again
          </Button>
        </>
      )}
    </div>
  );
}

function DayMark({ day, today, locale }: { day: number; today: number; locale: string }) {
  const date = new Date(day);
  const ago = Math.round((day - today) / 86_400_000);
  const name =
    ago === 0 || ago === -1
      ? new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(ago, "day")
      : new Intl.DateTimeFormat(locale, {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: date.getFullYear() === new Date(today).getFullYear() ? undefined : "numeric",
        }).format(date);
  return (
    <p className="py-1 text-center text-xs text-muted-foreground">{name.charAt(0).toLocaleUpperCase(locale) + name.slice(1)}</p>
  );
}

/** The start of the day, in the time zone of the person who reads. */
const dayOf = (date: ChatThreadMessage["date"]) => new Date(date!).setHours(0, 0, 0, 0);

/** Undefined on the server, which does not know the time zone of the person. */
function useToday() {
  return useSyncExternalStore(
    () => () => {},
    () => dayOf(Date.now()),
    () => undefined,
  );
}

/** The answer as one would say it: no marks, and only the start when it is long. */
function readable(markdown: string) {
  const text = markdown
    .replace(/```[\s\S]*?(?:```|$)/g, " Code. ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`#>|~]+|\[\d+\]|-{3,}/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 500 ? `${text.slice(0, text.lastIndexOf(" ", 500))}. The answer goes on.` : text;
}

export interface ChatStartQuestion {
  text: string;
  /** A small icon or a logo. It stands before the question. */
  icon?: ReactNode;
}

export interface ChatStartProps extends Omit<ComponentProps<"div">, "title"> {
  title: ReactNode;
  /** Questions people can ask with one press. Two to four work best. Write { text, icon } to put a picture before one. */
  questions?: (string | ChatStartQuestion)[];
  onAsk?: (question: string) => void;
}

/** What people see before the first message. */
export function ChatStart({ title, questions = [], onAsk, className, ...props }: ChatStartProps) {
  return (
    <div data-slot="chat-start" className={cn("@container w-full", className)} {...props}>
      <h2 className="text-2xl font-semibold tracking-tight text-balance">{title}</h2>
      {questions.length > 0 && (
        <ul className="mt-6 grid gap-2 @md:grid-cols-2">
          {questions.map((question) => (typeof question === "string" ? { text: question, icon: undefined } : question)).map(({ text, icon }) => (
            <li key={text}>
              <button
                type="button"
                onClick={() => onAsk?.(text)}
                className="flex h-full min-h-14 w-full cursor-pointer items-center gap-3 rounded-xl bg-secondary/60 px-4 py-3 text-start text-sm text-pretty outline-ring transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 active:bg-secondary motion-reduce:transition-none"
              >
                {icon && (
                  <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-md border bg-card [&_svg]:size-4.5">
                    {icon}
                  </span>
                )}
                {text}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
