"use client";

import { useEffect, useState } from "react";
import { BottomSheet, BottomSheetBody, BottomSheetHeader } from "@/components/presets/bottom-sheet";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

// Sample chapters. Replace them with yours, and `time` with the time of your audio element.
const chapters = [
  { title: "Why every change gets a preview", start: 0 },
  { title: "What an agent may do alone", start: 312 },
  { title: "The night the tests lied", start: 745 },
  { title: "Reviews in ten minutes", start: 1180 },
  { title: "What a slow build costs", start: 1642 },
  { title: "Rolling back without fear", start: 1990 },
  { title: "Questions from listeners", start: 2410 },
];
const length = 2880;
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export default function BottomSheetPlayer() {
  const [time, setTime] = useState(804);
  const [playing, setPlaying] = useState(false);
  const now = chapters.findLast(({ start }) => start <= time)!;

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setTime((before) => Math.min(before + 1, length)), 1000);
    return () => clearInterval(timer);
  }, [playing]);

  return (
    <div className="relative h-[34rem] w-full max-w-sm overflow-hidden rounded-3xl border border-transparent bg-card shadow-(--shadow-box)">
      <article className="h-full overflow-y-auto px-5 pt-6 pb-32">
        <p className="text-sm text-muted-foreground">Episode 14</p>
        <h3 className="mt-1 text-2xl leading-8 font-semibold text-balance">How Paige Nash ships 40 times a day</h3>
        <p className="mt-4 leading-7">Two years ago the team shipped every second Thursday, and nobody slept well the night before. Today a change is live nine minutes after its review.</p>
        <p className="mt-4 leading-7">Paige tells us what broke on the way, which work the team now gives to agents, and why a person still reads every change before it goes out.</p>
      </article>

      <BottomSheet aria-label="Player" heights={["header", 0.9]}>
        <BottomSheetHeader className="pb-3">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{now.title}</p>
              <p className="text-sm text-muted-foreground tabular-nums">
                {clock(time)} of {clock(length)}
              </p>
            </div>
            <Button size="icon" className="size-10 pointer-coarse:size-11 rounded-full" aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying(!playing)}>
              <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
                <path d={playing ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5.2v13.6L19 12z"} />
              </svg>
            </Button>
          </div>
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-secondary">
            <div className="h-full origin-left bg-foreground" style={{ transform: `scaleX(${time / length})` }} />
          </div>
        </BottomSheetHeader>
        <BottomSheetBody className="px-2">
          <h4 className="px-3 pt-1 pb-2 font-semibold">Chapters</h4>
          <ol>
            {chapters.map((chapter) => (
              <li key={chapter.start}>
                <button
                  type="button"
                  aria-current={chapter === now || undefined}
                  onClick={() => setTime(chapter.start)}
                  className={cn(
                    "flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 rounded-lg px-3 text-start text-sm outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2",
                    chapter === now ? "bg-accent font-medium" : "text-muted-foreground",
                  )}
                >
                  {chapter.title}
                  <span className="tabular-nums">{clock(chapter.start)}</span>
                </button>
              </li>
            ))}
          </ol>
        </BottomSheetBody>
      </BottomSheet>
    </div>
  );
}
