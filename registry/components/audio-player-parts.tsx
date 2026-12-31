"use client";

import { type CSSProperties, type PointerEvent, type RefObject } from "react";
import { type useSound, writeTime } from "@/components/presets/audio-player-sound";
import { AudioPlayerWave } from "@/components/presets/audio-player-wave";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

export type Sound = ReturnType<typeof useSound>;

export interface AudioPlayerSeekProps {
  /** Takes --played, from 0 to 1. Set it in onFrame of useSound. */
  ref: RefObject<HTMLDivElement | null>;
  sound: Sound;
  title: string;
  peaks?: number[];
  /** The part that is already played at first, from 0 to 1. */
  start?: number;
  /** Set the height here. */
  className?: string;
}

/** The wave people drag, or what to do when the sound did not load. */
export function AudioPlayerSeek({ ref, sound, title, peaks, start = 0, className }: AudioPlayerSeekProps) {
  const { time, seconds, failed } = sound;

  function point(event: PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const part = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1);
    const bubble = ref.current?.querySelector<HTMLElement>("[data-bubble]");
    if (!bubble) return;
    ref.current!.style.setProperty("--pointed", String(part));
    bubble.textContent = writeTime(part * seconds);
  }

  if (failed)
    return (
      <p role="alert" className={cn("flex min-w-0 flex-wrap items-center gap-x-2", className, "h-auto min-h-9")}>
        This sound did not load.
        <button type="button" onClick={sound.retry} className="min-h-6 cursor-pointer rounded-(--radius-button) font-medium underline underline-offset-4 outline-ring focus-visible:outline-2">
          Try again
        </button>
      </p>
    );

  return (
    // Time goes from left to right in every language.
    <div ref={ref} dir="ltr" style={{ "--played": start } as CSSProperties} className={cn("group/wave relative min-w-0", className)}>
      <AudioPlayerWave peaks={peaks} className="h-full" />
      {/* A real slider on top, so a finger, a mouse and the keyboard can all move the place. */}
      <input
        type="range"
        min={0}
        max={seconds || 1}
        step="any"
        value={time}
        disabled={!seconds}
        aria-label={`Place in ${title}`}
        aria-valuetext={`${writeTime(time)} of ${writeTime(seconds)}`}
        onChange={(event) => sound.seek(Number(event.target.value))}
        onPointerMove={point}
        onKeyDown={(event) => {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          const steps: Record<string, number> = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -30, PageUp: 30, Home: -seconds, End: seconds };
          if (event.key === " ") sound.toggle();
          else if (event.key in steps) sound.seek(time + steps[event.key]);
          else return;
          event.preventDefault();
        }}
        className="absolute inset-0 m-0 size-full cursor-pointer touch-pan-y appearance-none rounded-xs bg-transparent outline-ring outline-offset-2 focus-visible:outline-2 disabled:cursor-default [&::-moz-range-thumb]:size-px [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent [&::-webkit-slider-thumb]:size-px [&::-webkit-slider-thumb]:appearance-none"
      />
      {seconds > 0 && (
        // Shows which moment a press would go to.
        <span aria-hidden="true" className="@container-size pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-150 group-has-[input:hover]/wave:opacity-100 motion-reduce:transition-none pointer-coarse:hidden">
          <span className="absolute inset-y-0 -left-px w-0.5 rounded-full bg-current" style={{ transform: "translateX(calc(var(--pointed, 0) * 100cqw))" }} />
          <span
            data-bubble=""
            className="absolute bottom-full left-0 mb-1 rounded-sm bg-primary px-2 py-1 text-xs font-medium text-primary-foreground tabular-nums"
            style={{ transform: "translateX(calc(var(--pointed, 0) * 100cqw - 50%))" }}
          />
        </span>
      )}
    </div>
  );
}

/** Play, pause, or a turning ring while the sound is on its way. */
export function PlayMark({ playing, waiting }: { playing: boolean; waiting: boolean }) {
  if (waiting)
    return (
      <svg viewBox="0 0 24 24" className="animate-spin motion-reduce:animate-pulse" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
        <path d="M21 12a9 9 0 1 1-6.2-8.6" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {playing ? (
        <path d="M6.5 5.5A1.5 1.5 0 0 1 8 4h1a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 9 20H8a1.5 1.5 0 0 1-1.5-1.5zM13.5 5.5A1.5 1.5 0 0 1 15 4h1a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 16 20h-1a1.5 1.5 0 0 1-1.5-1.5z" />
      ) : (
        <path d="M8 5.2v13.6a1 1 0 0 0 1.5.9l11-6.8a1 1 0 0 0 0-1.8l-11-6.8a1 1 0 0 0-1.5.9Z" />
      )}
    </svg>
  );
}

/** Goes `by` seconds forward, or back when it is below zero. */
export function JumpButton({ by, sound, className }: { by: number; sound: Sound; className?: string }) {
  return (
    <Button variant="ghost" size="sm" aria-label={`${Math.abs(by)} seconds ${by < 0 ? "back" : "forward"}`} disabled={!sound.seconds || sound.failed} onClick={() => sound.seek(sound.time + by)} className={cn("h-7 gap-1 px-2 text-muted-foreground tabular-nums", className)}>
      <svg viewBox="0 0 24 24" className={cn("size-3.5", by > 0 && "order-1 -scale-x-100")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 4v5h5M4.5 9A8.5 8.5 0 1 1 3.5 13" />
      </svg>
      {Math.abs(by)}
    </Button>
  );
}
