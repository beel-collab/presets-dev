"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type VoiceShapeMode = "listening" | "thinking" | "speaking" | "quiet";

export interface VoiceShapeProps {
  mode: VoiceShapeMode;
  /** How loud it is right now, from 0 to 1. Read once for each frame. */
  level: () => number;
  className?: string;
}

const colors = ["--chart-2", "--chart-6", "--info", "--chart-3", "--chart-5"];
const tallest = [0.6, 0.85, 1, 0.85, 0.6];

interface Body {
  x: number;
  y: number;
  width: number;
  height: number;
  /** 1 is in color, 0 is gray. */
  color: number;
}

/** Where one of the five bodies wants to be. All numbers are a share of the size of the picture. */
function place(mode: VoiceShapeMode, index: number, level: number, turn: number): Body {
  if (mode === "speaking" || mode === "quiet") {
    const height = mode === "speaking" ? 0.1 + 0.6 * level * tallest[index] : 0.07;
    return { x: (index - 2) * 0.15, y: 0, width: mode === "speaking" ? 0.1 : 0.07, height, color: mode === "speaking" ? 1 : 0 };
  }
  const angle = (index / 5) * Math.PI * 2 - Math.PI / 2 + turn;
  const [far, size] = mode === "listening" ? [0.1 + 0.11 * level, 0.3 + 0.13 * level] : [0.15, 0.08];
  return { x: Math.cos(angle) * far, y: Math.sin(angle) * far, width: size, height: size, color: 1 };
}

/** Five round bodies. They open like a flower while people talk, circle while it thinks, and stand up as bars while it speaks. */
export function VoiceShape({ mode, level, className }: VoiceShapeProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const now = useRef({ mode, level });
  useEffect(() => {
    now.current = { mode, level };
  });

  useEffect(() => {
    const element = canvas.current;
    const pen = element?.getContext("2d");
    if (!element || !pen) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const bodies = colors.map((_, index) => place(now.current.mode, index, 0, 0));
    const levels: number[] = new Array(20).fill(0);
    let turn = 0;
    let last = performance.now();
    let frame = 0;

    function draw(time: number) {
      frame = requestAnimationFrame(draw);
      // The first frame can carry a time from just before the start.
      const passed = Math.min(Math.max(time - last, 0) / 1000, 0.05);
      last = time;
      const { mode, level } = now.current;
      levels.unshift(mode === "listening" || mode === "speaking" ? Math.min(Math.max(level(), 0), 1) : 0);
      levels.pop();
      if (!still.matches) turn += passed * (mode === "thinking" ? 2.6 : 0.25);

      const size = element!.clientWidth;
      const scale = devicePixelRatio;
      if (element!.width !== Math.round(size * scale)) element!.width = element!.height = Math.round(size * scale);
      pen!.setTransform(scale, 0, 0, scale, 0, 0);
      pen!.clearRect(0, 0, size, size);
      const style = getComputedStyle(element!);

      bodies.forEach((body, index) => {
        // The middle hears a sound first, and it travels to the outer ones.
        const heard = mode === "speaking" ? levels[Math.abs(index - 2) * 3] : levels[index * 2];
        const wanted = place(mode, index, heard, turn);
        // A new state starts from where everything is, also in the middle of a move.
        const follow = still.matches ? 1 : 1 - Math.exp(-passed * 13);
        const quick = still.matches ? 1 : 1 - Math.exp(-passed * 26);
        body.x += (wanted.x - body.x) * follow;
        body.y += (wanted.y - body.y) * follow;
        body.width += (wanted.width - body.width) * follow;
        body.height += (wanted.height - body.height) * quick;
        body.color += (wanted.color - body.color) * follow;

        const [width, height] = [body.width * size, body.height * size];
        pen!.beginPath();
        pen!.roundRect(size / 2 + body.x * size - width / 2, size / 2 + body.y * size - height / 2, width, height, Math.min(width, height) / 2);
        for (const [color, alpha] of [
          [style.getPropertyValue("--muted-foreground"), (1 - body.color) * 0.6],
          [style.getPropertyValue(colors[index]), body.color * 0.7],
        ] as const) {
          pen!.globalAlpha = alpha;
          pen!.fillStyle = color;
          pen!.fill();
        }
      });
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  return <canvas ref={canvas} aria-hidden="true" data-slot="voice-shape" data-mode={mode} className={cn("aspect-square w-56", className)} />;
}
