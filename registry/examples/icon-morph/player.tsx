"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/presets/button";
import { IconMorph } from "@/components/presets/icon-morph";

const length = 754;

export default function IconMorphPlayer() {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [seconds, setSeconds] = useState(192);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setSeconds((now) => (now + 1) % length), 1000);
    return () => clearInterval(timer);
  }, [playing]);

  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-2xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <Button size="icon" className="size-10 pointer-coarse:size-11 rounded-full" aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying(!playing)}>
        <IconMorph icon="play" active={playing} className="size-5" />
      </Button>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3 text-sm">
          <p className="truncate font-medium">Planning call</p>
          <p className="shrink-0 text-xs text-muted-foreground tabular-nums">
            {clock(seconds)} / {clock(length)}
          </p>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
          <div className="h-full origin-left bg-primary" style={{ transform: `scaleX(${seconds / length})` }} />
        </div>
      </div>
      <Button variant="ghost" size="icon" aria-label={muted ? "Turn sound on" : "Turn sound off"} onClick={() => setMuted(!muted)}>
        <IconMorph icon="volume" active={muted} className="size-5" />
      </Button>
    </div>
  );
}

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
