"use client";

import { type ComponentProps, type ReactNode, useEffect, useId, useState } from "react";
import { Button } from "@/components/presets/button";
import { VoiceShape } from "@/components/presets/voice-mode-shape";
import { cn } from "@/lib/utils";

export type VoiceState = "connecting" | "listening" | "thinking" | "speaking" | "failed";

export interface VoiceTurn {
  id: string;
  from: "person" | "ai";
  /** What was said. Of the person, what was understood so far. */
  text: string;
  /** How many letters were spoken already. The rest of the words are quieter. Leave it out when all of it was. */
  spoken?: number;
  /** The person started to talk. Only the words that were spoken stay. */
  interrupted?: boolean;
}

export interface VoiceModeProps extends Omit<ComponentProps<"div">, "children"> {
  state: VoiceState;
  /** How loud it is right now, from 0 to 1: your microphone while it listens, the voice of the AI while it speaks. */
  level: () => number;
  /** Everything that was said, oldest first. */
  turns: VoiceTurn[];
  muted: boolean;
  onMutedChange: (muted: boolean) => void;
  /** Stops the voice and listens again. */
  onInterrupt: () => void;
  /** Ends the talk. Let go of the microphone here. */
  onEnd: () => void;
  /** Connects again after it failed. */
  onRetry?: () => void;
  /** What went wrong, and what people can do. */
  error?: ReactNode;
  /** Shows the words at the start. */
  defaultCaptions?: boolean;
}

/** A talk with an AI. You bring the microphone, the voice and the words, and it shows what is going on. */
export function VoiceMode({
  state,
  level,
  turns,
  muted,
  onMutedChange,
  onInterrupt,
  onEnd,
  onRetry,
  error = "The connection was lost. Check your internet and try again.",
  defaultCaptions = true,
  className,
  ...props
}: VoiceModeProps) {
  const captionsId = useId();
  const [captions, setCaptions] = useState(defaultCaptions);
  const deaf = muted && state === "listening";
  const unheard = useTalking(deaf, level);

  const words = {
    connecting: "Connecting",
    listening: muted ? (unheard ? "You are muted, so nobody hears you" : "You are muted") : "Listening",
    thinking: "Thinking",
    speaking: "Speaking",
    failed: "Not connected",
  }[state];
  return (
    <div
      data-slot="voice-mode"
      data-state={state}
      role="group"
      aria-label="Voice"
      className={cn("flex w-full flex-col items-center rounded-3xl border border-transparent bg-card shadow-(--shadow-box) px-4 py-6 text-card-foreground", className)}
      {...props}
    >
      <div className="flex flex-1 flex-col items-center justify-center">
        <VoiceShape
          mode={state === "failed" || deaf ? "quiet" : state === "connecting" ? "thinking" : state}
          level={level}
          className={cn("transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", !captions && "w-72 max-w-full")}
        />
        <p role="status" className={cn("mt-2 rounded-full px-3 py-1 text-center text-sm font-medium transition-colors motion-reduce:transition-none", deaf ? "bg-orange-soft text-orange-ink" : "text-muted-foreground")}>
          {words}
        </p>
      </div>
      <div id={captionsId} hidden={!captions && state !== "failed"} className="mt-3 w-full max-w-lg">
        {state === "failed" ? (
          <div role="alert" className="flex h-36 flex-col items-center gap-3 pt-2 text-center text-pretty">
            <p>{error}</p>
            {onRetry && <Button onClick={onRetry}>Connect again</Button>}
          </div>
        ) : (
          // Turned around, so the newest words stay in view without any scrolling by code.
          <div
            role="log"
            aria-live="off"
            aria-label="Captions"
            tabIndex={0}
            className="flex h-36 flex-col-reverse gap-3 overflow-y-auto overscroll-contain rounded-lg mask-[linear-gradient(transparent,black_1.5rem)] pt-4 text-center text-lg leading-snug text-balance outline-ring *:first:mb-auto [scrollbar-width:none] focus-visible:outline-2"
          >
            {[...turns].reverse().map((turn) => (
              <Caption key={turn.id} turn={turn} />
            ))}
          </div>
        )}
      </div>
      <div className="mt-6 grid w-full max-w-96 grid-cols-4 justify-items-center">
        {/* The words say if they are on. A strong color would outshine the buttons that matter more in a talk. */}
        <Control label={captions ? "Captions on" : "Captions off"}>
          <Button size="icon" variant="secondary" aria-label="Captions" aria-pressed={captions} aria-controls={captionsId} className="size-13 rounded-full aria-pressed:bg-chosen aria-pressed:text-chosen-ink" onClick={() => setCaptions(!captions)}>
            <Icon path={captions ? "M3 5h18v14H3zM7 11h3m3 0h4M7 15h6m3 0h1" : "M21 17V5H9M5 5H3v14h14M7 11h3m-3 4h6M3 3l18 18"} className="size-5.5" />
          </Button>
        </Control>
        <Control label={muted ? "Unmute" : "Mute"}>
          <Button
            size="icon"
            variant="secondary"
            aria-label="Mute"
            aria-pressed={muted}
            disabled={state === "failed"}
            className={cn("size-13 rounded-full", muted && "bg-orange-soft text-orange-ink hover:not-data-disabled:bg-orange-soft")}
            onClick={() => onMutedChange(!muted)}
          >
            <Icon
              path={
                muted
                  ? "M9 9v2a3 3 0 0 0 4.5 2.6M15 11V6a3 3 0 0 0-5.7-1.3M5 11a7 7 0 0 0 11 5.7M19 11a7 7 0 0 1-.6 2.8M12 18v3M4 3l16 18"
                  : "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3"
              }
              className="size-5.5"
            />
          </Button>
        </Control>
        <Control label="Interrupt">
          <Button size="icon" variant="secondary" aria-label="Interrupt" disabled={state !== "speaking"} focusableWhenDisabled className="size-13 rounded-full" onClick={onInterrupt}>
            <Icon path="M8 11V5.5a1.5 1.5 0 0 1 3 0V10m0-5.5v-1a1.5 1.5 0 0 1 3 0V10m0-5a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7c-3 0-4.5-1.5-6-4l-1.7-3a1.5 1.5 0 0 1 2.6-1.5L8 14v-3" className="size-5.5" />
          </Button>
        </Control>
        <Control label="End">
          <Button size="icon" variant="destructive" aria-label="End" className="size-13 rounded-full" onClick={onEnd}>
            <Icon path="M17 7 7 17M7 7l10 10" className="size-5.5" />
          </Button>
        </Control>
      </div>
    </div>
  );
}

function Caption({ turn: { from, text, spoken = text.length, interrupted } }: { turn: VoiceTurn }) {
  const rest = interrupted ? "" : text.slice(spoken);
  return (
    <p className={cn("wrap-anywhere transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0", from === "person" && "text-muted-foreground")}>
      <span className={cn(from === "person" ? "mb-1 block text-sm font-medium" : "sr-only")}>{from === "person" ? "You" : "AI: "}</span>
      {interrupted ? `${text.slice(0, spoken).trimEnd()} …` : text.slice(0, spoken)}
      {rest && <span className="text-muted-foreground">{rest}</span>}
    </p>
  );
}

function Control({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex w-13 flex-col items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground">
      {children}
      <span aria-hidden="true">{label}</span>
    </div>
  );
}

/** Notices someone who talks while the microphone is off, as people do in every call. */
function useTalking(on: boolean, level: () => number) {
  const [talking, setTalking] = useState(false);
  useEffect(() => {
    if (!on) return;
    let loud = 0;
    const timer = setInterval(() => {
      loud = level() > 0.35 ? loud + 1 : 0;
      if (loud === 4) setTalking(true);
    }, 100);
    return () => {
      clearInterval(timer);
      setTalking(false);
    };
  }, [on, level]);
  return on && talking;
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
