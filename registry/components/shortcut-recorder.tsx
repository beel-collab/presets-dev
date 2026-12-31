"use client";

import { type ComponentProps, useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Kbd } from "@/components/presets/kbd";
import { heldKeys, isEnough, reservedFor, sameKeys, shortcutOf } from "@/components/presets/shortcut-recorder-keys";
import { cn } from "@/lib/utils";

export interface ShortcutRecorderProps extends Omit<ComponentProps<"div">, "children" | "defaultValue"> {
  /** The command, such as "Open search". Screen readers say it. */
  label: string;
  /** The keys, such as "mod+k", or null. "mod" is Command on a Mac and Ctrl elsewhere. */
  value?: string | null;
  defaultValue?: string | null;
  /** Called with the new keys, or with null when people take them away. */
  onValueChange?: (keys: string | null) => void;
  /** The keys of your other commands and their names, such as { "mod+k": "Open search" }. */
  taken?: Record<string, string>;
  /** Lets people take the keys from the other command. Give them to this one, and none to the other. */
  onReplace?: (keys: string, takenFrom: string) => void;
  disabled?: boolean;
}

/** Press it, then press the keys you want. */
export function ShortcutRecorder({ label, value, defaultValue = null, onValueChange, taken = {}, onReplace, disabled, className, ...props }: ShortcutRecorderProps) {
  const [own, setOwn] = useState(defaultValue);
  const [recording, setRecording] = useState(false);
  const [held, setHeld] = useState("");
  /** Keys that people pressed and cannot have, or not yet. */
  const [tried, setTried] = useState<{ keys: string; by?: string; reserved?: string }>();
  const box = useRef<HTMLButtonElement>(null);
  const id = useId();
  const keys = value === undefined ? own : value;

  function change(next: string | null) {
    setOwn(next);
    if (next !== keys) onValueChange?.(next);
    stop();
  }

  function stop() {
    setRecording(false);
    setHeld("");
    setTried(undefined);
  }

  const press = useEffectEvent((event: KeyboardEvent) => {
    const next = shortcutOf(event);
    // Tab moves on as everywhere, and the small button below keeps its own keys.
    if (next === "tab" || next === "shift+tab" || (event.target !== box.current && next !== "esc")) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.repeat) return;
    if (next === "esc") {
      box.current?.focus();
      return stop();
    }
    if (next === "backspace" || next === "delete") return change(null);
    setHeld(heldKeys(event));
    if (next === heldKeys(event)) return setTried(undefined);
    if (keys && sameKeys(next, keys)) return stop();
    const by = Object.entries(taken).find(([other]) => sameKeys(other, next))?.[1];
    const reserved = reservedFor(next);
    if (by || reserved || !isEnough(next)) return setTried({ keys: next, by, reserved });
    change(next);
  });
  const release = useEffectEvent((event: KeyboardEvent) => {
    setHeld(heldKeys(event));
    // Letting go of Space would press the button again.
    if (event.target === box.current) event.preventDefault();
  });

  // Before everything else on the page, so the shortcuts of the app do not run while people record.
  useEffect(() => {
    if (!recording) return;
    window.addEventListener("keydown", press, true);
    window.addEventListener("keyup", release, true);
    return () => {
      window.removeEventListener("keydown", press, true);
      window.removeEventListener("keyup", release, true);
    };
  }, [recording]);

  const shown = recording ? (tried?.keys ?? held) : keys;
  const problem = tried && (tried.reserved ? `The browser uses this to ${tried.reserved}.` : tried.by ? `“${tried.by}” uses this.` : "Hold one of these too:");

  return (
    <div
      data-slot="shortcut-recorder"
      data-recording={recording || undefined}
      className={cn("w-full text-sm", className)}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && recording && stop()}
      {...props}
    >
      <div
        className={cn(
          "flex h-9 items-center rounded-md border border-input bg-background transition-[border-color,box-shadow] motion-reduce:transition-none",
          recording && "border-ring ring-1 ring-ring",
          problem && "border-destructive ring-destructive",
          disabled && "opacity-50",
        )}
      >
        <button
          ref={box}
          type="button"
          disabled={disabled}
          aria-pressed={recording}
          aria-describedby={`${id}-help`}
          onClick={(event) => {
            // Safari does not focus a button that is clicked.
            event.currentTarget.focus();
            if (recording) stop();
            else setRecording(true);
          }}
          className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md px-2.5 text-start outline-ring focus-visible:outline-2 focus-visible:-outline-offset-1 disabled:cursor-not-allowed aria-pressed:outline-0"
        >
          <span className="sr-only">{label}</span>
          {shown ? (
            <span key={recording ? "new" : shown} className="inline-flex transition-[scale,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:scale-90 starting:opacity-0">
              <Kbd keys={shown} live className="gap-1 text-xs [&>span[aria-hidden]]:h-6 [&>span[aria-hidden]]:min-w-6 [&>span[aria-hidden]]:px-1.5" />
            </span>
          ) : (
            <span className="truncate text-muted-foreground">{recording ? "Press the keys" : "Add keys"}</span>
          )}
        </button>
        {recording ? (
          <span className="px-2.5 text-xs whitespace-nowrap text-muted-foreground">
            <Kbd keys="esc" /> to stop
          </span>
        ) : (
          keys &&
          !disabled && (
            <button
              type="button"
              aria-label={`Remove the keys for ${label}`}
              onClick={() => {
                change(null);
                box.current?.focus();
              }}
              className="me-1 grid size-8 cursor-pointer place-items-center rounded-(--radius-button) text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2"
            >
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          )
        )}
      </div>
      <span id={`${id}-help`} hidden>
        Press to choose new keys. Escape stops, Backspace takes them away.
      </span>
      <div role="status" className="text-xs">
        {recording && !problem && <span className="sr-only">Press the keys</span>}
        {problem && (
          <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 pt-1.5 text-destructive">
            {problem}
            {!tried.by && !tried.reserved && (
              <>
                <Kbd keys="mod" /> <Kbd keys="alt" />
              </>
            )}
            {tried.by && onReplace && !tried.reserved && (
              <Button
                variant="link"
                size="sm"
                className="h-6 px-0 text-foreground underline"
                onClick={() => {
                  onReplace(tried.keys, tried.by!);
                  setOwn(tried.keys);
                  stop();
                  box.current?.focus();
                }}
              >
                Use it here instead
              </Button>
            )}
          </p>
        )}
      </div>
    </div>
  );
}
