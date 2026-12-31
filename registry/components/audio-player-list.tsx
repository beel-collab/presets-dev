"use client";

import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from "react";
import { AudioPlayerSeek, JumpButton, PlayMark } from "@/components/presets/audio-player-parts";
import { usePeaks, useSound, writeTime } from "@/components/presets/audio-player-sound";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

export interface Track {
  id: string;
  title: string;
  /** Who speaks or plays, or what it belongs to. */
  description?: string;
  /** The address of the file, or the sound itself. */
  src: string | Blob;
  /** A square picture, usually an img. */
  cover?: ReactNode;
  /** The length. The list shows it before anybody presses play. */
  seconds?: number;
  /** How loud it is from start to end, from 0 to 1. Without it the player reads the file. */
  peaks?: number[];
}

export interface AudioPlayerListProps extends Omit<ComponentProps<"section">, "children" | "title" | "onChange"> {
  /** In the order they play. */
  tracks: Track[];
  /** The name of the whole list, such as an album or a show. */
  title: string;
  /** The id of the track in the player, when you keep it yourself. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  speeds?: number[];
  /** Adds buttons that jump this many seconds. For talks and episodes. */
  skipSeconds?: number;
}

const css = `
@keyframes audio-level { from { transform: scaleY(0.3); } to { transform: scaleY(1); } }
[data-slot=audio-level] > i { animation: audio-level 420ms ease-in-out infinite alternate; }
[data-slot=audio-level] > i:nth-child(2) { animation-duration: 310ms; animation-delay: -120ms; }
[data-slot=audio-level] > i:nth-child(3) { animation-duration: 540ms; animation-delay: -260ms; }
[data-slot=audio-level]:not([data-on]) > i { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { [data-slot=audio-level] > i { animation: none; } }
`;

/** A whole player: one track with its picture and wave, and the list it comes from. */
export function AudioPlayerList({ tracks, title, value, defaultValue, onValueChange, speeds = [1, 1.25, 1.5, 2], skipSeconds, className, ...props }: AudioPlayerListProps) {
  const [inner, setInner] = useState(defaultValue);
  const [told, setTold] = useState("");
  const index = Math.max(tracks.findIndex(({ id }) => id === (value ?? inner)), 0);
  const track = tracks[index] as Track | undefined;
  const wave = useRef<HTMLDivElement>(null);
  const mustPlay = useRef(false);
  const peaks = usePeaks(track?.src, track?.peaks);
  const sound = useSound(track?.src, {
    seconds: track?.seconds,
    onEnded: () => {
      if (index === tracks.length - 1) return;
      go(index + 1, true);
      setTold(`Now playing ${tracks[index + 1].title}`);
    },
    onFrame: (part) => wave.current?.style.setProperty("--played", String(part)),
  });
  const { audio, time, seconds, playing, waiting, failed, speed, play } = sound;

  function go(to: number, thenPlay = playing) {
    mustPlay.current = thenPlay;
    setInner(tracks[to].id);
    onValueChange?.(tracks[to].id);
  }

  // The hook has put the new file into the audio element by now.
  useEffect(() => {
    wave.current?.style.setProperty("--played", "0");
    if (mustPlay.current) play();
    mustPlay.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the track is another one
  }, [track?.src]);

  if (!track) return null;
  const startsAgain = time > 3 || !index;

  return (
    <section aria-label={title} data-slot="audio-player-list" data-playing={playing || undefined} className={cn("@container w-full overflow-clip rounded-xl bg-card text-sm text-card-foreground shadow-(--shadow-box)", className)} {...props}>
      <style href="audio-player-list" precedence="default">
        {css}
      </style>
      <audio ref={audio} preload="metadata" />
      <div className="grid gap-5 p-4 @xl:grid-cols-[auto_minmax(0,1fr)] @xl:gap-6">
        {track.cover && (
          <div key={track.id} className="aspect-[1.6] w-full overflow-hidden rounded-lg bg-muted transition-opacity duration-300 @xl:aspect-square @xl:w-56 motion-safe:starting:opacity-0 [&>img]:size-full [&>img]:object-cover">
            {track.cover}
          </div>
        )}
        <div className={cn("flex min-w-0 flex-col", !track.cover && "@xl:col-span-2")}>
          <p className="truncate text-muted-foreground">{title}</p>
          <h3 className="mt-1 line-clamp-2 text-xl leading-snug font-semibold tracking-tight text-balance">{track.title}</h3>
          {track.description && <p className="truncate text-muted-foreground">{track.description}</p>}
          <AudioPlayerSeek ref={wave} sound={sound} title={track.title} peaks={peaks} className="mt-4 h-14 @xl:mt-auto" />
          <p className="mt-1.5 flex justify-between text-xs text-muted-foreground tabular-nums">
            <span>{writeTime(time)}</span>
            <span className="sr-only"> of </span>
            <span>{writeTime(seconds)}</span>
          </p>
          <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            {speeds.length > 1 && (
              <Button variant="secondary" size="sm" aria-label={`Speed: ${speed} times`} onClick={() => sound.changeSpeed(speeds[(speeds.indexOf(speed) + 1) % speeds.length])} className="min-w-12 justify-self-start px-2 tabular-nums">
                {speed}×
              </Button>
            )}
            <div className="col-start-2 flex items-center gap-1">
              {/* Like on every player: first back to the start, then to the one before. */}
              <StepButton isBack aria-label={startsAgain ? "Back to the start" : "Track before"} onClick={() => (startsAgain ? sound.seek(0) : go(index - 1))} />
              <Button size="icon" aria-label={playing ? "Pause" : "Play"} onClick={sound.toggle} disabled={failed} className="mx-1 size-12 rounded-full [&_svg]:size-5!">
                <PlayMark playing={playing} waiting={waiting} />
              </Button>
              <StepButton aria-label="Next track" disabled={index === tracks.length - 1} onClick={() => go(index + 1)} />
            </div>
            {skipSeconds && (
              <div className="flex justify-self-end">
                <JumpButton by={-skipSeconds} sound={sound} className="h-8" />
                <JumpButton by={skipSeconds} sound={sound} className="h-8 max-@sm:hidden" />
              </div>
            )}
          </div>
        </div>
      </div>
      <ol className="max-h-80 overflow-y-auto border-t p-2">
        {tracks.map((one, at) => {
          const isHere = at === index;
          return (
            <li key={one.id}>
              <button
                type="button"
                aria-current={isHere || undefined}
                onClick={() => {
                  if (isHere) return sound.toggle();
                  setTold("");
                  go(at, true);
                }}
                className={cn(
                  "group/row flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-start outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none",
                  isHere && "bg-muted",
                )}
              >
                <span aria-hidden="true" className="relative grid w-6 shrink-0 place-items-center text-muted-foreground tabular-nums">
                  {isHere ? (
                    <span data-slot="audio-level" data-on={playing || undefined} className="flex h-3.5 items-end gap-0.5 text-foreground">
                      {["h-2", "h-3.5", "h-2.5"].map((height) => (
                        <i key={height} className={cn("w-[3px] origin-bottom rounded-full bg-current", height)} />
                      ))}
                    </span>
                  ) : (
                    at + 1
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block truncate", isHere ? "font-semibold" : "font-medium")}>{one.title}</span>
                  {one.description && <span className="block truncate text-muted-foreground">{one.description}</span>}
                </span>
                {one.seconds !== undefined && <span className="shrink-0 text-muted-foreground tabular-nums">{writeTime(one.seconds)}</span>}
              </button>
            </li>
          );
        })}
      </ol>
      <p role="status" className="sr-only">
        {told}
      </p>
    </section>
  );
}

function StepButton({ isBack = false, ...props }: { isBack?: boolean; disabled?: boolean; "aria-label": string; onClick: () => void }) {
  return (
    // The last press can turn it off. The focus stays on it then.
    <Button variant="ghost" size="icon" focusableWhenDisabled className="rounded-full pointer-coarse:size-11 [&_svg]:size-5!" {...props}>
      <svg viewBox="0 0 24 24" className={cn(isBack && "-scale-x-100")} fill="currentColor" aria-hidden="true">
        <path d="M5 6.3v11.4a1 1 0 0 0 1.5.8l9-5.7a1 1 0 0 0 0-1.6l-9-5.7a1 1 0 0 0-1.5.8Z" />
        <rect x="17" y="5" width="2.5" height="14" rx="1.25" />
      </svg>
    </Button>
  );
}
