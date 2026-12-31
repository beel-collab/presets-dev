"use client";

import { type RefObject, useEffect, useEffectEvent, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { type Call, type CallPoint, colorOf, type Turn, turnAt, writeTime } from "@/components/presets/call-summary-parts";
import { SearchField } from "@/components/presets/search-field";
import { cn } from "@/lib/utils";

export interface TranscriptHandle {
  /** Brings a turn to the middle. With focus, the keyboard goes there too. */
  show: (turn: string, focus?: boolean) => void;
}

export interface CallTranscriptProps {
  call: Call;
  points: CallPoint[];
  chosen?: CallPoint;
  time: number;
  playing: boolean;
  onGo: (time: number) => void;
  handle: RefObject<TranscriptHandle | null>;
  className?: string;
}

const names = { decision: "Decision", task: "Task", question: "Open" } as const;
const looks = { decision: "green", task: "blue", question: "yellow" } as const;

export function CallTranscript({ call: { turns, people }, points, chosen, time, playing, onGo, handle, className }: CallTranscriptProps) {
  const [words, setWords] = useState("");
  /** People scrolled away by themselves, so the text stays where they are. */
  const [away, setAway] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const current = turnAt(turns, time);
  const search = words.trim().toLowerCase();
  const found = search ? turns.filter(({ text, speaker }) => `${people.find(({ id }) => id === speaker)?.name} ${text}`.toLowerCase().includes(search)) : turns;

  function scrollTo(id: string) {
    const [view, turn] = [box.current, box.current?.querySelector<HTMLElement>(`[data-turn="${CSS.escape(id)}"]`)];
    if (!view || !turn) return;
    const [frame, place] = [view.getBoundingClientRect(), turn.getBoundingClientRect()];
    // A little above the middle, so people see what comes next.
    view.scrollTo({ top: view.scrollTop + place.top - frame.top - Math.max(frame.height * 0.4 - place.height / 2, 16), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    return turn;
  }

  useImperativeHandle(handle, () => ({
    show(id, focus) {
      setAway(false);
      const turn = scrollTo(id);
      if (focus) turn?.querySelector("button")?.focus({ preventScroll: true });
    },
  }));

  /** Starts at the moment that was asked for, without moving there. */
  const start = useEffectEvent(() => {
    const turn = time > 0 && current && box.current?.querySelector<HTMLElement>(`[data-turn="${CSS.escape(current.id)}"]`);
    if (box.current && turn) box.current.scrollTop = turn.offsetTop - box.current.clientHeight * 0.4 + turn.offsetHeight / 2;
  });
  useLayoutEffect(() => {
    start();
  }, []);

  const follow = useEffectEvent(() => {
    if (playing && current && !away && !search) scrollTo(current.id);
  });
  useEffect(() => {
    follow();
  }, [current?.id, playing]);

  return (
    <section aria-label="Transcript" className={cn("relative flex min-h-0 flex-col", className)}>
      <div className="flex items-center gap-4 pb-3">
        <h3 className="text-base font-semibold @max-3xl:hidden">Transcript</h3>
        <SearchField aria-label="Find in the call" placeholder="Find in the call" value={words} onValueChange={setWords} className="@3xl:ml-auto @3xl:w-52" />
      </div>
      <p role="status" className="sr-only">
        {search && `${found.length} ${found.length === 1 ? "place" : "places"} found`}
      </p>
      <div
        ref={box}
        role="region"
        aria-label="What was said"
        tabIndex={0}
        onWheel={() => setAway(true)}
        onTouchMove={() => setAway(true)}
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-2 outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2"
      >
        {turns.length === 0 && <p className="p-5 text-center text-muted-foreground">Nobody said anything in this call.</p>}
        {search && found.length === 0 && <p className="p-5 text-center text-muted-foreground wrap-anywhere">Nobody said “{words.trim()}”.</p>}
        <ol className="pb-4">
          {found.map((turn) => {
            const person = people.find(({ id }) => id === turn.speaker);
            const mine = points.filter((point) => point.turn === turn.id);
            const isCurrent = turn.id === current?.id;
            return (
              <li
                key={turn.id}
                data-turn={turn.id}
                aria-current={isCurrent || undefined}
                className={cn("relative flex gap-3 rounded-lg px-2.5 py-2.5 transition-colors duration-200 motion-reduce:transition-none", isCurrent ? "bg-muted" : "has-[button:hover]:bg-muted/50")}
              >
                <Avatar size="sm" name={person?.name ?? "Unknown"} src={person?.src} aria-hidden="true" className={cn("mt-0.5", colorOf(people, turn.speaker).avatar)} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 leading-5">
                    <span className="font-semibold">{person?.name ?? "Unknown"}</span>
                    {/* The whole turn can be pressed. */}
                    <button
                      type="button"
                      aria-label={`Go to ${writeTime(turn.from)}, ${person?.name ?? "Unknown"}`}
                      onClick={() => {
                        setAway(false);
                        onGo(turn.from);
                      }}
                      className="cursor-pointer rounded-sm text-sm text-muted-foreground tabular-nums outline-none after:absolute after:inset-0 after:rounded-lg after:-outline-offset-2 after:outline-ring focus-visible:after:outline-2"
                    >
                      {writeTime(turn.from)}
                    </button>
                    {[...new Set(mine.map(({ kind }) => kind))].map((kind) => (
                      <Badge key={kind} variant={looks[kind]}>
                        {names[kind]}
                      </Badge>
                    ))}
                  </div>
                  <p className="mt-0.5 leading-6 text-pretty wrap-anywhere">
                    <Words turn={turn} quote={chosen?.turn === turn.id ? chosen.quote : undefined} search={search} />
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
        {/* The text goes on below, so it fades out and is not cut. */}
        <span aria-hidden="true" className="pointer-events-none sticky -bottom-2 -mx-2 -mt-10 -mb-2 block h-10 shrink-0 bg-linear-to-t from-card" />
      </div>
      {away && playing && current && !search && (
        <Button size="sm" className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full shadow-lg motion-safe:starting:translate-y-2 motion-safe:starting:opacity-0 pointer-coarse:h-11" onClick={() => handle.current?.show(current.id, true)}>
          Back to {writeTime(time)}
        </Button>
      )}
    </section>
  );
}

/** Lights up the words that prove a point, or the words people look for. */
function Words({ turn: { text }, quote, search }: { turn: Turn; quote?: string; search: string }) {
  const part = search || quote;
  const at = part ? text.toLowerCase().indexOf(part.toLowerCase()) : -1;
  if (!part || at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-xs bg-yellow-soft box-decoration-clone text-yellow-ink transition-colors duration-300 motion-reduce:transition-none starting:bg-transparent">{text.slice(at, at + part.length)}</mark>
      {text.slice(at + part.length)}
    </>
  );
}
