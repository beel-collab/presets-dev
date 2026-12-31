"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { type ComponentProps, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { ChipGroup } from "@/components/presets/chip-group";
import { Textarea } from "@/components/presets/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/presets/tooltip";
import { cn } from "@/lib/utils";

export interface Feedback {
  rating: "good" | "bad";
  reasons: string[];
  note: string;
}

export interface ResponseFeedbackProps extends Omit<ComponentProps<"div">, "children" | "defaultValue"> {
  /**
   * Called when people choose good or bad, again when they send reasons, and with null when they take it back.
   * Return a promise. When it fails, people can try again.
   */
  onSend: (feedback: Feedback | null) => unknown;
  /** What people said before. */
  defaultValue?: Feedback;
  /** Starts with the reasons open. Needs a defaultValue with the rating "bad". */
  defaultOpen?: boolean;
  /** What can be wrong with an answer. */
  reasons?: string[];
}

export function ResponseFeedback({
  onSend,
  defaultValue,
  defaultOpen = false,
  reasons = ["Not correct", "Did not answer the question", "Missing something", "Too long", "Out of date"],
  className,
  ref,
  ...props
}: ResponseFeedbackProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  const [value, setValue] = useState(defaultValue ?? null);
  const [open, setOpen] = useState(defaultOpen && defaultValue?.rating === "bad");
  const [state, setState] = useState<"idle" | "sending" | "thanks" | "failed">("idle");
  const hasDetails = value?.rating === "bad" && (value.reasons.length > 0 || value.note.trim() !== "");

  // The thank-you leaves by itself. The filled thumb stays.
  useEffect(() => {
    if (state !== "thanks") return;
    const timer = setTimeout(() => setState("idle"), 3000);
    return () => clearTimeout(timer);
  }, [state]);

  function focusOn(name: string) {
    // The button is there after the next paint.
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-part=${name}]`)?.focus());
  }

  async function send(next: Feedback | null, quiet = false) {
    const before = value;
    setValue(next);
    setState("sending");
    try {
      await onSend(next && { ...next, note: next.note.trim() });
      setState(next && !quiet ? "thanks" : "idle");
      return true;
    } catch {
      // The thumb goes back to what is really saved. Reasons and the note stay, so nobody writes them twice.
      if (!open) setValue(before);
      setState("failed");
      return false;
    }
  }

  function rate(rating: Feedback["rating"]) {
    if (value?.rating === rating) {
      setOpen(false);
      send(null);
      return;
    }
    // A bad rating counts at once, also when people do not say why.
    setOpen(rating === "bad");
    send({ rating, reasons: [], note: "" }, rating === "bad");
  }

  async function sendDetails() {
    if (value && (await send(value))) {
      flushSync(() => setOpen(false));
      focusOn("change");
    }
  }

  return (
    <Collapsible.Root
      open={open}
      render={
        <div
          ref={root}
          data-slot="response-feedback"
          role="group"
          aria-label="Rate this answer"
          // In the buttons row of a message the thumbs join that row, and the box opens below all of it.
          className={cn("flex w-full flex-wrap items-center gap-0.5 text-sm text-muted-foreground in-data-[slot=message-actions]:contents", className)}
          {...props}
        />
      }
    >
      <style href="response-feedback" precedence="default">
        {"@keyframes feedback-tilt { 40% { rotate: -16deg; scale: 1.12 } }"}
      </style>
      <Thumb label="Good answer" pressed={value?.rating === "good"} onClick={() => rate("good")} />
      <Thumb
        down
        label="Bad answer"
        pressed={value?.rating === "bad"}
        aria-expanded={value?.rating === "bad" ? open : undefined}
        aria-controls={open ? id : undefined}
        onClick={() => rate("bad")}
      />
      <span className="flex items-center gap-1 ps-1.5 text-xs">
        <span role="status" className="motion-safe:starting:opacity-0">
          {state === "thanks" && "Thank you"}
          {state === "failed" && !open && <span className="text-destructive">Not sent. Try again.</span>}
        </span>
        {value?.rating === "bad" && !open && (
          <Button data-part="change" variant="ghost" size="sm" className="h-7 px-2 font-normal hover:text-foreground pointer-coarse:h-10" onClick={() => setOpen(true)}>
            {hasDetails ? "Change" : "Say why"}
          </Button>
        )}
      </span>

      <Collapsible.Panel
        id={id}
        className="h-(--collapsible-panel-height) w-full basis-full overflow-hidden transition-[height,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none"
        onKeyDown={(event) => {
          if (event.key !== "Escape" || event.nativeEvent.isComposing) return;
          event.stopPropagation();
          setOpen(false);
          focusOn("bad");
        }}
      >
        <form
          className="mt-2 flex max-w-lg in-data-[slot=message-actions]:mx-2 flex-col gap-3 rounded-xl border bg-card p-4 text-card-foreground"
          onSubmit={(event) => {
            event.preventDefault();
            sendDetails();
          }}
        >
          <p id={`${id}-title`} className="text-sm font-semibold">
            What was wrong?
          </p>
          <ChipGroup
            aria-labelledby={`${id}-title`}
            options={reasons.map((reason) => ({ value: reason, label: reason }))}
            value={value?.reasons ?? []}
            onValueChange={(next) => value && setValue({ ...value, reasons: next })}
            // All reasons stay in sight, also on a phone.
            className="*:flex-wrap *:overflow-visible"
          />
          <Textarea
            aria-label="More about it"
            placeholder="Anything else? You can leave this empty."
            value={value?.note ?? ""}
            onChange={(event) => value && setValue({ ...value, note: event.target.value })}
            className="max-h-48 min-h-18 resize-none"
          />
          <div className="flex items-center justify-end gap-2">
            <p role="alert" className="flex-1 text-sm text-destructive">
              {state === "failed" && "Not sent. Try again."}
            </p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setOpen(false);
                focusOn("change");
              }}
            >
              Not now
            </Button>
            <Button type="submit" size="sm" disabled={!hasDetails} loading={state === "sending"}>
              Send
            </Button>
          </div>
        </form>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

function Thumb({ label, pressed, down = false, ...props }: { label: string; pressed: boolean; down?: boolean } & ComponentProps<typeof Button>) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            data-part={down ? "bad" : "good"}
            variant="ghost"
            size="icon"
            aria-label={label}
            aria-pressed={pressed}
            className={cn("size-8 hover:text-foreground pointer-coarse:size-10", pressed && (down ? "text-destructive hover:text-destructive" : "text-success hover:text-success"))}
            {...props}
          />
        }
      >
        <span className={cn(down && "rotate-180")}>
          <svg
            viewBox="0 0 24 24"
            fill={pressed ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={cn("size-4.5 transition-[fill] duration-150 motion-reduce:transition-none", pressed && "motion-safe:[animation:feedback-tilt_350ms_ease-out]")}
          >
            <path d="M3.5 11h3v9h-3zM9.5 11.2l3.4-7.4a2.3 2.3 0 0 1 2.3 2.4V9.5h3.6a2 2 0 0 1 2 2.3l-1 6.4a2.1 2.1 0 0 1-2 1.8H9.5z" />
          </svg>
        </span>
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  );
}
