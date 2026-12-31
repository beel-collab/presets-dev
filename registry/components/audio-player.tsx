"use client";

import { type ComponentProps, type ReactNode, useRef } from "react";
import { AudioPlayerSeek, JumpButton, PlayMark } from "@/components/presets/audio-player-parts";
import { usePeaks, useSound, writeTime } from "@/components/presets/audio-player-sound";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

/** Buttons stay small, and a finger can press a little beside them. */
const finger = "relative pointer-coarse:before:absolute pointer-coarse:before:-inset-2";

export interface AudioPlayerProps extends Omit<ComponentProps<"div">, "children" | "title"> {
  /** The address of the file, or the sound itself, such as a new recording. */
  src?: string | Blob;
  /** What people hear. Also the name for screen readers. */
  title: string;
  /** A second line, such as who speaks or sings. */
  description?: ReactNode;
  /** A picture on the left, usually an img. */
  cover?: ReactNode;
  /** "note" is one line for a message, in the color of the text around it. */
  variant?: "card" | "note";
  /** How loud it is from start to end, from 0 to 1. Without it the player reads the file. */
  peaks?: number[];
  /** The length, when you know it. It shows before the file is there. */
  seconds?: number;
  /** Where it starts, such as the place where people stopped last time. */
  startSeconds?: number;
  /** The button goes through these. One speed hides it. */
  speeds?: number[];
  /** Adds buttons that jump this many seconds back and forward. For long recordings. */
  skipSeconds?: number;
  /** Called when it was played to the end. */
  onEnded?: () => void;
}

/** Plays one sound. The wave is the bar people drag. */
export function AudioPlayer({
  src,
  title,
  description,
  cover,
  variant = "card",
  peaks: ownPeaks,
  seconds: ownSeconds,
  startSeconds = 0,
  speeds = [1, 1.5, 2],
  skipSeconds,
  onEnded,
  className,
  ...props
}: AudioPlayerProps) {
  const wave = useRef<HTMLDivElement>(null);
  const peaks = usePeaks(src, ownPeaks);
  const sound = useSound(src, {
    seconds: ownSeconds,
    start: startSeconds,
    onEnded,
    onFrame: (part) => wave.current?.style.setProperty("--played", String(part)),
  });
  const { audio, time, seconds, playing, waiting, failed, speed } = sound;
  const isNote = variant === "note";

  const play = (
    <Button
      size="icon"
      variant={isNote ? "ghost" : "default"}
      aria-label={`${playing ? "Pause" : "Play"} ${title}`}
      disabled={!src}
      onClick={sound.toggle}
      className={cn("rounded-full", isNote ? "size-8 bg-current/12 hover:not-data-disabled:bg-current/20 hover:not-data-disabled:text-current pointer-coarse:size-11" : "size-12 [&_svg]:size-5!")}
    >
      <PlayMark playing={playing} waiting={waiting} />
    </Button>
  );

  const start = ownSeconds ? startSeconds / ownSeconds : 0;
  const bar = <AudioPlayerSeek ref={wave} sound={sound} title={title} peaks={peaks} start={start} className={cn("flex-1", isNote ? "h-9" : "h-14")} />;

  const speedButton = speeds.length > 1 && !failed && (
    <Button
      variant={isNote ? "ghost" : "secondary"}
      size="sm"
      aria-label={`Speed: ${speed} times`}
      onClick={() => sound.changeSpeed(speeds[(speeds.indexOf(speed) + 1) % speeds.length])}
      className={cn("h-7 min-w-10 px-2 tabular-nums", finger, isNote && "-mx-1 bg-current/12 hover:not-data-disabled:bg-current/20 hover:not-data-disabled:text-current")}
    >
      {speed}×
    </Button>
  );
  const times = isNote ? (
    <span className="min-w-8 text-end text-xs tabular-nums">{writeTime(playing || time > 0 ? time : seconds)}</span>
  ) : (
    <p className="flex-1 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
      <span className="text-foreground">{writeTime(time)}</span>
      <span aria-hidden="true"> / </span>
      <span className="sr-only"> of </span>
      {writeTime(seconds)}
    </p>
  );
  const jump = (by: number) => <JumpButton by={by} sound={sound} className={finger} />;

  return (
    <div
      role="group"
      aria-label={title}
      data-slot="audio-player"
      data-playing={playing || undefined}
      className={cn(isNote ? "flex w-80 max-w-full items-center gap-2.5 rounded-full bg-muted p-1.5 pe-3 text-sm" : "@container w-full rounded-2xl border border-transparent bg-card shadow-(--shadow-box) p-4 text-sm text-card-foreground", className)}
      {...props}
    >
      <audio ref={audio} preload="metadata" />
      {isNote ? (
        <>
          {play}
          {bar}
          {times}
          {speedButton}
        </>
      ) : (
        <div className={cn("grid items-center gap-x-4 gap-y-3", cover && "grid-cols-[auto_minmax(0,1fr)] @md:gap-x-5")}>
          {cover && <div className="size-14 overflow-hidden rounded-lg bg-muted @md:row-span-2 @md:size-36 [&>img]:size-full [&>img]:object-cover">{cover}</div>}
          <div className={cn("min-w-0", cover && "@md:self-start")}>
            <p className="line-clamp-2 text-base leading-snug font-semibold text-balance wrap-anywhere">{title}</p>
            {description && <p className="truncate text-muted-foreground">{description}</p>}
          </div>
          <div className={cn("min-w-0", cover && "col-span-2 @md:col-span-1 @md:self-end")}>
            <div className="flex items-center gap-4">
              {play}
              {bar}
            </div>
            <div className="mt-1 flex items-center gap-1 @xs:ps-16">
              {times}
              {skipSeconds && (
                <>
                  {jump(-skipSeconds)}
                  {jump(skipSeconds)}
                </>
              )}
              {speedButton}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
