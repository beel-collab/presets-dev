"use client";

import { useEffect, useRef } from "react";
import type { VoiceSource } from "@/components/presets/voice-microphone";
import { cn } from "@/lib/utils";

export interface VoiceWaveProps {
  voice: VoiceSource;
  /** Called when nothing was heard for four seconds, and when there is sound again. */
  onSilentChange?: (silent: boolean) => void;
  className?: string;
}

const bar = 2;
const step = 5;
const pace = 70;

/** One bar for each moment. New ones come in at the right and the older ones move left. */
export function VoiceWave({ voice, onSilentChange, className }: VoiceWaveProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const tell = useRef(onSilentChange);
  useEffect(() => {
    tell.current = onSilentChange;
  });

  useEffect(() => {
    const element = canvas.current;
    const pen = element?.getContext("2d");
    if (!element || !pen) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const levels: number[] = [];
    let loudest = 0;
    let last = performance.now();
    let heard = last;
    let silent = false;
    let frame = 0;

    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      const level = voice.level();
      loudest = Math.max(loudest, level);
      if (level > 0.12) heard = now;
      if (silent !== now - heard > 4000) {
        silent = !silent;
        tell.current?.(silent);
      }
      // After a pause in another tab this does not fill in what was missed.
      if (now - last > pace * 4) last = now - pace;
      while (now - last >= pace) {
        levels.push(loudest);
        loudest = 0;
        last += pace;
      }

      const { clientWidth: width, clientHeight: height } = element!;
      const scale = devicePixelRatio;
      if (element!.width !== Math.round(width * scale) || element!.height !== Math.round(height * scale)) {
        element!.width = Math.round(width * scale);
        element!.height = Math.round(height * scale);
      }
      pen!.setTransform(scale, 0, 0, scale, 0, 0);
      pen!.clearRect(0, 0, width, height);
      pen!.fillStyle = getComputedStyle(element!).color;
      const part = (now - last) / pace;
      const count = Math.ceil(width / step) + 1;
      if (levels.length > count) levels.splice(0, levels.length - count);

      for (let index = 0; index < count; index++) {
        // Without motion the bars stay in their place and only their height follows the voice.
        const value = still ? level * (0.55 + 0.45 * Math.sin(index * 1.7)) : levels[levels.length - 1 - index];
        const x = width - (index + (still ? 1 : part)) * step;
        const size = Math.max((value ?? 0) * height, bar);
        // Older bars fade out at the left edge.
        pen!.globalAlpha = (value === undefined ? 0.25 : 1) * Math.min(Math.max(x, 0) / 48, 1);
        pen!.beginPath();
        pen!.roundRect(x, (height - size) / 2, bar, size, bar / 2);
        pen!.fill();
      }
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [voice]);

  return <canvas ref={canvas} aria-hidden="true" className={cn("h-8 w-full text-primary", className)} />;
}
