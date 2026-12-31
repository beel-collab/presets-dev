"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { type Call, type CallPoint, colorOf, turnAt, writeTime } from "@/components/presets/call-summary-parts";
import { getShares, writeShare } from "@/components/presets/chart-math";
import { cn } from "@/lib/utils";

const speeds = [1, 1.5, 2];
const step = 250;

function playAt(sound: HTMLAudioElement, speed: number) {
  sound.playbackRate = speed;
  return sound.play();
}

/** Moves through the call: with the recording, or without sound when there is none. */
export function usePlayer(recording: string | undefined, seconds: number, start = 0) {
  const audio = useRef<HTMLAudioElement>(null);
  const position = useRef(start);
  const [time, setTime] = useState(start);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [broken, setBroken] = useState<string>();
  const hasSound = recording !== undefined && broken !== recording;

  useEffect(() => {
    if (recording === undefined) return;
    const sound = new Audio(recording);
    sound.currentTime = position.current;
    sound.onerror = () => setBroken(recording);
    audio.current = sound;
    return () => {
      sound.onerror = null;
      sound.pause();
      sound.removeAttribute("src");
      audio.current = null;
    };
  }, [recording]);

  function go(to: number) {
    position.current = Math.min(Math.max(to, 0), seconds);
    if (audio.current) audio.current.currentTime = position.current;
    setTime(position.current);
  }

  useEffect(() => {
    if (!playing) return;
    const sound = hasSound ? audio.current : null;
    let last = performance.now();
    if (sound) {
      // The browser can refuse to play. A recording that cannot be opened is found by onerror.
      playAt(sound, speed).catch(() => setPlaying(false));
    }
    const timer = setInterval(() => {
      const now = performance.now();
      position.current = Math.min(sound ? sound.currentTime : position.current + ((now - last) / 1000) * speed, seconds);
      last = now;
      setTime(position.current);
      if (position.current >= seconds || sound?.ended) setPlaying(false);
    }, step);
    return () => {
      clearInterval(timer);
      sound?.pause();
    };
  }, [playing, speed, hasSound, recording, seconds]);

  return {
    time,
    playing,
    speed,
    hasSound,
    isBroken: recording !== undefined && !hasSound,
    go,
    toggle() {
      if (!playing && position.current >= seconds) go(0);
      setPlaying(!playing);
    },
    nextSpeed: () => setSpeed(speeds[(speeds.indexOf(speed) + 1) % speeds.length]),
  };
}

export type Player = ReturnType<typeof usePlayer>;

const kinds: Record<CallPoint["kind"], string> = { decision: "rounded-full bg-success", task: "rounded-[3px] bg-info", question: "rotate-45 rounded-[2px] bg-warning" };

/** The small shape of a decision, a task or a question. The same one stands in the bar and in the list. */
export function PointMark({ kind, className }: { kind: CallPoint["kind"]; className?: string }) {
  return <span aria-hidden="true" className={cn("block size-2.5 shrink-0", kinds[kind], className)} />;
}

export interface CallBarProps {
  call: Call;
  points: CallPoint[];
  /** The point people chose. */
  chosen?: string;
  player: Player;
  locale: string;
  className?: string;
}

/** Who spoke when, and the place in the call. */
export function CallBar({ call: { people, turns, seconds }, points, chosen, player, locale, className }: CallBarProps) {
  const { time, playing, speed, hasSound, isBroken } = player;
  const spoken = people.map(({ id }) => turns.reduce((sum, turn) => sum + (turn.speaker === id ? turn.to - turn.from : 0), 0));
  const shares = getShares(spoken);
  const current = turnAt(turns, time);
  const name = people.find(({ id }) => id === current?.speaker)?.name ?? "";
  const place = (at: number) => `${seconds > 0 ? (at / seconds) * 100 : 0}%`;

  return (
    <div className={cn("rounded-xl bg-muted p-3 @md:p-4", className)}>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3">
        <ul className="grid gap-1 text-sm leading-5">
          {/* The row of the marks. */}
          <li aria-hidden="true" className="h-4" />
          {people.map((person, index) => (
            <li key={person.id} className="flex h-5 items-center gap-2">
              <span title={person.name} className="max-w-14 truncate font-medium @lg:max-w-32">
                <span className="@lg:hidden">{person.name.split(" ")[0]}</span>
                <span className="@max-lg:hidden">{person.name}</span>
              </span>
              <span className="ml-auto text-muted-foreground tabular-nums">
                <span className="sr-only">spoke </span>
                {writeShare(shares[index], spoken[index], locale)}
              </span>
            </li>
          ))}
        </ul>
        <div className="group relative">
          <div aria-hidden="true" className="grid gap-1">
            <div className="relative h-4">
              {points.map(({ id, kind, turn }) => {
                const at = turns.find((one) => one.id === turn)?.from;
                return (
                  at !== undefined && (
                    <span key={id} className="absolute top-2 -translate-1/2 transition-[scale] duration-200 motion-reduce:transition-none" style={{ left: place(at), scale: chosen === id ? 1.5 : 1, zIndex: chosen === id ? 1 : 0 }}>
                      <PointMark kind={kind} className="@max-lg:size-1.75 @lg:ring-2 @lg:ring-muted" />
                    </span>
                  )
                );
              })}
            </div>
            {people.map(({ id }) => (
              <div key={id} className="relative h-5 rounded-xs bg-background/60">
                {turns
                  .filter(({ speaker }) => speaker === id)
                  .map((turn) => (
                    <span
                      key={turn.id}
                      className={cn("absolute inset-y-0.5 min-w-px rounded-[3px] transition-opacity duration-200 motion-reduce:transition-none", colorOf(people, id).bar, turn.id !== current?.id && "opacity-75")}
                      style={{ left: place(turn.from), width: place(turn.to - turn.from) }}
                    />
                  ))}
              </div>
            ))}
            {/* The line moves in small steps, and glides from one to the next. */}
            <div
              className={cn("pointer-events-none absolute inset-y-0", playing && "transition-[left] ease-linear motion-reduce:transition-none")}
              style={{ left: place(time), transitionDuration: `${step}ms` }}
            >
              <span className="absolute inset-y-0 -left-px w-0.5 rounded-full bg-foreground" />
              <span className="absolute top-1 -left-1 size-2 rounded-full bg-foreground" />
            </div>
          </div>
          {/* A real slider on top, so a finger, a mouse and the keyboard can all move the line. */}
          <input
            type="range"
            min={0}
            max={seconds}
            step={1}
            value={Math.round(time)}
            aria-label="Place in the call"
            aria-valuetext={`${writeTime(time)}, ${name}`}
            onChange={(event) => player.go(Number(event.target.value))}
            onKeyDown={(event) => {
              // One second is too small a step for a long call.
              const steps: Record<string, number> = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageUp: 30, PageDown: -30 };
              if (!(event.key in steps)) return;
              event.preventDefault();
              player.go(time + steps[event.key]);
            }}
            className="absolute -inset-1 m-0 h-[calc(100%+0.5rem)] w-[calc(100%+0.5rem)] cursor-pointer touch-pan-y appearance-none rounded-md bg-transparent px-1 outline-ring focus-visible:outline-2 [&::-moz-range-thumb]:h-full [&::-moz-range-thumb]:w-px [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent [&::-webkit-slider-thumb]:h-24 [&::-webkit-slider-thumb]:w-px [&::-webkit-slider-thumb]:appearance-none"
          />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <Button size="icon" className="rounded-full pointer-coarse:size-11" aria-label={playing ? "Pause" : hasSound ? "Play" : "Play without sound"} onClick={player.toggle}>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5.2v13.6a1 1 0 0 0 1.5.9l11-6.8a1 1 0 0 0 0-1.8l-11-6.8a1 1 0 0 0-1.5.9Z" />}
          </svg>
        </Button>
        <p className="tabular-nums">
          {writeTime(time)} <span className="text-muted-foreground">of {writeTime(seconds)}</span>
        </p>
        <Button variant="ghost" size="sm" className="px-2.5 tabular-nums pointer-coarse:h-11 pointer-coarse:min-w-11" aria-label={`Speed: ${speed} times`} onClick={player.nextSpeed}>
          {speed}×
        </Button>
        {!hasSound && (
          <p role={isBroken ? "alert" : undefined} className="flex items-center gap-1.5 text-sm @lg:ml-auto text-pretty text-muted-foreground">
            <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 5 6 9H3v6h3l5 4zM16 9.5l5 5M21 9.5l-5 5" />
            </svg>
            {isBroken ? "The recording could not be opened. It plays the text only." : "No recording. It plays the text only."}
          </p>
        )}
      </div>
    </div>
  );
}
