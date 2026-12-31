"use client";

import { type ComponentProps, type KeyboardEvent, type ReactNode, type RefObject, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { FileChip, type FileInfo } from "@/components/presets/file-chip";
import { IconMorph } from "@/components/presets/icon-morph";
import { Markdown } from "@/components/presets/markdown";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/presets/tooltip";
import { cn } from "@/lib/utils";

export interface MessageProps extends Omit<ComponentProps<"article">, "children"> {
  from: "person" | "ai";
  /** The text. Markdown when it is from the AI. The copy button copies it. */
  text: string;
  /** Where the answer is. Thinking is before the first word, streaming while it arrives. */
  status?: "done" | "thinking" | "streaming" | "stopped" | "failed";
  files?: FileInfo[];
  /** What went wrong, and what people can do. Shows when status is failed. */
  error?: ReactNode;
  /** Adds a button that asks for another answer. */
  onRetry?: () => void;
  /** Adds a button that turns the message into a text box. Called with the new text. */
  onEdit?: (text: string) => void;
  /** Earlier tries of this message. The first is 1. */
  versions?: { current: number; count: number; onChange: (version: number) => void };
  /** More buttons after the copy button, such as MessageAction or ResponseFeedback. */
  actions?: ReactNode;
  /** Draws the answer instead of the text, such as Reasoning, Markdown and Sources together. */
  children?: ReactNode;
}

export function Message({
  from,
  text,
  status = "done",
  files = [],
  error = "The answer did not arrive. Check your connection and try again.",
  onRetry,
  onEdit,
  versions,
  actions,
  children,
  className,
  ref,
  ...props
}: MessageProps) {
  const root = useRef<HTMLElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  const editButton = useRef<HTMLButtonElement>(null);
  const [editing, setEditing] = useState(false);
  const [bubbleWidth, setBubbleWidth] = useState(0);
  const isPerson = from === "person";
  const busy = status === "thinking" || status === "streaming";

  function closeEditor() {
    setEditing(false);
    // The button is back after the next paint.
    requestAnimationFrame(() => editButton.current?.focus());
  }

  function retry() {
    // The button goes away while the next answer arrives, so focus stays with the message.
    root.current?.focus({ preventScroll: true });
    onRetry?.();
  }

  return (
    <article
      ref={root}
      tabIndex={-1}
      data-slot="message"
      data-from={from}
      data-status={status}
      aria-label={isPerson ? "You" : "Answer"}
      aria-busy={busy || undefined}
      className={cn("group/message flex w-full min-w-0 flex-col gap-2 outline-none", isPerson && "items-end", className)}
      {...props}
    >
      <style href="message" precedence="default">
        {"@keyframes message-in { from { opacity: 0; translate: var(--from, 0) } }"}
      </style>
      {files.length > 0 && (
        <ul aria-label="Files" className={cn("flex max-w-full flex-wrap gap-2", isPerson && "justify-end")}>
          {files.map((file, index) => (
            <li key={index} className="max-w-full">
              <FileChip file={file} className={file.preview && files.length === 1 ? "h-44 w-60" : undefined} />
            </li>
          ))}
        </ul>
      )}

      {editing ? (
        <Editor
          text={text}
          from={bubbleWidth}
          onCancel={closeEditor}
          onSend={(next) => {
            closeEditor();
            onEdit?.(next);
          }}
        />
      ) : (
        <div
          // A new version slides in from the side it comes from.
          key={versions?.current}
          data-slot="message-content"
          className={cn("min-w-0", isPerson ? "max-w-[85%]" : "w-full", versions && "motion-safe:[animation:message-in_200ms_ease-out]")}
        >
          {isPerson ? (
            (children ?? (text && <PersonText text={text} />))
          ) : (
            <>
              {status === "thinking" && !text && !children && <TextShimmer className="text-sm leading-[1.7]">Thinking</TextShimmer>}
              {children ?? (text && <Markdown text={text} streaming={busy} />)}
            </>
          )}
        </div>
      )}

      {status === "stopped" && <p className="text-sm text-muted-foreground">You stopped this answer.</p>}
      {status === "failed" && (
        <div role="alert" className="flex max-w-full flex-wrap items-center gap-x-4 gap-y-2 rounded-xl bg-red-soft py-2.5 pr-3 pl-4 text-sm text-red-ink [--secondary:color-mix(in_oklab,var(--red-ink)_14%,transparent)]">
          <p className="min-w-40 flex-1 text-pretty">{error}</p>
          {onRetry && (
            <Button variant="secondary" size="sm" onClick={retry}>
              Try again
            </Button>
          )}
        </div>
      )}

      {!editing && (text || versions) && (
        <TooltipProvider>
          <div
            data-slot="message-actions"
            // Keeps its place while the answer arrives, so nothing jumps when the buttons show up.
            inert={busy}
            className={cn(
              "-mx-2 flex min-h-8 flex-wrap items-center gap-0.5 text-muted-foreground transition-opacity duration-200 motion-reduce:transition-none",
              busy && "opacity-0",
              // Your own messages stay quiet until you point at them. Without a mouse the buttons always show.
              isPerson && "-mt-1 [@media(hover:hover)]:-mb-7 [@media(hover:hover)]:not-group-hover/message:not-group-focus-within/message:opacity-0",
              // A copy button alone would push the answer down on a phone, and there a long press copies the text.
              isPerson && !versions && !onEdit && !onRetry && !actions && "[@media(hover:none)]:hidden",
            )}
          >
            {versions && versions.count > 1 && <Versions {...versions} root={root} />}
            {text && <CopyAction text={text} />}
            {onEdit && (
              <MessageAction
                ref={editButton}
                label="Edit"
                onClick={() => {
                  const content = root.current?.querySelector<HTMLElement>("[data-slot=message-content]");
                  setBubbleWidth(content?.offsetWidth ?? 0);
                  setEditing(true);
                }}
              >
                <Icon path="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17zM14.5 7.5l3 3" />
              </MessageAction>
            )}
            {onRetry && status !== "failed" && (
              <MessageAction label="Try again" onClick={retry}>
                <Icon path="M20 12a8 8 0 1 1-2.5-5.8L20 8.5M20 4v4.5h-4.5" />
              </MessageAction>
            )}
            {actions}
          </div>
        </TooltipProvider>
      )}
    </article>
  );
}

export interface MessageActionProps extends ComponentProps<typeof Button> {
  /** What the button does. Shows next to it and is read by screen readers. */
  label: string;
}

/** A small icon button for the row under a message. */
export function MessageAction({ label, className, ...props }: MessageActionProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={label}
            className={cn("size-8 hover:text-foreground pointer-coarse:size-10", className)}
            {...props}
          />
        }
      />
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  );
}

function CopyAction({ text }: { text: string }) {
  const [result, setResult] = useState<"Copied" | "The browser blocked copying">();

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(undefined), 2000);
    return () => clearTimeout(timer);
  }, [result]);

  return (
    <>
      <MessageAction
        label={result ?? "Copy"}
        onClick={() => {
          // Missing on pages without https.
          const copy = navigator.clipboard?.writeText(text) ?? Promise.reject();
          copy.then(
            () => setResult("Copied"),
            () => setResult("The browser blocked copying"),
          );
        }}
      >
        <IconMorph icon="copy" active={result === "Copied"} strokeWidth={1.75} />
      </MessageAction>
      <span role="status" className="sr-only">
        {result}
      </span>
    </>
  );
}

function Versions({ current, count, onChange, root }: NonNullable<MessageProps["versions"]> & { root: RefObject<HTMLElement | null> }) {
  function go(step: number) {
    root.current?.style.setProperty("--from", `${step * 12}px`);
    onChange(current + step);
  }
  return (
    <div role="group" aria-label="Versions" className="flex items-center">
      <MessageAction label="Earlier version" disabled={current <= 1} focusableWhenDisabled onClick={() => go(-1)}>
        <Icon path="m15 6-6 6 6 6" />
      </MessageAction>
      <span role="status" className="text-xs tabular-nums">
        <span aria-hidden="true">
          {current} / {count}
        </span>
        <span className="sr-only">
          Version {current} of {count}
        </span>
      </span>
      <MessageAction label="Later version" disabled={current >= count} focusableWhenDisabled onClick={() => go(1)}>
        <Icon path="m9 6 6 6-6 6" />
      </MessageAction>
    </div>
  );
}

function PersonText({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  // People paste whole files. Those should not push the answer away.
  const isLong = text.length > 1200 || text.split("\n").length > 14;
  return (
    <div className="rounded-[calc(var(--radius)*1.375)] bg-secondary px-4.5 py-3 text-sm leading-relaxed text-secondary-foreground">
      <p
        dir="auto"
        className={cn("text-pretty wrap-anywhere whitespace-pre-wrap", isLong && !open && "max-h-48 overflow-hidden mask-b-from-50%")}
      >
        {text}
      </p>
      {isLong && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="mt-1 h-8 cursor-pointer rounded-(--radius-button) text-sm font-medium outline-ring hover:underline focus-visible:outline-2"
        >
          {open ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  );
}

function Editor({ text, from, onSend, onCancel }: { text: string; from: number; onSend: (text: string) => void; onCancel: () => void }) {
  const box = useRef<HTMLFormElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState(text);
  const next = value.trim();

  // The bubble opens to the left into the editor.
  useLayoutEffect(() => {
    field.current?.focus({ preventScroll: true });
    field.current?.setSelectionRange(text.length, text.length);
    const element = box.current;
    if (!element || !from || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hidden = Math.max(element.offsetWidth - from, 0);
    const animation = element.animate(
      [{ clipPath: `inset(0 0 3rem ${hidden}px round calc(var(--radius) * 1.375))` }, { clipPath: "inset(0 0 0 0 round calc(var(--radius) * 1.375))" }],
      { duration: 280, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
    );
    return () => animation.cancel();
  }, [text, from]);

  function handleKeyDown(event: KeyboardEvent) {
    // While people write Japanese or Chinese, Enter picks a word.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    // Escape does not throw away what people wrote. Cancel does.
    if (event.key === "Escape" && value === text) onCancel();
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (next) onSend(next);
    }
  }

  return (
    <form
      ref={box}
      onSubmit={(event) => {
        event.preventDefault();
        if (next) onSend(next);
      }}
      className="w-full rounded-[calc(var(--radius)*1.375)] bg-secondary p-2 text-secondary-foreground outline-ring has-[textarea:focus-visible]:outline-2"
    >
      <textarea
        ref={field}
        dir="auto"
        aria-label="Edit your message"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        className="field-sizing-content max-h-80 min-h-12 w-full resize-none bg-transparent px-2.5 py-1 text-base leading-relaxed outline-none sm:text-sm"
      />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" className="rounded-full hover:not-data-disabled:bg-foreground/10" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm" className="rounded-full" disabled={!next}>
          Send
        </Button>
      </div>
    </form>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
