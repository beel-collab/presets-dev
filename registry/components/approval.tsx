"use client";

import { type ComponentProps, type FormEvent, type KeyboardEvent, type ReactNode, useEffect, useLayoutEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { StateIcon } from "@/components/presets/agent-state";
import { Button, type ButtonProps } from "@/components/presets/button";
import { Input } from "@/components/presets/input";
import { cn } from "@/lib/utils";

export interface ApprovalDecision {
  answer: "once" | "always" | "no";
  /** What the agent should do instead, when the answer is no. */
  reason?: string;
}

export interface ApprovalProps extends Omit<ComponentProps<"section">, "title" | "autoFocus"> {
  /** What the agent wants to do, such as "Send an email to 214 customers". */
  title: string;
  /** Who asks, with its logo. */
  agent?: { name: string; icon?: ReactNode };
  description?: ReactNode;
  /** Called once with the answer. Return a promise to show that it is being saved. */
  onDecide?: (decision: ApprovalDecision) => void | Promise<void>;
  /** The answer that was given, when you keep it yourself or show an old one. */
  decision?: ApprovalDecision;
  allowLabel?: string;
  /** Say what will always be allowed, such as "Always allow npm test". Use null when this can only be allowed once. */
  alwaysLabel?: string | null;
  /** For things that cannot be undone. It has no "always" and no key that allows it. */
  destructive?: boolean;
  /** Moves the focus here when it shows up, so the keys work at once. It never takes the focus from someone who is typing. */
  autoFocus?: boolean;
  /** Exactly what will change: a command, a message, a code diff. */
  children?: ReactNode;
}

const answers = { once: "Allowed once", always: "Always allowed", no: "Not allowed" };
const isField = (element: Element | null) => element?.matches("input, textarea, select, [contenteditable]") ?? false;

export function Approval({
  title,
  agent,
  description,
  onDecide,
  decision: givenDecision,
  allowLabel = "Allow once",
  alwaysLabel = "Always allow",
  destructive = false,
  autoFocus = false,
  className,
  children,
  onKeyDown,
  ref,
  ...props
}: ApprovalProps) {
  const id = useId();
  const root = useRef<HTMLElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  const noButton = useRef<HTMLButtonElement>(null);
  const shownAt = useRef(0);
  const [ownDecision, setOwnDecision] = useState<ApprovalDecision>();
  const [saving, setSaving] = useState<ApprovalDecision["answer"]>();
  const [step, setStep] = useState<"ask" | "reason">("ask");
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [wasAsked] = useState(givenDecision === undefined);
  const [announce, setAnnounce] = useState(false);
  const decision = givenDecision ?? ownDecision;
  const decided = decision !== undefined;
  const canAlways = alwaysLabel !== null && !destructive;

  useEffect(() => {
    shownAt.current = Date.now();
    // Said a moment later, because screen readers skip text that is there from the start.
    const timer = setTimeout(() => setAnnounce(true), 200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (autoFocus && !isField(document.activeElement)) root.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  // The answer can come from outside too. The buttons go away, so the focus moves to the card.
  useLayoutEffect(() => {
    if (decided && root.current?.contains(document.activeElement)) root.current.focus({ preventScroll: true });
  }, [decided]);

  /** A press right after it shows up was meant for something else. */
  const isReady = () => !decided && !saving && Date.now() - shownAt.current > 500;

  async function decide(next: ApprovalDecision) {
    if (!isReady()) return;
    setSaving(next.answer);
    setFailed(false);
    try {
      await onDecide?.(next);
      setOwnDecision(next);
    } catch {
      setFailed(true);
    }
    setSaving(undefined);
  }

  function askReason() {
    if (isReady()) setStep("reason");
  }
  function goBack() {
    setStep("ask");
    requestAnimationFrame(() => noButton.current?.focus());
  }

  // The keys only work while the focus is inside, never while typing, and never while a key is held down.
  function onKey(event: KeyboardEvent<HTMLElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.repeat || event.metaKey || event.ctrlKey || event.altKey || event.nativeEvent.isComposing) return;
    if (step === "reason" && event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      return goBack();
    }
    if (step === "reason" || isField(event.target as Element)) return;
    const key = event.key.toLowerCase();
    if (key === "y" && !destructive) decide({ answer: "once" });
    else if (key === "a" && canAlways) decide({ answer: "always" });
    else if (key === "n") askReason();
    else return;
    event.preventDefault();
  }

  function sendNo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reason = String(new FormData(event.currentTarget).get("reason")).trim();
    decide({ answer: "no", reason: reason || undefined });
  }

  const mark = <StateIcon state={!decision ? "asking" : decision.answer === "no" ? "skipped" : "done"} className="my-0.5" />;

  return (
    <section
      ref={root}
      data-slot="approval"
      data-answer={decision?.answer}
      tabIndex={-1}
      aria-labelledby={id}
      onKeyDown={onKey}
      className={cn("@container group/approval w-full rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm text-card-foreground outline-ring focus-visible:outline-2", className)}
      {...props}
    >
      {agent && (
        <div className="flex items-center gap-2.5 px-4 pt-4 text-muted-foreground">
          {agent.icon && (
            <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center text-foreground [&_svg]:size-full">
              {agent.icon}
            </span>
          )}
          <span className="min-w-0 flex-1 truncate">{agent.name}</span>
          {mark}
        </div>
      )}
      <div className={cn("flex items-start gap-2.5 p-4", agent && "pt-2 @sm:pl-10.5")}>
        {!agent && mark}
        <div className="min-w-0 flex-1">
          <p id={id} className={cn("text-pretty wrap-anywhere", decided ? "text-muted-foreground" : "font-semibold")}>
            {title}
          </p>
          {decision ? (
            <p className="mt-0.5 text-pretty wrap-anywhere transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
              {answers[decision.answer]}
              {decision.reason && <span className="text-muted-foreground">: {decision.reason}</span>}
            </p>
          ) : (
            description && <p className="mt-0.5 text-pretty text-muted-foreground">{description}</p>
          )}
        </div>
        {decided && children && (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="-my-0.5 h-6 shrink-0 cursor-pointer rounded-(--radius-button) px-1 text-xs text-muted-foreground outline-ring hover:text-foreground focus-visible:outline-2"
          >
            {open ? "Hide details" : "Details"}
          </button>
        )}
      </div>
      <Fold open={!decided || open}>{children && <div className="px-4 pb-4 @sm:pl-10.5">{children}</div>}</Fold>
      <Fold open={!decided}>
        <div className="border-t px-4 py-3 @sm:pl-10.5">
          {failed && (
            <p role="alert" className="pt-1 pb-2 text-destructive">
              Your answer was not saved. Try again.
            </p>
          )}
          {step === "ask" ? (
            <div className={cn("flex flex-wrap gap-2", canAlways ? "@max-sm:flex-col @max-sm:[&_button]:w-full" : "justify-between")}>
              <KeyButton shortcut={destructive ? undefined : "Y"} variant={destructive ? "destructive" : "default"} loading={saving === "once"} onClick={() => decide({ answer: "once" })}>
                {allowLabel}
              </KeyButton>
              {canAlways && (
                <KeyButton shortcut="A" variant="secondary" loading={saving === "always"} onClick={() => decide({ answer: "always" })}>
                  {alwaysLabel}
                </KeyButton>
              )}
              <KeyButton ref={noButton} shortcut="N" variant="ghost" className="@sm:ml-auto" onClick={askReason}>
                Don&apos;t allow
              </KeyButton>
            </div>
          ) : (
            <form onSubmit={sendNo} className="flex flex-wrap gap-2">
              <Input name="reason" autoFocus aria-label="What should it do instead?" placeholder="What should it do instead?" className="h-8 min-w-48 flex-1" />
              <Button type="submit" size="sm" loading={saving === "no"}>
                Don&apos;t allow
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={goBack}>
                Back
              </Button>
            </form>
          )}
        </div>
      </Fold>
      <span role="status" className="sr-only">
        {wasAsked && announce && (decision ? answers[decision.answer] : `Waiting for your answer: ${title}`)}
      </span>
    </section>
  );
}

/** Shows its key only while the key works. */
function KeyButton({ shortcut, className, children, ...props }: { shortcut?: string } & ButtonProps) {
  return (
    <div className={cn("relative flex max-w-full", className)}>
      <Button size="sm" aria-keyshortcuts={shortcut} className="max-w-full *:first:truncate" {...props}>
        {children}
      </Button>
      {shortcut && (
        <kbd
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 -right-1.5 grid size-4.5 scale-50 place-items-center rounded-sm border border-transparent bg-popover shadow-(--shadow-popup) font-sans text-xs text-foreground opacity-0 transition-[opacity,scale] duration-150 group-focus-within/approval:scale-100 group-focus-within/approval:opacity-100 motion-reduce:transition-none [@media(hover:none)]:hidden"
        >
          {shortcut}
        </kbd>
      )}
    </div>
  );
}

function Fold({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div
      inert={!open}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
      )}
    >
      {/* Clipped only while closed, so the keys and focus rings can stick out. */}
      <div className={cn("min-h-0", !open && "overflow-hidden")}>{children}</div>
    </div>
  );
}

export interface ApprovalChange {
  label: string;
  /** What it is now. */
  before?: string;
  /** What it will be. Leave it out when something goes away. */
  after?: string;
}

/** Values that will change, from old to new. */
export function ApprovalChanges({ changes, className, ...props }: { changes: ApprovalChange[] } & Omit<ComponentProps<"dl">, "children">) {
  return (
    <dl data-slot="approval-changes" className={cn("divide-y rounded-lg bg-muted", className)} {...props}>
      {changes.map(({ label, before, after }) => (
        <div key={label} className="flex flex-wrap justify-between gap-x-6 gap-y-0.5 px-3.5 py-2.5">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="flex min-w-0 flex-wrap gap-x-2 wrap-anywhere">
            {before !== undefined && (
              <del className="text-muted-foreground">
                <span className="sr-only">from </span>
                {before}
              </del>
            )}
            {after !== undefined && (
              <ins className="font-medium text-foreground no-underline">
                <span className="sr-only">to </span>
                {after}
              </ins>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
