"use client";

import { Popover } from "@base-ui/react/popover";
import { type CSSProperties, type FormEvent, useEffect, useId, useRef, useState } from "react";
import { Button, type ButtonProps } from "@/components/presets/button";
import { buttonVariants } from "@/components/presets/button-variants";
import { Textarea } from "@/components/presets/textarea";
import { cn } from "@/lib/utils";

export interface FeedbackButtonProps extends Omit<ButtonProps, "onClick" | "loading"> {
  /** Gets the text. Return a promise. When it fails, the text stays and people can try again. */
  onSend: (text: string) => unknown;
  /** Stands above the text box. */
  question?: string;
  placeholder?: string;
  /** What the button says for a moment after sending. Keep it as short as the button. */
  thanks?: string;
  /** The side of the button that stays in place. Use "end" at the right edge of a page. */
  align?: "start" | "end";
}

const ease = "duration-260 ease-[cubic-bezier(0.2,1,0.3,1)] motion-reduce:transition-none";

/** A button that grows into a small form, and says thank you in its own place. */
export function FeedbackButton({
  onSend,
  question = "What could be better?",
  placeholder,
  thanks = "Thank you",
  align = "start",
  variant = "outline",
  className,
  children = "Send feedback",
  ...props
}: FeedbackButtonProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  // It stays when people close the form, so nobody writes it twice.
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "failed" | "thanks">("idle");
  const box = useRef<HTMLTextAreaElement>(null);
  const thanked = state === "thanks";

  useEffect(() => {
    if (!thanked) return;
    const timer = setTimeout(() => setState("idle"), 4000);
    return () => clearTimeout(timer);
  }, [thanked]);

  async function send(event?: FormEvent) {
    event?.preventDefault();
    if (!text.trim() || state === "sending") return;
    setState("sending");
    try {
      await onSend(text.trim());
      setText("");
      setState("thanks");
      setOpen(false);
    } catch {
      setState("failed");
      box.current?.focus();
    }
  }

  // Both faces are always there, so the button never changes its width.
  const face = (
    <span className="grid">
      {[children, <Thanks key="thanks" text={thanks} drawn={thanked} />].map((content, index) => {
        const shown = Boolean(index) === thanked;
        return (
          <span key={index} aria-hidden={!shown} className={cn("col-start-1 row-start-1 inline-flex items-center justify-center gap-2 transition-[opacity,visibility] duration-200 motion-reduce:transition-none", !shown && "invisible opacity-0")}>
            {content}
          </span>
        );
      })}
    </span>
  );

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        if (state === "sending") return;
        setOpen(next);
        if (next) setState("idle");
      }}
    >
      <Popover.Trigger
        render={
          <Button data-slot="feedback-button" variant={variant} className={cn("rounded-full data-popup-open:opacity-0", variant === "outline" && "bg-popover text-popover-foreground", className)} {...props}>
            {face}
          </Button>
        }
      />
      <span role="status" className="sr-only">
        {thanked && thanks}
      </span>
      <Popover.Portal>
        <Popover.Positioner align={align} sideOffset={({ anchor }) => -anchor.height} collisionPadding={8} className="z-50">
          <Popover.Popup
            data-slot="feedback-form"
            initialFocus={box}
            // Closed, only a corner as large as the button can be seen, right on top of it.
            style={
              {
                "--wide": "calc(100% - var(--anchor-width))",
                "--high": "calc(100% - var(--anchor-height))",
                "--closed": "inset(var(--above) var(--right) var(--below) var(--left) round 18px)",
              } as CSSProperties
            }
            className={cn(
              "group/form relative w-80 max-w-(--available-width) rounded-2xl max-sm:w-[max(var(--anchor-width),16rem)] border border-transparent bg-popover shadow-(--shadow-popup) p-4 text-sm text-popover-foreground outline-none",
              "[--above:0px] [--below:var(--high)] [--left:0px] [--right:var(--wide)] data-[align=end]:[--left:var(--wide)] data-[align=end]:[--right:0px] data-[side=top]:[--above:var(--high)] data-[side=top]:[--below:0px]",
              "transition-[clip-path] [clip-path:inset(-32px_round_18px)] data-ending-style:[clip-path:var(--closed)] data-starting-style:[clip-path:var(--closed)]",
              ease,
            )}
          >
            {/* The face of the button, which fades while the form grows out of it. */}
            <span
              aria-hidden="true"
              className={cn(
                buttonVariants({ variant: "ghost", size: props.size }),
                "pointer-events-none absolute -top-px -left-px h-(--anchor-height) w-(--anchor-width) px-0 opacity-0 transition-opacity duration-150 group-data-ending-style/form:opacity-100 group-data-starting-style/form:opacity-100 motion-reduce:transition-none",
                "group-data-[align=end]/form:right-[-1px] group-data-[align=end]/form:left-auto group-data-[side=top]/form:top-auto group-data-[side=top]/form:bottom-[-1px]",
              )}
            >
              {face}
            </span>
            <form onSubmit={send} className="flex flex-col gap-3 transition-opacity duration-200 group-data-ending-style/form:opacity-0 group-data-ending-style/form:duration-100 group-data-starting-style/form:opacity-0 motion-reduce:transition-none">
              <Popover.Title id={`${id}-question`} render={<label htmlFor={id} />} className="font-semibold">
                {question}
              </Popover.Title>
              <Textarea
                ref={box}
                id={id}
                value={text}
                placeholder={placeholder}
                readOnly={state === "sending"}
                aria-describedby={state === "failed" ? `${id}-problem` : undefined}
                onChange={(event) => setText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) send();
                }}
                className="max-h-56 min-h-24 resize-none"
              />
              <div className="flex items-center justify-end gap-2">
                <p id={`${id}-problem`} role="alert" className="flex-1 text-destructive">
                  {state === "failed" && "Not sent. Try again."}
                </p>
                <Popover.Close render={<Button variant="ghost" size="sm" disabled={state === "sending"} />}>Cancel</Popover.Close>
                <Button type="submit" size="sm" disabled={!text.trim()} loading={state === "sending"}>
                  Send
                </Button>
              </div>
            </form>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

function Thanks({ text, drawn }: { text: string; drawn: boolean }) {
  return (
    <>
      <svg viewBox="0 0 24 24" className="size-4 text-success" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 12.5 10 17.5 19.5 7" pathLength={1} strokeDasharray="1 2" strokeDashoffset={drawn ? 0 : 1} className="transition-[stroke-dashoffset] delay-200 duration-300 ease-out motion-reduce:transition-none" />
      </svg>
      {text}
    </>
  );
}
