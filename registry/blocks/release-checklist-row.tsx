"use client";

import { type FormEvent, type ReactNode, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { attempt, holds, type ReleaseCheck } from "@/components/presets/release-checklist";
import { Textarea } from "@/components/presets/textarea";
import { cn } from "@/lib/utils";

type Look = "waiting" | "running" | "passed" | "failed" | "warning" | "over";

const looks: Record<Look, { name: string; className: string; path: string }> = {
  waiting: { name: "Waiting", className: "text-muted-foreground", path: "" },
  running: { name: "Running", className: "text-info", path: "" },
  passed: { name: "Fine", className: "bg-green-soft text-green-ink", path: "M19 7 10 17l-5-5" },
  failed: { name: "Failed", className: "bg-red-soft text-red-ink", path: "M17 7 7 17M7 7l10 10" },
  warning: { name: "Warning", className: "bg-yellow-soft text-yellow-ink", path: "M12 6v7M12 17.5v.01" },
  over: { name: "Skipped", className: "bg-purple-soft text-purple-ink", path: "M5 15.5a7 7 0 0 1 13-3M18.5 7v5.5H13" },
};

function lookOf({ state, blocks, passedOver }: ReleaseCheck): Look {
  if (passedOver) return "over";
  return state === "failed" && !blocks ? "warning" : state;
}

/** Every state has its own shape, so none depends on color. */
function Mark({ look, small, className }: { look: Look; /** In the corner of a photo. There it is always filled, so it does not hang loose. */ small?: boolean; className?: string }) {
  const isClock = small && look === "waiting";
  const { className: tone, path } = isClock ? { className: "bg-secondary text-muted-foreground", path: "M12 6.5V12l3.5 2.5" } : looks[look];
  const open = !small && (look === "waiting" || look === "running");
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={open ? 2 : small ? 3.25 : 2.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("shrink-0 rounded-full transition-colors duration-300 motion-reduce:transition-none", tone, className)}>
      {look === "waiting" && !small && <circle cx="12" cy="12" r="9" pathLength="100" strokeDasharray="4 8.5" />}
      {look === "running" && (
        <g className="origin-center animate-spin motion-reduce:animate-none">
          <circle cx="12" cy="12" r="9" className="opacity-25" />
          <path d="M12 3a9 9 0 0 1 9 9" />
        </g>
      )}
      {path && <path key={look} d={path} pathLength="1" strokeDasharray="1 1.1" className="transition-[stroke-dashoffset] delay-100 duration-300 ease-out motion-reduce:transition-none starting:[stroke-dashoffset:1]" />}
    </svg>
  );
}

export interface CheckRowProps {
  check: ReleaseCheck;
  /** Nothing went out yet, so people can still decide. */
  canChange: boolean;
  onRun?: () => Promise<unknown>;
  onApprove?: () => Promise<unknown>;
  onRemind?: () => Promise<unknown>;
  onPassOver?: (reason: string) => Promise<unknown>;
  onCountAgain?: () => Promise<unknown>;
}

export function CheckRow({ check, canChange, onRun, onApprove, onRemind, onPassOver, onCountAgain }: CheckRowProps) {
  const { id, title, detail, person, state, strict, passedOver } = check;
  const row = useRef<HTMLLIElement>(null);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState("");
  /** The action that did not work, so only its own place says so. */
  const [failed, setFailed] = useState("");
  const [reminded, setReminded] = useState(false);
  const look = lookOf(check);
  const isHolding = holds(check);
  const canPassOver = canChange && isHolding && state !== "running" && !strict && onPassOver;

  function run(name: string, action: () => Promise<unknown>, after?: () => void) {
    if (busy) return;
    setBusy(name);
    setFailed("");
    const hadFocus = row.current?.contains(document.activeElement);
    attempt(action, (worked) => {
      setBusy("");
      setFailed(worked ? "" : name);
      if (worked) after?.();
      // The button may be gone now. Then the keyboard goes on from the row.
      if (hadFocus) requestAnimationFrame(() => document.activeElement === document.body && row.current?.focus({ preventScroll: true }));
    });
  }

  function ask(byKeyboard: boolean) {
    flushSync(() => {
      setAsking(true);
      setFailed("");
    });
    // A tap must not open the keyboard of a phone.
    row.current?.querySelector<HTMLElement>(byKeyboard ? "textarea" : "form")?.focus({ preventScroll: true });
  }
  function closeForm() {
    flushSync(() => setAsking(false));
    (row.current?.querySelector<HTMLElement>("[data-pass-over]") ?? row.current)?.focus({ preventScroll: true });
  }

  const text = passedOver ? undefined : reminded && state === "waiting" ? `${person?.name} got a reminder` : detail;
  return (
    <li ref={row} data-check={id} tabIndex={-1} className="border-b px-2 py-3 outline-ring last:border-b-0 focus-visible:rounded-lg focus-visible:outline-2">
      <div className="flex items-start gap-4">
        {person ? (
          <span className="relative">
            <Avatar name={person.name} src={person.src} aria-hidden="true" />
            <Mark look={look} small className="absolute -right-1.5 -bottom-1.5 size-4 ring-2 ring-card" />
          </span>
        ) : (
          <Mark look={look} className="my-1 mr-2 ml-1 size-6" />
        )}
        <div className="flex min-w-0 flex-1 flex-wrap items-start gap-x-3 gap-y-2">
          <div className="min-w-0 flex-[1_1_11rem] pt-1 leading-5 wrap-anywhere">
            <p className="font-medium text-pretty">
              <span className="sr-only">{looks[look].name}: </span>
              {person ? `${person.name}${person.you ? " (you)" : ""}` : title}
            </p>
            {person && (
              <p className="text-pretty text-muted-foreground">
                {title}
                {text && <span className={cn(look === "failed" && "text-destructive")}> · {text}</span>}
              </p>
            )}
            {passedOver ? (
              <p className="mt-1.5 rounded-md bg-purple-soft px-3 py-2 text-pretty text-purple-ink">
                {passedOver.by} skipped it: “{passedOver.reason}”
              </p>
            ) : (
              text && !person && <p className={cn("text-pretty", look === "failed" ? "text-destructive" : look === "warning" ? "text-yellow-ink" : "text-muted-foreground")}>{text}</p>
            )}
            {state === "failed" && strict && <p className="text-pretty text-muted-foreground">Nobody can skip this one.</p>}
            {failed && failed !== "over" && (
              <p role="alert" className="text-destructive">
                That did not work. Try again.
              </p>
            )}
          </div>
          {canChange && !asking && (
            <div className="flex flex-wrap gap-1.5 empty:hidden">
              {passedOver && onCountAgain && (
                <RowButton name="Count it again" of={title} loading={busy === "count"} onClick={() => run("count", onCountAgain)} />
              )}
              {!passedOver && state === "failed" && !person && onRun && <RowButton name="Run again" of={title} loading={busy === "run"} onClick={() => run("run", onRun)} />}
              {!passedOver && state !== "passed" && person?.you && onApprove && <RowButton name="Say yes" of={title} primary loading={busy === "yes"} onClick={() => run("yes", onApprove)} />}
              {!passedOver && state !== "passed" && person && !person.you && onRemind && !reminded && <RowButton name="Remind" of={person.name} loading={busy === "remind"} onClick={() => run("remind", onRemind, () => setReminded(true))} />}
              {canPassOver && (
                <Button data-pass-over size="sm" variant="ghost" className="text-muted-foreground pointer-coarse:h-10" onClick={(event) => ask(event.detail === 0)}>
                  Skip<span className="sr-only"> {person?.name ?? title}</span>
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
      <Fold open={asking && Boolean(canPassOver)}>
        <ReasonForm
          key={passedOver ? "over" : "open"}
          saving={busy === "over"}
          failed={failed === "over"}
          onCancel={closeForm}
          onSend={(reason) => {
            if (onPassOver)
              run("over", () => onPassOver(reason), () => {
                setAsking(false);
                requestAnimationFrame(() => row.current?.focus({ preventScroll: true }));
              });
          }}
        />
      </Fold>
    </li>
  );
}

function RowButton({ name, of, primary, loading, onClick }: { name: string; of: string; primary?: boolean; loading: boolean; onClick: () => void }) {
  return (
    <Button size="sm" variant={primary ? "default" : "secondary"} loading={loading} onClick={onClick} className="pointer-coarse:h-10">
      <span>
        {name}
        <span className="sr-only"> for {of}</span>
      </span>
    </Button>
  );
}

function ReasonForm({ saving, failed, onSend, onCancel }: { saving: boolean; failed: boolean; onSend: (reason: string) => void; onCancel: () => void }) {
  const id = useId();
  const [reason, setReason] = useState("");
  const [short, setShort] = useState(false);
  const field = useRef<HTMLFormElement>(null);

  function send(event: FormEvent) {
    event.preventDefault();
    if (reason.trim().length < 10) {
      flushSync(() => setShort(true));
      return field.current?.querySelector("textarea")?.focus();
    }
    onSend(reason.trim());
  }

  return (
    <form
      ref={field}
      tabIndex={-1}
      aria-labelledby={id}
      onSubmit={send}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.nativeEvent.isComposing) return;
        event.stopPropagation();
        // While it saves, the form stays, so nobody misses that it did not work.
        if (!saving) onCancel();
      }}
      className="mt-3 rounded-lg bg-muted p-3 outline-none @lg:ms-10"
    >
      <label id={id} htmlFor={`${id}-reason`} className="font-medium">
        Why can it go out without this?
      </label>
      <Textarea
        id={`${id}-reason`}
        value={reason}
        onChange={(event) => {
          setReason(event.target.value);
          setShort(false);
        }}
        readOnly={saving}
        aria-invalid={short || undefined}
        aria-describedby={`${id}-help`}
        className="mt-2 min-h-16"
      />
      <p id={`${id}-help`} role={short || failed ? "alert" : undefined} className={cn("mt-1.5 text-xs text-pretty", short || failed ? "text-destructive" : "text-muted-foreground")}>
        {short ? "Write a few words more, so others understand it later." : failed ? "That did not work. Try again." : "Your name and the reason stay with the release."}
      </p>
      <div className="mt-3 flex gap-2">
        <Button type="submit" size="sm" loading={saving} className="pointer-coarse:h-10">
          Skip it
        </Button>
        <Button size="sm" variant="ghost" disabled={saving} onClick={onCancel} className="pointer-coarse:h-10">
          Cancel
        </Button>
      </div>
    </form>
  );
}

function Fold({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div inert={!open} className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0")}>
      <div className={cn("min-h-0 min-w-0", !open && "overflow-hidden")}>{children}</div>
    </div>
  );
}
